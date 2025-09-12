# Grynvault Aura Tracker & Houses — Product Requirements Document (PRD)

> Build a Peat‑Street‑style **Aura Tracker** and **Houses** system for the **Bitcoin Runes + Ordinals + radFi** ecosystem, but with **house sorting determined by on‑chain holdings** (runes/ordinals/rare sats) rather than off‑chain tweets.

---

## 0) TL;DR
- **Goal:** A public leaderboard + profile system (“Aura Tracker”) with **24h/48h/7d/30d/All** windows, **Houses** (4 whimsical schools), **Aura Cards** for social sharing, and **badges/power**.
- **Sorting:** **Deterministic, transparent** rules from **on‑chain signals**: rune balances/activity, ordinal collection holdings, rare‑sat traits, transaction recency/volume, and verified wallets.
- **V1 in 4–6 weeks:**
  - Wallet connect, address claim & verification
  - Indexers for Runes + Ordinals (pluggable providers)
  - Aura formula (config‑driven) + leaderboards (global, per‑house, per‑ecosystem)
  - House assignment engine (rule‑based) + admin console
  - Shareable Aura Cards
- **V2:** Sybil heuristics, collection/issuer pages, quests, live sockets, seasonal resets, and dev APIs for third‑party embeds.

---

## 1) Problem, Vision, Success
### Problem
There’s no canonical, **on‑chain, game‑like identity** for Runes/Ordinals/radFi participants that is (a) **fair**, (b) **explainable**, and (c) **fun** to compare across time windows and social circles.

### Vision
A playful, lore‑driven **wizarding leaderboard** that encodes **conviction + participation** directly from **Bitcoin L1 signals**, mintable to a shareable “Aura Card.” Houses are sorted from **holdings/traits**, not just social hype.

### Success Metrics
- **MAU** of connected wallets
- **Weekly Aura Card shares** (X, Farcaster, Nostr)
- **Avg. session time** & **returning users**
- **API embeds** by partner sites/communities
- **Indexer cost per active address** (infra efficiency)

---

## 2) Scope & Non‑Goals
### In‑Scope (V1)
- Wallet connect (UniSat / Xverse / OYL / Leather etc.)
- Address claim + signature‑based verification
- Index/ingest Runes holdings & activity, Ordinals holdings & traits, rare‑sat flags
- Aura scoring snapshots for rolling windows (24h/48h/7d/30d/All)
- House assignment engine (config‑driven rules)
- Global + House + Ecosystem leaderboards
- Wizard profile pages (history, badges, houses, holdings highlights)
- Shareable “Aura Card” generator (image)
- Admin console for rules, weights, lists, and moderation

### Non‑Goals (V1)
- Marketplace execution, swaps, or custody
- Cross‑chain scoring
- KYC/PII storage (wallets only)
- AI reputation inference beyond declared rules

---

## 3) Key Concepts
- **Wizard**: A verified wallet (or multi‑wallet identity) with an optional handle and PFP.
- **Aura**: A numeric influence/participation score computed from on‑chain signals over a time window.
- **House**: One of four themed groups. **Assignment is determined by holdings & traits** via a rule engine.
- **Ecosystem**: Facets to filter the leaderboard (Runes / Ordinals / radFi collections / Grynvault allowlist).
- **Aura Card**: A branded, shareable image with wizard handle/PFP, house crest, current rank, and windowed Aura.

---

## 4) Users & Personas
- **Collectors**: Hold ordinals/runes; want recognition, rarity flex, history.
- **Traders/Minters**: Care about activity windows (24h/48h/7d), competitive ranks.
- **Issuers/Creators**: Want collection pages, top holders, trending wizards.
- **Communities/Influencers**: Share house boards and Aura Cards for social growth.
- **Analysts/Devs**: Need a documented API and reproducible scoring.

---

