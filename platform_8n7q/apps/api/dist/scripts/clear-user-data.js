#!/usr/bin/env ts-node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearUserData = clearUserData;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function clearUserData() {
    console.log('🔄 Starting user data cleanup...');
    try {
        await prisma.$transaction(async (tx) => {
            console.log('📊 Clearing user data tables...');
            const socialEvents = await tx.socialIngestEvent.deleteMany({});
            console.log(`✅ Cleared ${socialEvents.count} social ingest events`);
            const auraEvents = await tx.auraEvent.deleteMany({});
            console.log(`✅ Cleared ${auraEvents.count} aura events`);
            const auraSnapshots = await tx.auraSnapshot.deleteMany({});
            console.log(`✅ Cleared ${auraSnapshots.count} aura snapshots`);
            const mageBadges = await tx.mageBadge.deleteMany({});
            console.log(`✅ Cleared ${mageBadges.count} mage badges`);
            const socialLinks = await tx.mageSocialLink.deleteMany({});
            console.log(`✅ Cleared ${socialLinks.count} mage social links`);
            const ordinalHoldings = await tx.ordinalHolding.deleteMany({});
            console.log(`✅ Cleared ${ordinalHoldings.count} ordinal holdings`);
            const runeBalances = await tx.runeBalance.deleteMany({});
            console.log(`✅ Cleared ${runeBalances.count} rune balances`);
            const mages = await tx.mage.deleteMany({});
            console.log(`✅ Cleared ${mages.count} mages`);
            const wallets = await tx.wallet.deleteMany({});
            console.log(`✅ Cleared ${wallets.count} wallets`);
            console.log('🎉 User data cleanup completed successfully!');
        });
        console.log('\n📈 Verifying cleanup results...');
        const remainingWallets = await prisma.wallet.count();
        const remainingWizards = await prisma.mage.count();
        const remainingBadges = await prisma.mageBadge.count();
        const remainingSocialLinks = await prisma.mageSocialLink.count();
        const remainingAuraSnapshots = await prisma.auraSnapshot.count();
        const remainingAuraEvents = await prisma.auraEvent.count();
        const remainingRuneBalances = await prisma.runeBalance.count();
        const remainingOrdinalHoldings = await prisma.ordinalHolding.count();
        const remainingSocialEvents = await prisma.socialIngestEvent.count();
        console.log(`Remaining wallets: ${remainingWallets}`);
        console.log(`Remaining mages: ${remainingWizards}`);
        console.log(`Remaining mage badges: ${remainingBadges}`);
        console.log(`Remaining social links: ${remainingSocialLinks}`);
        console.log(`Remaining aura snapshots: ${remainingAuraSnapshots}`);
        console.log(`Remaining aura events: ${remainingAuraEvents}`);
        console.log(`Remaining rune balances: ${remainingRuneBalances}`);
        console.log(`Remaining ordinal holdings: ${remainingOrdinalHoldings}`);
        console.log(`Remaining social events: ${remainingSocialEvents}`);
        console.log('\n🛡️ Verifying system configuration preservation...');
        const houseRules = await prisma.houseRule.count();
        const configs = await prisma.config.count();
        const adminUsers = await prisma.adminUser.count();
        const socialShards = await prisma.socialScanShard.count();
        const auditLogs = await prisma.auditLog.count();
        console.log(`House rules preserved: ${houseRules}`);
        console.log(`Configs preserved: ${configs}`);
        console.log(`Admin users preserved: ${adminUsers}`);
        console.log(`Social scan shards preserved: ${socialShards}`);
        console.log(`Audit logs preserved: ${auditLogs}`);
        if (remainingWallets === 0 && remainingWizards === 0) {
            console.log('\n✅ SUCCESS: All user data has been cleared successfully!');
            console.log('🏰 The database is now ready for the new guild naming conventions:');
            console.log('   - Gryvenmoor');
            console.log('   - Humberpuff');
            console.log('   - Slythermere');
            console.log('   - Ravencourt');
        }
        else {
            console.log('\n⚠️ WARNING: Some user data may remain. Please review the counts above.');
        }
    }
    catch (error) {
        console.error('❌ Error during user data cleanup:', error);
        throw error;
    }
    finally {
        await prisma.$disconnect();
    }
}
if (require.main === module) {
    clearUserData()
        .then(() => {
        console.log('Script completed successfully');
        process.exit(0);
    })
        .catch((error) => {
        console.error('Script failed:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=clear-user-data.js.map