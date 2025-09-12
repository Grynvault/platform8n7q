
# Platform **8 and 7/4** — “I Want” Statements (Runes + Ordinals + radFi Aura & Houses)

A step‑by‑step, implementation‑ready specification written entirely as **“I want …”** statements so engineering and AI agents can build without ambiguity. This document complements the PRD; it clarifies **features, flows, scoring, houses, wallets, social attribution, admin, and acceptance tests**.

> **Canon notes:** we parody wizard lore; we avoid direct HP names/marks. Houses, crests, copy, and iconography are original. Houses are **sorted by on‑chain holdings**, not by tweets. Social accounts are only used for **verification, sharing, and minor participation bonuses**.

---

## 1) Core Outcomes

- I want a public **Aura Tracker** for Bitcoin **Runes + Ordinals + radFi** that shows **24h / 48h / 7d / 30d / All** leaderboards (global + per house + per ecosystem).
- I want **Houses** with a deterministic **on‑chain sorting** engine and transparent “why am I here?” explanations.
- I want every wallet to have a **Wizard Profile** with history, badges, and a shareable **Aura Card** image.
- I want an **admin console** to tune weights, rules, allowlists, rarity multipliers, and to trigger recomputes.
- I want a **documented public API** so communities can embed leaderboards on their own sites.
- I want the entire system to be **explainable, reproducible, and hard to game**.

---

## 2) Identity & Wallets

### 2.1 Supported wallets (V1)
- I want to support **Xverse**, **UniSat**, **Leather**, and **OYL** out of the box, with a pluggable connector model to add more.
- I want the **connect flow** to present a neutral modal where users pick a wallet; if a provider is already injected (e.g., `window.unisat`), it appears first.

### 2.2 Wallet connect & verification flows
- I want each wallet connection to end with a **message signature** that proves **address ownership**.\
  _Format:_ `platform-8-7/4::claim::{walletAddress}::nonce={uuid}::exp={iso8601}`.\
  - I want the server to verify signatures and mark the wallet **verified=true** for that address.
- I want per‑address leaderboards in V1; I want V1.5 to **link multiple addresses** under a single “wizard” via additional signed claims and an approval screen.

### 2.3 Provider specifics (implementation guidance)
- **Xverse**:\
  - I want to integrate using **Sats Connect** style methods for request accounts, sign message, and send transaction (where needed).\
  - I want the dApp to request only **read + sign** for verification; no spend permission.\
  - I want to gracefully detect Xverse in the browser and prompt install if not present.
- **UniSat**:\
  - I want to use the injected provider at `window.unisat` for `requestAccounts()` and `signMessage()`.\
  - I want a fallback “open UniSat” link when the object is missing.
- **Leather**:\
  - I want to detect and use its injected provider or deep‑link to the extension for signing.\
  - I want parity with the same message format so verification is consistent.
- **OYL / Others**:\
  - I want a connector interface so each wallet implements: `detect()`, `getAccounts()`, `signMessage(msg)`, and optional `send(tx)`.\
  - I want unit tests to validate signature recovery for all connectors with vectors.

### 2.4 Social linking (X/Twitter, Farcaster, Nostr) — verification only
- I want users to **optionally** link a social account for **identity & share actions**, not for house sorting.\
  - I want a **linking screen** after wallet verification: “Connect X / Farcaster / Nostr”.

#### X (Twitter) API specifics
- I want OAuth 2.0 (PKCE) with **X API v2** to retrieve: `user_id`, `username`, and **read + write** scope only for **posting an Aura Card on behalf of the user (with explicit consent)**.\
- I want the server to store: `{address, x_user_id, x_username, linked_at, scopes}`.\
- I want a **proof-of-link** flow: user signs a message that embeds `x_user_id`. The server checks the signature → binds the wallet to that social identity.\
- I want an **optional verification tweet**: user can click “Post verification” → we post a short tweet containing the wallet hash and a one‑time code. If the user declines, the binding still holds via OAuth + signed proof.\
- I want **revocation**: users can unlink X at any time; points tied to “share actions” cease but on‑chain Aura remains.

#### Farcaster & Nostr (optional V1.5)
- I want Farcaster linking via Sign‑in‑With‑Farcaster and a signed message containing `fid`.\
- I want Nostr linking by verifying a `nip-98` signed HTTP request or by posting a signed note with a one‑time code.

