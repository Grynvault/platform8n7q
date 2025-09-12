# Database Management Scripts

## seed-wizards.ts

This script seeds the Platform 8 7/4 database with realistic sample wizards and data to populate leaderboards for development and testing.

### What it creates:
- **75 sample wizards** distributed evenly across all 4 guilds
- **Realistic Bitcoin addresses** for wallet addresses
- **Diverse wizard handles** and profile data
- **Aura snapshots** with varying mana scores (500-15000) across multiple time windows
- **Social links** for ~30% of wizards (Twitter/X)
- **Rune balances** for ~60% of wizards with various rune types
- **Aura events** representing realistic blockchain activity
- **Proper leaderboard rankings** and percentiles

### Guild Distribution:
- **Gryvenmoor** - ~19 wizards
- **Humberpuff** - ~19 wizards 
- **Slythermere** - ~19 wizards
- **Ravencourt** - ~18 wizards

### Features:
- **Rerunnable** - Clears existing data before seeding
- **Transactional** - All operations succeed or fail together
- **Realistic data** - Bitcoin addresses, wizard names, varied scores
- **Multiple time windows** - 24h, 48h, 7d, 30d, all-time aura snapshots
- **Comprehensive statistics** - Shows detailed results after seeding

### Usage:
```bash
npx ts-node scripts/seed-wizards.ts
```

## clear-user-data.ts

This script clears all user/mages data from the Platform 8 7/4 database while preserving system configuration.

### What it clears:
- **wizards** - Main user/mages table
- **wizard_badges** - User badges 
- **wizard_social_links** - Social media links
- **aura_snapshots** - Aura/mana scores
- **wallets** - Wallet information (parent of wizards)
- **rune_balances** - User rune holdings
- **ordinal_holdings** - User ordinal holdings
- **aura_events** - User aura events
- **social_ingest_events** - Social media activity data

### What it preserves:
- **house_rules** - Guild/house configuration
- **configs** - System configuration
- **social_scan_shards** - System data for social scanning
- **admin_users** - Admin accounts
- **audit_logs** - System audit trail
- Database schema and enum definitions

### Usage:
```bash
npx ts-node scripts/clear-user-data.ts
```

### Safety Features:
- Uses database transactions (all-or-nothing approach)
- Respects foreign key constraints and cascade deletes
- Provides detailed logging and verification
- Counts remaining records to verify success

### New Guild Names Ready:
After running this script, the database is ready for the new guild naming conventions:
- Gryvenmoor (replaces ravenblaze)
- Humberpuff (replaces pufflestuff)
- Slythermere (replaces slytherip)
- Ravencourt (replaces spliffindor)

> **Note:** You'll need to update the HouseType enum in the Prisma schema to reflect the new guild names when you're ready to implement them.