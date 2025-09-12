
# Platform **8 and 7/4** — Organic Social Ingest (Mode B) PRD
**Companion to the main Aura/Houses PRD.** This file specifies the optional **Mode B** service that awards a small bonus for *organic posts* on X/Twitter **only from users who have linked their account**. Scorecards update **once per day** (prod). For testing/staging, updates may run **once per week**.

---

## 0) TL;DR
- **Scan only linked X accounts** (those that completed OAuth + wallet signature).
- **Detect eligible posts** that reference Platform 8 & 7/4/Grynvault via **allowlisted signals** (hashtags, mentions, or our link domain).
- **Award at most 1 social bonus / 24h / user**; post deletions within 5 minutes nullify the bonus.
- **Batch compute** and write `social_share:x` events to the Aura pipeline; **leaderboards rebuild daily** (test env: weekly).
- **APIs**: Prefer **Recent Search** sharded queries (app bearer), with fallback to **User Tweet Timeline** (user context).

---

## 1) Goals & Non‑Goals
### Goals
- Attribute **organic posts** to verified wallets **without requiring** the Share button.
- Keep costs/polling minimal by **restricting to linked accounts** and **daily** runs.
- Preserve **explainability**: user can see which post triggered their credit.

### Non‑Goals
- No content semantics; we only check for **presence of signals**.
- No scanning of unlinked users.
- No real‑time updates (that’s Mode A Share flow).

---

## 2) Inputs & Detection Rules
### 2.1 Who to scan
- Only users in table `wizard_social_links` with:
  - `platform='x'`
  - `linked=true`
  - `wallet_verified=true`

### 2.2 What qualifies (must match at least one)
- **Hashtag**: `#Platform874`, `#874`, `#Grynvault`, `#Runes`, `#radFi` (editable list).
- **Mention**: `@Grynvault` (editable list of official handles).
- **URL domain**: any URL containing our allowed domains (e.g., `grynvault.com`, `874.gg`, `platform874.com`), ideally including our signed `ev=` parameter when present.

> Config lives in `social.rules.x.json` and is hot‑reloadable via Admin.

### 2.3 Disqualifiers
- Post is a **retweet** (default off; can be enabled).\
- Post is a **reply** not containing any allowlisted signals.\
- Post deleted **< 5 minutes** after creation (recheck before awarding).

---

## 3) Scheduling & Cadence
- **Prod:** Batch **once per day** at **00:10 UTC**. Lookback window **36 hours** (buffers delays); commit a `since_id` checkpoint to avoid duplicates.
- **Test/Staging:** Batch **once per week** (Sunday 00:10 UTC), lookback **9 days**.
- Add a **manual “Run now”** button in Admin for dry‑runs and backfills.

---

## 4) X/Twitter API Strategy
We support two interchangeable strategies behind `SocialProviderX`:

### A) **Recent Search** (App context; Bearer token)
- Endpoint: `GET /2/tweets/search/recent` (v2), query built from **sharded FROM-IDs** + signals.
- Query template per shard:  
  `((from:user_id_1 OR from:user_id_2 OR ... from:user_id_N)) ( (#Platform874 OR #874 OR #Grynvault OR @Grynvault OR url:grynvault.com OR url:874.gg) ) -is:retweet`
- Shard size: **25–40 accounts** per query (stay under query length limits).\
- Pagination: use `next_token`.\
- Checkpoint: persist `since_id` per shard.  
- **Pros:** One token, centralized control. **Cons:** Query length + tier limits.

### B) **User Tweet Timeline** (User context; per‑user OAuth token)
- Endpoint: `GET /2/users/:id/tweets` with `max_results=100`, `start_time` from last checkpoint.\
- **Pros:** Exact per‑user control. **Cons:** You must manage refresh tokens and per‑user rate limits.

> Default: **Recent Search (A)**. Fallback to **User Timeline (B)** for shards that repeatedly hit rate limits.

**Backoff & Jitter**  
- On HTTP **429**: exponential backoff (1, 2, 4, 8, 15 minutes) with random jitter ±20%.\
- On **5xx**: retry up to 3 times, then mark shard as degraded; continue with others.

---

## 5) Scoring & Limits
- Create an **ingested event** for each qualifying post: `type='social_share:x'`.\
- **Award rules:**\ 
  - **Cap**: `1 event per 24h per user` (per platform) → if multiple posts in the same 24h, store them but flag as `excess=true` and **score_awarded=0**.\
  - **Points**: `+15` scaled points (subject to global social cap ≤ 2–3% of a user’s Aura).\
  - **Delete recheck**: schedule a re-verify at T+5 minutes; if the tweet is gone, **revoke** the event.\