---

## 3) On‑Chain Data & Indexing

- I want a **pluggable data layer** with providers for **Runes** (balances, etchings, mints, transfers) and **Ordinals** (holdings by collection + sat rarity).\
  Providers may include Hiro, UniSat, Ordiscan, Magic Eden; the system picks a primary and reconciles from others when needed.
- I want to ingest **events** (mints, transfers, buys/sells where available) with UTC timestamps.\
- I want **rolling windows** (24h/48h/7d/30d) computed using exponential decay; I want “All” without decay.
- I want a **backfill**: 90 days on first sight; full history on demand for “All” leaderboard.

---

## 4) Scoring (“Aura”)

- I want the **Aura** score to be transparent, documented, and reproducible via the public API.
- I want the score to be a weighted sum of components with defaults that we can tune in admin.

### 4.1 Components (windowed with decay)
- I want **RHS – Runes Holdings Score** using `log(1+x)` per rune with per‑rune weights (`runeWeights`).
- I want **RAS – Runes Activity Score** using: `5*mints + 2*unique_counterparties + 0.002*net_sats_inflow`.
- I want **OHS – Ordinal Holdings Score** using collection weights × count × rarity multipliers (common→mythic).
- I want **OAS – Ordinal Activity Score** using buys/sells/transfers + unique counterparties + days active.
- I want **AGE – Tenure** using earliest inscription/etch at the wallet via a capped sigmoid bonus.
- I want **VER – Verification** for wallet+social linkage (small add‑on, e.g., +2%).

### 4.2 Final formula & normalization
- I want `AURA = 0.35*RHS + 0.15*RAS + 0.35*OHS + 0.10*OAS + 0.03*AGE + 0.02*VER` by default.\
- I want **scaled scores** 0–10,000 per window; keep raw values for analytics.
- I want **anti‑gaming** limits: cap per‑tx points; de‑dupe same‑block back‑and‑forth; cool‑down for repeated counterparties; anomaly flags for self‑deals.

### 4.3 Social actions attribution (points without affecting house sort)
- I want a **Share Action** event worth a small, rate‑limited bonus (e.g., +15 scaled points, max **1 per 24h per social**): posting an **Aura Card** to X, Farcaster, or Nostr via our UI.\
- I want **no content parsing**: we only record that an authenticated share occurred (via webhook/callback), not tweet semantics.

---

## 5) Houses (Holdings‑Based Sorting)

- I want four default houses with unique crests and descriptions: **Ravenblaze**, **Spliffindor**, **Slytherip**, **Pufflestuff** (theme pack is editable).
- I want a **rule engine** (first‑match‑wins) that assigns a house once per day (UTC 00:00) with optional 7‑day lock to reduce churn.

### 5.1 Example rules (shipping defaults)
1. I want wallets holding **allowlisted signature runes/collections** (e.g., `GRYN` ≥ 1) to map to a chosen house.
2. I want a **trait‑vector** mapping:\
   - Collector (high OHS & AGE, low churn) → Ravenblaze\
   - Minter/Trader (high RAS/OAS, many counterparties) → Spliffindor\
   - Whale/Strategist (high RHS, low churn) → Slytherip\
   - Community Generalist (balanced metrics) → Pufflestuff
3. I want a **deterministic fallback** (hash(address) mod 4) when no rule matches.

- I want a **“Why this house?”** modal on profile showing the exact matched rule and the user’s metrics vs thresholds.

---

## 6) Leaderboards & Pages

- I want **Global**, **Houses**, and **Ecosystem** tabs mirroring Peat‑Street’s UX with time‑window pills.\
- I want each row to show: **Rank, Badges, Wizard (handle, followers optional), House, Casts/Events, Aura, Power, Verified**.
- I want a **Houses Summary** table (per window): total aura, participant count, house casts, avg followers (if social linked), verified count, and ⚡ power distribution.
- I want **Wizard Profiles** with: header (PFP, handle, house crest, ⚡ power), timeline sparkline, recent events list, top holdings callouts, badges, and share buttons.

---

## 7) Badges, Power, and Verification