## 5) Product Requirements (V1)
### 5.1 Wallets & Identity
- **Connect**: UniSat, Xverse, OYL, Leather (LaserEyes adapter).
- **Verify**: Sign a structured message to claim an address.
- **Profile**: Optional display name, PFP (ordinal, rune art, or uploaded), social links.
- **Multi‑wallet**: V1 displays per‑address leaderboards; V1.5 allows linking multiple addresses under one wizard.

### 5.2 Data Ingestion & Indexers
- **Providers (pluggable)**: Hiro (Runes + Ordinals), UniSat APIs, Ordiscan, Magic Eden Ordinals.
- **Ingested Entities**:
  - **Runes**: balances, transfers, etchings, mint events, holders.
  - **Ordinals**: holdings (by collection & id), inscription time, sat‑rarity flags, notable collections allowlist.
  - **Rare sats**: sat rarity indicators, early height signals where available.
- **Refresh Cadence**:
  - **24h/48h/7d/30d windows** recomputed on schedule using event time; streaming updates optional via polling every 3–5 min.
- **Backfill**: On first sight of a wallet, backfill last 90 days; full history on demand (for “All” window).

### 5.3 Aura Scoring (transparent & config‑driven)
> The score is **explainable** and **replicable** using the public API.

#### 5.3.1 Base Components
- **RHS (Runes Holdings Score)**: \(\sum_i w_{rune,i} \cdot f(\text{balance}_i)\)
  - Default \(f(x)=\log(1+x)\) to compress whales.
  - Weights per rune are set in **Admin → Weights** (e.g., curated/partner runes, ecosystem blue‑chips).
- **RAS (Runes Activity Score)**: mints + unique counterparties + net inflow (all time‑windowed with decay).
  - Example: `ras = 5*mints + 2*unique_counterparties + 0.002*net_sats_inflow`.
- **OHS (Ordinal Holdings Score)**: collection weights × count × rarity multiplier.
  - Rarity multiplier defaults: common 1.0, uncommon 1.2, rare 1.5, epic 2.0, mythic 3.0 (admin‑editable).
- **OAS (Ordinal Activity Score)**: buys/sells/transfers (unique counterparties, days active).
- **AGE (Tenure Score)**: sigmoid on earliest inscription/etch seen at this wallet (older gets small bonus).
- **VER (Verification Bonus)**: +X% if wallet is signed/verified; +Y% if socials linked.

#### 5.3.2 Windowing/Decay
- Each **time window** applies an exponential decay (EMA) to events within it.
  - Example half‑lives: 12h (24h window), 24h (48h), 3d (7d), 7d (30d). “All” has no decay.

#### 5.3.3 Final Aura
`AURA = a*RHS + b*RAS + c*OHS + d*OAS + e*AGE + v*VER`

- **Default weights** (admin‑tunable): `a=0.35, b=0.15, c=0.35, d=0.10, e=0.03, v=0.02`.
- **Normalization**: Z‑score per window, scaled to 0–10k for display. Store raw and scaled.

#### 5.3.4 Anti‑Gaming Guards
- Cap per‑tx contributions; de‑dupe wash transfer loops; ignore same‑tx back‑and‑forth; cool‑down multipliers for repeated counterparties; flag addresses with self‑deal ratios > threshold.

### 5.4 Houses (holdings‑based sorting)
- **Theme**: Four whimsical schools (defaults below; editable theme pack).
- **Default Names** (parody‑style): **Ravenblaze**, **Spliffindor**, **Slytherip**, **Pufflestuff**.
- **Assignment Engine** (priority rules top‑down; first match wins):
  1) **Signature rune/ordinal allowlists** → direct mapping to a house (e.g., holding `GRYN` ≥ T, or member of `WZRDZ` collection).
  2) **Trait‑vector classifier** using thresholds:
     - `Collector` (high OHS & AGE) → Ravenblaze
     - `Minter/Trader` (high RAS/OAS, high counterparties) → Spliffindor
     - `Whale/Strategist` (high RHS with low churn) → Slytherip
     - `Community Generalist` (balanced low‑mid across metrics) → Pufflestuff
  3) **Deterministic Hash fallback**: If no rule hit, map `hash(address) mod 4` to ensure total coverage.
