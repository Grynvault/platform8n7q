#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

/**
 * Script to clear all user/mages data while preserving system configuration
 * This allows starting fresh with new guild naming conventions
 */

const prisma = new PrismaClient();

async function clearUserData() {
  console.log('🔄 Starting user data cleanup...');
  
  try {
    // Start a transaction to ensure all operations succeed or fail together
    await prisma.$transaction(async (tx) => {
      console.log('📊 Clearing user data tables...');
      
      // Clear all user data tables in the correct order (respecting foreign key constraints)
      // Note: Most relations have CASCADE deletes, so starting with wallets will cascade to related tables
      
      // 1. Clear social ingest events (independent table)
      const socialEvents = await tx.socialIngestEvent.deleteMany({});
      console.log(`✅ Cleared ${socialEvents.count} social ingest events`);
      
      // 2. Clear aura events (will cascade from wallets, but clearing explicitly first)
      const auraEvents = await tx.auraEvent.deleteMany({});
      console.log(`✅ Cleared ${auraEvents.count} aura events`);
      
      // 3. Clear aura snapshots (will cascade from wallets, but clearing explicitly first)  
      const auraSnapshots = await tx.auraSnapshot.deleteMany({});
      console.log(`✅ Cleared ${auraSnapshots.count} aura snapshots`);
      
      // 4. Clear mage badges (will cascade from mages, but clearing explicitly first)
      const mageBadges = await tx.mageBadge.deleteMany({});
      console.log(`✅ Cleared ${mageBadges.count} mage badges`);
      
      // 5. Clear mage social links (will cascade from wallets, but clearing explicitly first)
      const socialLinks = await tx.mageSocialLink.deleteMany({});
      console.log(`✅ Cleared ${socialLinks.count} mage social links`);
      
      // 6. Clear ordinal holdings (will cascade from wallets, but clearing explicitly first)
      const ordinalHoldings = await tx.ordinalHolding.deleteMany({});
      console.log(`✅ Cleared ${ordinalHoldings.count} ordinal holdings`);
      
      // 7. Clear rune balances (will cascade from wallets, but clearing explicitly first)
      const runeBalances = await tx.runeBalance.deleteMany({});
      console.log(`✅ Cleared ${runeBalances.count} rune balances`);
      
      // 8. Clear mages (will cascade delete mage_badges, mage_social_links)
      const mages = await tx.mage.deleteMany({});
      console.log(`✅ Cleared ${mages.count} mages`);
      
      // 9. Clear wallets (parent table - this should cascade to any remaining related data)
      const wallets = await tx.wallet.deleteMany({});
      console.log(`✅ Cleared ${wallets.count} wallets`);
      
      console.log('🎉 User data cleanup completed successfully!');
    });
    
    // Verify the cleanup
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
    
    // Verify system configuration is preserved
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
    } else {
      console.log('\n⚠️ WARNING: Some user data may remain. Please review the counts above.');
    }
    
  } catch (error) {
    console.error('❌ Error during user data cleanup:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the cleanup if this script is executed directly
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

export { clearUserData };