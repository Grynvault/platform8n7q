
# Platform **8 and 7/4** — Mode B (Organic X/Twitter) “I Want” Statements

Companion to the main Aura/Houses spec. These **“I want …”** statements define the *linked-accounts-only*, **daily batch** social ingest that awards a small bonus for organic posts. In **test/staging**, cadence is **weekly**.

---

## 1) Scope & Outcomes
- I want Mode B to **scan only X/Twitter accounts that have linked** via OAuth and signed a wallet ownership message.
- I want Mode B to **batch-detect eligible posts once per day** (prod) and **once per week** (test), then emit a `social_share:x` event for Aura.
- I want Mode B to **never influence House assignment** and to contribute only a small fraction of total Aura.
- I want full **explainability**: every credit shows which post matched and why.

---

## 2) Linking & Eligibility
- I want users to link X via **OAuth 2.0 (PKCE)** and then **sign a verification message** from their wallet that embeds `x_user_id` to bind social → wallet.
- I want to store in `wizard_social_links` only: `wallet_id`, `platform='x'`, `x_user_id`, `username`, `scopes`, `linked_at`, `linked=true`.
- I want Mode B to **exclude** any account not linked or unlinked later (stop scanning immediately).

---

## 3) Detection Signals
- I want a configurable allowlist of **signals** (hot-reloadable via Admin):
  - Hashtags: `#Platform874`, `#874`, `#Grynvault`, `#Runes`, `#radFi`.
  - Mentions: `@Grynvault` (and other official handles we add).
  - URL domains: `grynvault.com`, `874.gg`, `platform874.com` (optionally with signed `ev=` param).
- I want **any one** signal to qualify a post.
- I want disqualifiers: **retweets** (off by default), or **replies without any signal**.

---

## 4) Scheduling & Cadence
- I want a **daily cron** in prod at **00:10 UTC** with a **36‑hour lookback** (buffer for lag), checkpointed by `since_id` per shard to avoid duplicates.
- I want a **weekly cron** in test/staging (Sunday 00:10 UTC) with a **9‑day lookback**.
- I want an **Admin “Run now”** button for manual backfills and dry-runs.

---

## 5) Query Strategy (X API v2)
- I want to use **Recent Search** with queries that combine **FROM filters (our linked user IDs)** + **signals**, checkpointed by `since_id`.
- I want to **shard** linked user IDs into buckets of **~30 IDs** each to keep queries within limits.
- I want to **paginate** with `next_token` and persist the **largest tweet ID** seen as `since_id` per shard.
- I want an optional **fallback** to **User Tweet Timeline** (per-user OAuth token) for shards that repeatedly hit rate limits or need per-user backfill.
- I want robust **backoff**: on 429, exponential (1,2,4,8,15 minutes) with random ±20% jitter; on 5xx, retry up to 3 times then mark shard degraded.

---

## 6) Award Rules
- I want to create one `social_share:x` **ingest event** per qualifying post, but to **award points at most once per 24h per user** (per platform).
- I want extra qualifying posts within the same 24h to be recorded with `excess=true` and **no points**.
- I want a **recheck at T+5 minutes**; if the tweet was deleted, I want to **revoke** the event and award **0 points**.
- I want the default award to be **+15 scaled points** (configurable) and a **global social-cap ≤ 2–3% of total Aura** so on-chain signals dominate.

---

## 7) Anti‑Abuse & Quality
- I want to **ignore** same-user spam bursts by the daily cap.
- I want optional **min‑hash** or similarity checks to detect mass-duplicate content across accounts (off by default).
- I want to **ignore** obviously automated bot nets flagged by extremely low variety in text/links over time (heuristics + admin review queue).
- I want a **revocation tool** in Admin to remove wrongly-awarded events and re-run the last batch for a wallet.

---