- **Re‑sorting cadence**: Evaluate **daily at UTC 00:00**; optionally lock house for 7 days to reduce churn (configurable).

### 5.5 Leaderboards & Pages
- **Global Leaderboard**: Tabs for 24h / 48h / 7d / 30d / All; sortable by Aura, Casts(/events), Power, Verified.
- **Houses Leaderboards**: One board per house + a summary board comparing houses (total Aura, participants, house casts, avg followers (optional), verified, power).
- **Wizard Profile**: Aura history sparkline, house, badges, top holdings (runes/ordinals), recent events, “Power” (see below), verification state, share buttons.
- **Collections/Runes Pages** (V1.5): Top holders, top wizards, recent mints/trades, house distribution pies.

### 5.6 Badges, Power, Verification
- **Badges** (server‑assigned): Verified, OG, Whale (95th percentile holdings), Minter, Trader, RareSat, Blue‑Chip Holder.
- **Power**: A coarse rank (0–5 ⚡) from Aura percentiles in the **All** window; used in house summaries.
- **Verification**: On‑chain signature badge; optional social link verification (X/Farcaster/Nostr).

### 5.7 Aura Cards (Shareables)
- Server‑rendered (Node/Canvas or Puppeteer) images with house crest, wizard handle, PFP, current rank & Aura, window tag.
- Previews in UI; copy as image; 2–3 brand themes (dark, neon, parchment).

### 5.8 Admin Console
- Manage rune/collection allowlists, trait weights, rarity multipliers, house rules/thresholds, banned addresses, partner spotlights, feature flags.
- Recompute now (ad‑hoc) & view dry‑run of house assignment before publishing.

---

## 6) Data Model (simplified)
```
TABLE wallets (
  id UUID PK,
  address TEXT UNIQUE NOT NULL,
  network TEXT DEFAULT 'bitcoin',
  verified BOOL DEFAULT false,
  created_at TIMESTAMP
);

TABLE wizards (
  id UUID PK,
  wallet_id UUID FK → wallets.id,
  handle TEXT,
  pfp_url TEXT,
  house ENUM('ravenblaze','spliffindor','slytherip','pufflestuff'),
  power SMALLINT DEFAULT 0,
  social_x TEXT,
  social_farcaster TEXT,
  social_nostr TEXT,
  last_sorted_at TIMESTAMP
);

TABLE rune_balances (
  wallet_id UUID,
  rune_id TEXT,
  balance NUMERIC,
  updated_at TIMESTAMP,
  PRIMARY KEY (wallet_id, rune_id)
);

TABLE ordinal_holdings (
  wallet_id UUID,
  inscription_id TEXT,
  collection_id TEXT NULL,
  sat_rarity TEXT NULL,
  acquired_at TIMESTAMP NULL,
  PRIMARY KEY (wallet_id, inscription_id)
);

TABLE aura_events (
  id BIGSERIAL PK,
  wallet_id UUID,
  type TEXT, -- mint, buy, sell, transfer_in, transfer_out, etc.
  amount NUMERIC NULL,
  counterparty TEXT NULL,
  happened_at TIMESTAMP
);

TABLE aura_snapshots (
  wallet_id UUID,
  window TEXT, -- 24h, 48h, 7d, 30d, all
  raw_score NUMERIC,
  scaled_score NUMERIC, -- 0..10000
  computed_at TIMESTAMP,
  PRIMARY KEY (wallet_id, window)
);

TABLE house_rules (
  id UUID PK,
  priority INT,
  rule_json JSONB, -- e.g., {"hold_rune": {"id": "GRYN", "min": 1}}
  house ENUM('ravenblaze','spliffindor','slytherip','pufflestuff'),
  enabled BOOL DEFAULT true
);
```

---