- I want server‑assigned **Badges**: Verified, OG, Whale (≥95p holdings), Minter, Trader, RareSat, Blue‑Chip Holder.\
- I want **Power (0–5 ⚡)** from Aura percentiles in the **All** window.\
- I want verification badges for **wallet signed** and **social linked** (distinct icons).

---

## 8) Admin Console

- I want a protected admin UI to manage:\
  - rune/collection **weights & allowlists**\
  - rarity multipliers\
  - **house rules** (JSON editor with dry‑run preview)\
  - banned addresses & shadow bans\
  - feature flags and recompute jobs (“Rebuild 7d now”).
- I want to preview **“what would change”** before publishing rule/weight edits.

---

## 9) Public API

- I want `GET /leaderboard?window=24h|48h|7d|30d|all&house=&ecosystem=&limit=&cursor=`.\
- I want `GET /wizard/:address` (profile + latest snapshots + badges + top holdings).\
- I want `GET /houses/summary?window=...`.\
- I want **CORS** open for read endpoints and **rate limits** (IP + key).

---

## 10) Security, Privacy, and Compliance

- I want **no PII** beyond optional display name and social handles.\
- I want wallet messages with **expiring nonces** (10 minutes) and replay protection.\
- I want **audit logs** for admin actions and provider provenance per datum.\
- I want the right to **delete profile data** on user request while keeping aggregated, non‑identifying analytics.

---

## 11) Performance & Reliability

- I want TTFB < 400ms (cached) and P95 < 1.2s (uncached) for leaderboards.\
- I want ingest workers with retry/backoff and provider failover; index‑lag target < 2 minutes.\
- I want Redis caches for hot leaderboards; nightly compaction for cold addresses.\
- I want availability SLO 99.9% for read APIs.

---

## 12) Instrumentation & Anti‑Abuse

- I want metrics for **ingest lag, recompute times, cache hit rate, API errors**.\
- I want **wash‑trade heuristics** (counterparty repetition, same‑block loops), per‑tx caps, and human review queues.\
- I want a “Flag Wizard” tool in admin with notes and actions (mute from boards, remove social bonus, etc.).

---

## 13) Content & Shareables

- I want a server image renderer (Node Canvas/Puppeteer) for **Aura Cards** in 3 themes (dark, neon, parchment) with: handle, house crest, rank, window tag, and QR/URL.\
- I want a **copy image** and **post to X** button (when X is linked and user grants write scope).\
- I want a rate limit: **1 share bonus / 24h / platform** (X, Farcaster, Nostr tracked separately).

---

## 14) Delivery Plan (V1)

- I want delivery in four weekly sprints: **Foundations → Ingest & Rules → Scoring & Leaderboards → Shareables & Polish**, with 1–2 weeks buffer for partner lists & docs.\
- I want CI/CD with staging/prod and a “feature flag” to soft‑launch partner houses.

---

## 15) Acceptance Tests (must pass before launch)

- I want to connect **Xverse**, sign, and see my **house and Aura** within **5 minutes**.\
- I want to link **X (Twitter)**, post an **Aura Card**, and see a **+Share Action** event applied once per 24h.\
- I want to change a **house rule** in admin and preview the impact before publishing; after publish, I want recomputes to reflect in the UI in **≤ 2 minutes**.\
- I want to hit `GET /leaderboard?window=24h&limit=100` and get **stable pagination** under **400ms** when cached.\
- I want the **“Why this house?”** modal to cite the **exact rule** that matched.\
- I want anti‑abuse to **ignore** a same‑block self‑transfer loop and log a flag for review.

---

## 16) Config Checklists (ship with sensible defaults)

- I want a **runeWeights** map with GRYN and 3–5 blue‑chip runes.\
- I want a **collectionWeights** map for top ordinal collections and radFi sets.\
- I want **rarity multipliers**: common 1.0, uncommon 1.2, rare 1.5, epic 2.0, mythic 3.0.\
- I want **house rules** JSON committed to the repo with comments and an MD doc for editors.\
- I want **social bonuses** set low (≤2–3% of total influence) so on‑chain data dominates.

---

## 17) Out‑of‑Scope (V1)

- I don’t want token swaps, lending, or marketplace execution.\
- I don’t want tweet/content semantics to affect houses; only **on‑chain** does.\
- I don’t want cross‑chain scoring yet.

---

**End — Platform 8 and 7/4 “I Want” Statements**