## 8) Data We Store
- I want to store per detection: `tweet_id`, `x_user_id`, `wallet_id`, `created_at`, `detected_at`, `matched_signals[]`, flags (`is_retweet`, `is_reply`, `eligible`, `excess`), and `score_awarded`.\
- I want to store **no tweet text** by default; I want an admin switch to retain text for 7 days for investigations (off by default).

---

## 9) Pipeline Steps
1. I want a **Shard Builder** to bucket linked `x_user_id`s into ~30-ID shards and persist `since_id` per shard.\
2. I want a **Scanner** to execute Recent Search for each shard since its `since_id`, accumulating candidate tweets.\
3. I want a **Filter** to apply signals/disqualifiers and normalize detections.\
4. I want a **Deletion Recheck** job at **T+5 minutes** for each candidate.\
5. I want an **Award Pass** to enforce the **1 per 24h cap**, assign `score_awarded`, and emit `aura_events(type='social_share:x')`.\
6. I want a **Daily Rebuild** to trigger Aura snapshot recompute after ingest completes.\
7. I want **Metrics & Logs** for scanned, matched, awarded, revoked; API errors; shard lag; time-to-credit.

---

## 10) Admin & Observability
- I want an **Admin Rules Editor** (hashtags, mentions, domains) with a **dry‑run** preview across the last 7 days of data.
- I want a **Shard Monitor** (table of shards with counts, `since_id`, last run, status, errors) and the **Run now** control.
- I want an **Awards Log** on each Wizard Profile (private to admins) showing social events and decisions.
- I want an **Audit Log** of rule changes, manual awards/revokes, and runs.

---

## 11) Security & Privacy
- I want to **respect unlinking**: stop scanning and remove user from shards immediately.
- I want to **encrypt at rest** any per-user refresh tokens if we enable the Timeline fallback mode.
- I want to retain detection metadata for **90 days** and aggregate stats indefinitely (no personal content).

---

## 12) Config Defaults
- I want the following JSON to be shipped and editable in Admin:
```json
{
  "mode": "recent_search",
  "prod_daily_cron": "10 0 * * *",
  "test_weekly_cron": "10 0 * * 0",
  "lookback_hours_prod": 36,
  "lookback_hours_test": 216,
  "shard_size": 30,
  "signals": {
    "hashtags": ["Platform874","874","Grynvault","Runes","radFi"],
    "mentions": ["Grynvault"],
    "domains": ["grynvault.com","874.gg","platform874.com"]
  },
  "points_per_day": 15,
  "retweets_count": false,
  "replies_require_signal": true,
  "delete_recheck_minutes": 5,
  "social_cap_percent_of_aura": 2.5
}
```
- I want feature flags to toggle Mode B on/off per environment and to switch between **daily** and **weekly** cadences.

---

## 13) Acceptance Tests
- I want: when a **linked** user posts an eligible tweet today, by **tomorrow’s rebuild** they see a `social_share:x` event with **+15 points** applied and visible in their profile log.
- I want: when the same user posts three eligible tweets in one day, only the **first** yields points; the others are recorded as `excess=true`.
- I want: when a tweet is **deleted within 5 minutes**, no points are awarded and the event is marked **revoked**.
- I want: Admin edits the hashtag rules, **dry‑runs**, then **saves**; the next batch uses the new rules, and the change is present in the Audit Log.
- I want: disabling Mode B stops scans and awards immediately, without affecting historical Aura snapshots.

---

## 14) Risks & Mitigations
- I want mitigation for **API quota** issues by sharding, efficient queries, and exponential backoff; if we hit repeated 429s, I want an automatic switch to **weekly** cadence until quotas reset.
- I want mitigation for **false positives** via explicit signals and manual revocation tools.
- I want mitigation for **privacy** by not storing tweet bodies and by honoring unlinking.

---

## 15) Rollout
- I want a 4‑week rollout: **Week 1 (infra & shards) → Week 2 (scanner & filters) → Week 3 (awards & recompute) → Week 4 (admin, metrics, polish)**, then enable in prod on the daily cron.

---

**End — Mode B “I Want” Statements**