## 7) APIs (public & internal)
**Auth**: Public read‑only; mutation endpoints require admin/session token. Wallet verification uses signature.

### 7.1 Public (read)
- `GET /leaderboard?window=24h|48h|7d|30d|all&house=*&ecosystem=* &limit=100&cursor=...`
- `GET /wizard/:address` → profile + latest snapshots + badges + top holdings
- `GET /houses/summary?window=...` → totals per house
- `GET /collections/:id/holders?window=...` (V1.5)

### 7.2 Wallet Verification (claim)
- `GET /auth/challenge?address=...` → `{nonce, message}`
- `POST /auth/verify` with `{address, signature}` → links wallet → wizard

### 7.3 Admin
- `POST /admin/house-rules` (CRUD)
- `POST /admin/weights` (runes/collections/rarity)
- `POST /admin/recompute?scope=all|address|house`

### 7.4 Webhooks/Workers
- Poller jobs hit providers; enqueue **aura_events**; recompute snapshots; cache toplists in Redis.

---

## 8) Architecture
- **Frontend**: Next.js + Tailwind; SSR leaderboards; client hydration for filters; shadcn/ui components.
- **Wallet Layer**: LaserEyes SDK adapters where possible; fallbacks to native providers.
- **Backend**: Node.js (TypeScript), NestJS/Express; GraphQL or REST; BullMQ workers.
- **DB**: Postgres (+ TimescaleDB extension for efficient time‑window queries) + Redis cache.
- **Indexing**: Provider clients (Hiro/UniSat/Ordiscan/MagicEden) abstracted behind a `DataSource` interface; retries + backoff; nightly compaction.
- **Infra**: Dockerized; one‑click `docker compose up`; staging + prod; observability (OpenTelemetry, Grafana).

---

## 9) Provider Integrations (pluggable)
- **Runes**: balances/holders/etchings/activity via Hiro or UniSat; market stats optional.
- **Ordinals**: holdings by address; collection holders; sat rarity; optional marketplace stats (Magic Eden/Ordiscan).
- **Fallback Strategy**: Query primary → validate → fill gaps from secondary; store provenance of each datum.
- **Rate Limits**: Respect provider quotas; global QPS with token buckets; exponential backoff.

**Config Example:**
```json
{
  "providers": {
    "runes": ["hiro", "unisat", "ordiscan"],
    "ordinals": ["hiro", "magiceden", "ordiscan"]
  },
  "windows": ["24h","48h","7d","30d","all"],
  "runeWeights": {"GRYN": 2.0, "WZRDZ": 1.5},
  "collectionWeights": {"wzrds": 2.0, "twelvefold": 1.6}
}
```

---

## 10) House Rule Engine (admin‑editable)
Rules are JSON objects evaluated in order; first match wins:
```json
[
  {"priority": 1, "if": {"hold_rune": {"id": "GRYN", "min": 1}}, "then": {"house": "ravenblaze"}},
  {"priority": 2, "if": {"hold_collection": {"id": "wzrds", "min": 1}}, "then": {"house": "spliffindor"}},
  {"priority": 3, "if": {"metric": {"name": "RHS", "gte": 95, "percentile": true}}, "then": {"house": "slytherip"}},
  {"priority": 4, "if": {"composite": {"OHS": ">=80p", "AGE": ">=50p", "RAS": "<50p"}}, "then": {"house": "ravenblaze"}},
  {"priority": 99, "if": {"fallback": true}, "then": {"house_by_hash": true}}
]
```

---

## 11) UX & IA
- **Home (Peat‑Street‑style hub)**: Tiles for **Greenpots Bank** (teaser), **Aura Tracker**, (others: “Ledger & Leaf”, “Oylyvander’s” → coming soon).
- **Aura Tracker**:
  - Tabs: `Alkamist` (global), `Houses` (per house + summary), `Ecosystem` (Runes, Ordinals, radFi).
  - Window selector: 24h, 48h, 7d, 30d, All.
  - Table cols: Rank, Badge(s), Wizard, House, Casts (events), Aura, Power.
