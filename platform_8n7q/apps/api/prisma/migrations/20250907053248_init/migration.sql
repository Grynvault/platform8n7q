-- CreateEnum
CREATE TYPE "HouseType" AS ENUM ('ravenblaze', 'spliffindor', 'slytherip', 'pufflestuff');

-- CreateEnum
CREATE TYPE "BadgeType" AS ENUM ('verified', 'og', 'whale', 'minter', 'trader', 'rare_sat', 'blue_chip');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('mint', 'buy', 'sell', 'transfer_in', 'transfer_out', 'etch', 'social_share_x', 'social_share_farcaster', 'social_share_nostr');

-- CreateTable
CREATE TABLE "wallets" (
    "id" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "network" TEXT NOT NULL DEFAULT 'bitcoin',
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wizards" (
    "id" TEXT NOT NULL,
    "wallet_id" TEXT NOT NULL,
    "handle" TEXT,
    "pfp_url" TEXT,
    "house" "HouseType",
    "power" INTEGER NOT NULL DEFAULT 0,
    "last_sorted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wizards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wizard_badges" (
    "id" TEXT NOT NULL,
    "wizard_id" TEXT NOT NULL,
    "badge" "BadgeType" NOT NULL,
    "earned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wizard_badges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wizard_social_links" (
    "wallet_id" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "linked" BOOLEAN NOT NULL DEFAULT true,
    "scopes" TEXT[],
    "linked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "access_token" TEXT,
    "refresh_token" TEXT,
    "expires_at" TIMESTAMP(3),

    CONSTRAINT "wizard_social_links_pkey" PRIMARY KEY ("wallet_id","platform")
);

-- CreateTable
CREATE TABLE "rune_balances" (
    "wallet_id" TEXT NOT NULL,
    "rune_id" TEXT NOT NULL,
    "rune_name" TEXT NOT NULL,
    "balance" DECIMAL(78,0) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rune_balances_pkey" PRIMARY KEY ("wallet_id","rune_id")
);

-- CreateTable
CREATE TABLE "ordinal_holdings" (
    "wallet_id" TEXT NOT NULL,
    "inscription_id" TEXT NOT NULL,
    "collection_id" TEXT,
    "collection_name" TEXT,
    "sat_rarity" TEXT,
    "acquired_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ordinal_holdings_pkey" PRIMARY KEY ("wallet_id","inscription_id")
);

-- CreateTable
CREATE TABLE "aura_events" (
    "id" BIGSERIAL NOT NULL,
    "wallet_id" TEXT NOT NULL,
    "type" "EventType" NOT NULL,
    "amount" DECIMAL(20,8),
    "counterparty" TEXT,
    "metadata" JSONB,
    "happened_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "aura_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aura_snapshots" (
    "wallet_id" TEXT NOT NULL,
    "window" TEXT NOT NULL,
    "raw_score" DECIMAL(20,8) NOT NULL,
    "scaled_score" INTEGER NOT NULL,
    "rank" INTEGER,
    "percentile" DECIMAL(5,4),
    "computed_at" TIMESTAMP(3) NOT NULL,
    "rhs" DECIMAL(20,8) NOT NULL DEFAULT 0,
    "ras" DECIMAL(20,8) NOT NULL DEFAULT 0,
    "ohs" DECIMAL(20,8) NOT NULL DEFAULT 0,
    "oas" DECIMAL(20,8) NOT NULL DEFAULT 0,
    "age" DECIMAL(20,8) NOT NULL DEFAULT 0,
    "ver" DECIMAL(20,8) NOT NULL DEFAULT 0,

    CONSTRAINT "aura_snapshots_pkey" PRIMARY KEY ("wallet_id","window")
);

-- CreateTable
CREATE TABLE "house_rules" (
    "id" TEXT NOT NULL,
    "priority" INTEGER NOT NULL,
    "rule_json" JSONB NOT NULL,
    "house" "HouseType" NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "house_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configs" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "configs_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "social_scan_shards" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "user_ids" TEXT[],
    "since_id" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "social_scan_shards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "social_ingest_events" (
    "id" BIGSERIAL NOT NULL,
    "wallet_id" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "social_user_id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "detected_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "matched_signals" TEXT[],
    "is_retweet" BOOLEAN NOT NULL DEFAULT false,
    "is_reply" BOOLEAN NOT NULL DEFAULT false,
    "deleted_rechecked" BOOLEAN NOT NULL DEFAULT false,
    "eligible" BOOLEAN NOT NULL DEFAULT true,
    "excess" BOOLEAN NOT NULL DEFAULT false,
    "score_awarded" DECIMAL(20,8) NOT NULL DEFAULT 0,

    CONSTRAINT "social_ingest_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" BIGSERIAL NOT NULL,
    "action" TEXT NOT NULL,
    "user_id" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "wallets_address_key" ON "wallets"("address");

-- CreateIndex
CREATE UNIQUE INDEX "wizards_wallet_id_key" ON "wizards"("wallet_id");

-- CreateIndex
CREATE UNIQUE INDEX "wizard_badges_wizard_id_badge_key" ON "wizard_badges"("wizard_id", "badge");

-- CreateIndex
CREATE INDEX "aura_events_wallet_id_happened_at_idx" ON "aura_events"("wallet_id", "happened_at");

-- CreateIndex
CREATE INDEX "aura_events_happened_at_idx" ON "aura_events"("happened_at");

-- CreateIndex
CREATE INDEX "aura_snapshots_window_scaled_score_idx" ON "aura_snapshots"("window", "scaled_score");

-- CreateIndex
CREATE INDEX "aura_snapshots_computed_at_idx" ON "aura_snapshots"("computed_at");

-- CreateIndex
CREATE INDEX "house_rules_priority_idx" ON "house_rules"("priority");

-- CreateIndex
CREATE UNIQUE INDEX "social_scan_shards_name_key" ON "social_scan_shards"("name");

-- CreateIndex
CREATE INDEX "social_ingest_events_wallet_id_platform_created_at_idx" ON "social_ingest_events"("wallet_id", "platform", "created_at");

-- CreateIndex
CREATE INDEX "social_ingest_events_platform_created_at_idx" ON "social_ingest_events"("platform", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_username_key" ON "admin_users"("username");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at");

-- AddForeignKey
ALTER TABLE "wizards" ADD CONSTRAINT "wizards_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wizard_badges" ADD CONSTRAINT "wizard_badges_wizard_id_fkey" FOREIGN KEY ("wizard_id") REFERENCES "wizards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wizard_social_links" ADD CONSTRAINT "social_links_wallet_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wizard_social_links" ADD CONSTRAINT "social_links_wizard_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wizards"("wallet_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rune_balances" ADD CONSTRAINT "rune_balances_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordinal_holdings" ADD CONSTRAINT "ordinal_holdings_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aura_events" ADD CONSTRAINT "aura_events_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aura_snapshots" ADD CONSTRAINT "aura_snapshots_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