- Events from Mode B **never affect House assignment**.

---

## 6) Data Model Additions
```sql
TABLE wizard_social_links (
  wallet_id uuid, platform text, user_id text, username text,
  linked boolean, scopes text[], linked_at timestamptz,
  PRIMARY KEY (wallet_id, platform)
);

TABLE social_scan_shards (
  id serial primary key,
  name text,             -- shard label, e.g., x-0001
  user_ids text[],       -- list of X user IDs in this shard
  since_id text,         -- last seen tweet id
  updated_at timestamptz
);

TABLE social_ingest_events (
  id bigserial primary key,
  wallet_id uuid,
  platform text,               -- 'x'
  social_user_id text,         -- X user id
  tweet_id text,
  created_at timestamptz,      -- tweet creation time
  detected_at timestamptz,
  matched_signals text[],      -- ['hashtag:#874','mention:@Grynvault','url:874.gg']
  is_retweet boolean default false,
  is_reply boolean default false,
  deleted_rechecked boolean default false,
  eligible boolean default true,
  excess boolean default false,
  score_awarded numeric default 0
);
```

---

## 7) Pipeline & Jobs
1. **Shard Builder (daily)**: bucket all *linked* X user IDs into shards of 25–40; update `social_scan_shards`.\
2. **Scanner (daily)**: for each shard → run **Recent Search** with query = `from:IDs AND (signals)` since `since_id`.\
3. **Filter & Normalize**: drop disqualified posts; extract matched signals; record raw events.\
4. **Deletion Recheck (T+5m)**: verify the tweet still exists; if deleted → flip `eligible=false`.\
5. **Award & Cap**: per wallet, per 24h window → set `score_awarded` (max once/24h).\
6. **Emit Aura Events**: insert into `aura_events(type='social_share:x', amount=score_awarded, happened_at=tweet_time)`.\
7. **Daily Rebuild**: kick the **Aura snapshot recompute** after ingest completes (00:10–00:20 UTC).

---

## 8) Admin & Observability
- **Admin UI**: view shards, last `since_id`, counts scanned/matched/awarded; run now; revoke event.\
- **Rules Editor**: edit hashtags, mentions, link domains; dry‑run query against last 7 days.\
- **Metrics**: tweets scanned, matched, awarded, revoked; API errors; time‑to-credit; shard lag.\
- **Audit Log**: rule changes, manual awards/revokes.

---

## 9) Security & Privacy
- Store only: tweet IDs, user IDs, timestamps, and matched signals. **No full tweet text** unless necessary for audit.\
- Respect user unlinking: if a user unlinks X, stop scanning and exclude from awards.\
- Encryption at rest for OAuth tokens (if User Timeline strategy is enabled).

---

## 10) Performance & Cost
- With **N linked users**, shards of ~30 mean **⌈N/30⌉** queries/day + pagination.\
- For 3k users → ~100 queries/day (plus pages), which is well within typical paid X tier limits. \
- Cache hit ratio is irrelevant here; scans are batch jobs with small volume.

---

## 11) Acceptance Criteria
- Given a linked X user who posts an eligible tweet today, **by tomorrow’s rebuild** the user sees a `social_share:x` event and a **+15** bonus applied, capped at 1/day.\
- If they post 3 eligible tweets in a day, only the first yields points; others are recorded as `excess=true`.\
- If they delete the tweet within 5 minutes, the event is **revoked** and no points awarded.\
- Admin can change hashtag rules and dry‑run the impact before saving.\
- Disabling the module halts scans and awards, but historical events remain in analytics.

---

## 12) Rollout Plan
- **Week 1**: provider client, shard builder, config + rules, data model.\
- **Week 2**: scanner + filters + deletion recheck + admin views.\
- **Week 3**: award/cap logic, Aura integration, acceptance tests.\
- **Week 4**: staging burn‑in (weekly cadence), then prod switch to daily 00:10 UTC.

---

## 13) Open Config (defaults)
```json
{
  "x": {
    "mode": "recent_search",
    "shard_size": 30,
    "daily_cron": "10 0 * * *",
    "test_weekly_cron": "10 0 * * 0",
    "lookback_hours_prod": 36,
    "lookback_hours_test": 216,
    "signals": {
      "hashtags": ["Platform874","874","Grynvault","Runes","radFi"],
      "mentions": ["Grynvault"],
      "domains": ["grynvault.com","874.gg","platform874.com"]
    },
    "points_per_day": 15,
    "retweets_count": false,
    "replies_require_signal": true,
    "delete_recheck_minutes": 5
  }
}
```

---

**End — Mode B Organic Social Ingest PRD**