- **Wizard Page**: Header (PFP, handle, house crest, Power); tabs (Overview, Holdings, History, Badges); sparkline; share card.
- **House Pages**: Leaderboard filtered to that house; house bio; crest; distribution charts; top wizards.

---

## 12) Security, Privacy, Compliance
- **Data**: Public blockchain data + user‑submitted profile assets. No PII beyond display name/social links.
- **Verification**: SIWE‑like message for Bitcoin wallets; nonce expiry 10 min; server stores public key + signature hash.
- **Abuse Controls**: Banned list; shadow bans; filtered artifacts; content moderation for PFP uploads.
- **Observability**: Audit log for admin actions; Prometheus metrics for ingest lag & cache hit ratio.

---

## 13) Performance SLAs
- **Leaderboard page TTFB** < 400ms (cached), **P95** < 1.2s hotless
- **Recompute cadence**: 1–5 min incremental; full window recompute hourly; “All” recompute nightly
- **Index lag**: Target < 2 min from on‑chain event to visible effect (subject to provider latency)

---

## 14) Delivery Plan
**Week 1** — Foundations
- Repo, CI/CD, infra boilerplate; provider clients; wallet connect; basic DB schemas.

**Week 2** — Ingest & Rules
- Runes & Ordinals ingestion; snapshot scaffolding; admin console MVP; house rule engine.

**Week 3** — Scoring & Leaderboards
- Aura formula, decays, anti‑gaming; global/house leaderboards; wizard page basics.

**Week 4** — Shareables & Polish
- Aura Card renderer; theming; analytics; rate‑limit/tuning; beta content & copy.

**Week 5–6 (buffer)** — Partner listings, collection pages (V1.5), docs & public API.

---

## 15) Risks & Mitigations
- **Provider outages / data divergence** → Multi‑provider abstraction + reconciliation; provenance stored per record; toggleable fallbacks.
- **Gaming/wash** → Caps, cool‑downs, counterparties heuristics, human‑in‑the‑loop flags.
- **Legal/IP** → Use original house names/crests; parody tone but avoid trademark confusion; theming pack is configurable.
- **Cost creep** → Cache aggressively; batch queries; nightly compaction; prune cold addresses.

---

## 16) Open Questions (for Founder)
1) Exact **allowlists/weights** for runes & collections at launch?
2) Should we **lock house** for a season (e.g., 28 days) or allow weekly re‑sorting?
3) Do we display **market USD values** (risky/variable) or keep it purely on‑chain counts/traits?
4) Which **radFi** collections/contracts belong in V1 filters?
5) Do we add **quests** (e.g., mint X, hold Y) for bonus badges in V1 or defer to V2?

---

## 17) Appendix — Dev Notes
### 17.1 Time‑Window Math
- Store event times in UTC; compute EMA weights per window via precomputed kernel tables; maintain materialized views per window.

### 17.2 Caching Strategy
- Redis keys by `leaderboard:{window}:{scope}:{cursor}`; invalidate on batch recompute; cache wizard profiles 60s.

### 17.3 Theming
- House crests, color tokens, and fonts are a theme pack; default includes **Ravenblaze / Spliffindor / Slytherip / Pufflestuff**.

### 17.4 Testing
- **Unit**: rule engine, decays, anti‑gaming filters.
- **Integration**: provider client mocks; ingestion reconciliation.
- **E2E**: connect → verify → see wizard on leaderboard → share Aura Card.

---

## 18) Acceptance Criteria (V1)
- A user connects a wallet, signs once, sees:
  - Assigned house (with explain‑why modal)
  - Aura in all windows within 5 minutes
  - Shareable Aura Card that includes house crest and current rank
- Admin adjusts a weight or house rule; recompute reflects in leaderboards within 2 minutes.
- Public `GET /leaderboard` returns stable, paginated results under 400ms TTFB (hot).

---

**End of PRD**

