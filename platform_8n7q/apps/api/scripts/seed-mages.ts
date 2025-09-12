#!/usr/bin/env ts-node

import { PrismaClient, HouseType } from '@prisma/client';
import { randomBytes } from 'crypto';

/**
 * Script to seed the Platform 8 7/4 database with sample mages and realistic data
 * This populates leaderboards with engaging content for development and testing
 */

const prisma = new PrismaClient();

// Sample data arrays for generating realistic content
const WIZARD_HANDLES = [
  'CryptomancerX', 'RuneSeeker', 'BitcoinWizard', 'SatoshiMage', 'OrdinalMaster',
  'MysticTrader', 'DiamondHands', 'BlockchainSage', 'CipherSorcerer', 'HashWizard',
  'SatStacker', 'RunicScribe', 'OrdinalGuard', 'CryptoAlchemist', 'BitWarden',
  'MagicInternet', 'SatHunter', 'RuneMaster', 'OrdinalSeer', 'BitcoinShaman',
  'DigitalMage', 'CoinWizard', 'SatCollector', 'RuneKeeper', 'OrdinalSage',
  'CryptoMystic', 'BitcoinDruid', 'HashMancer', 'SatWhisperer', 'RuneWeaver',
  'OrdinalMage', 'BlockWizard', 'CipherMage', 'SatMage', 'RunicWizard',
  'OrdinalWitch', 'BitcoinOracle', 'CryptoWitch', 'SatOracle', 'RuneSeer',
  'OrdinalDruid', 'BitcoinMystic', 'CryptoSage', 'SatMystic', 'RuneMystic',
  'OrdinalOracle', 'BitcoinSeer', 'CryptoOracle', 'SatSage', 'RuneOracle',
  'TheRuneSlayer', 'BitcoinViking', 'SatoshiKnight', 'OrdinalPaladin', 'CryptoWarrior',
  'RuneDestroyer', 'BitcoinBerserker', 'SatGuardian', 'OrdinalCrusader', 'CipherKnight',
  'HashSlayer', 'BitcoinNinja', 'SatSamurai', 'OrdinalAssassin', 'CryptoRogue',
  'RuneNinja', 'BitcoinRanger', 'SatArcher', 'OrdinalHunter', 'CipherRanger',
  'SatoshiGhost', 'BitcoinShadow', 'RunePhantom', 'OrdinalSpecter', 'CryptoSpirit',
  'QuantumWizard', 'CosmicMage', 'AstralSage', 'CelestialOracle', 'StardustMystic',
  'VoidWalker', 'EtherMancer', 'PlasmaSorcerer', 'NebulaMage', 'GalacticWizard',
  'TimeWarden', 'SpaceMage', 'DimensionSeer', 'QuantumSeer', 'CosmicOracle',
  'InfinityMage', 'UniversalWizard', 'EternalSage', 'ImmortalMystic', 'DivineOracle',
  'LegendaryMage', 'MythicalWizard', 'EpicSorcerer', 'RareEnchanter', 'CommonMage'
];

const TWITTER_HANDLES = [
  'cryptomage1', 'runemage_btc', 'ordinalsage', 'bitcoinmystic', 'satseeker',
  'magicbtc', 'runehunter', 'ordinalking', 'cryptodruid', 'hashmage',
  'bitmagic21', 'runekeeper', 'ordinalmage', 'satmage', 'cryptosage',
  'bitcoinwitch', 'runeseer', 'ordinaloracle', 'satmystic', 'ciphermage'
];

const HOUSES: HouseType[] = ['gryvenmoor', 'humberpuff', 'slythermere', 'ravencourt'];

/**
 * Generate a realistic-looking Bitcoin address
 */
function generateBitcoinAddress(): string {
  const prefixes = ['bc1', '1', '3'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  
  if (prefix === 'bc1') {
    // Bech32 address (starts with bc1)
    const chars = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
    let address = 'bc1';
    const length = Math.random() > 0.5 ? 42 : 62; // P2WPKH or P2WSH
    for (let i = 0; i < length - 3; i++) {
      address += chars[Math.floor(Math.random() * chars.length)];
    }
    return address;
  } else {
    // Legacy or P2SH address
    const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    let address = prefix;
    const length = Math.random() > 0.5 ? 34 : 35;
    for (let i = 0; i < length - prefix.length; i++) {
      address += chars[Math.floor(Math.random() * chars.length)];
    }
    return address;
  }
}

/**
 * Generate a random mana score between min and max
 */
function generateManaScore(min: number = 500, max: number = 15000): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate component scores that add up to the total scaled score
 */
function generateComponentScores(scaledScore: number) {
  const total = scaledScore / 100; // Convert to decimal for distribution
  const components = [];
  
  // Generate 5 random weights
  for (let i = 0; i < 5; i++) {
    components.push(Math.random());
  }
  
  // Normalize weights to sum to 1
  const sum = components.reduce((a, b) => a + b, 0);
  const normalized = components.map(c => c / sum);
  
  // Apply weights to total score
  return {
    rhs: normalized[0] * total,
    ras: normalized[1] * total,
    ohs: normalized[2] * total,
    oas: normalized[3] * total,
    age: normalized[4] * total,
    ver: Math.random() > 0.7 ? 10 : 0 // 30% chance of verification bonus
  };
}

/**
 * Clear existing mage data to make script rerunnable
 */
async function clearExistingData() {
  console.log('🧹 Clearing existing mage data...');
  
  await prisma.$transaction(async (tx) => {
    // Clear in correct order to respect foreign key constraints
    await tx.socialIngestEvent.deleteMany({});
    await tx.auraEvent.deleteMany({});
    await tx.auraSnapshot.deleteMany({});
    await tx.mageBadge.deleteMany({});
    await tx.mageSocialLink.deleteMany({});
    await tx.ordinalHolding.deleteMany({});
    await tx.runeBalance.deleteMany({});
    await tx.mage.deleteMany({});
    await tx.wallet.deleteMany({});
  });
  
  console.log('✅ Existing data cleared');
}

/**
 * Create a wallet with realistic Bitcoin address
 */
async function createWallet(tx: any): Promise<string> {
  const wallet = await tx.wallet.create({
    data: {
      address: generateBitcoinAddress(),
      network: 'bitcoin',
      verified: Math.random() > 0.3 // 70% verification rate
    }
  });
  return wallet.id;
}

/**
 * Create a mage with realistic profile data
 */
async function createWizard(tx: any, walletId: string, handle: string, house: HouseType) {
  const mage = await tx.mage.create({
    data: {
      walletId,
      handle,
      house,
      power: generateManaScore(100, 1000), // Power is separate from aura score
      pfpUrl: Math.random() > 0.6 ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${handle}` : null
    }
  });
  return mage.id;
}

/**
 * Create aura snapshots for different time windows
 */
async function createAuraSnapshots(tx: any, walletId: string) {
  const windows = ['24h', '48h', '7d', '30d', 'all'];
  const baseScore = generateManaScore(500, 15000);
  
  for (const window of windows) {
    // Vary scores slightly between windows (recent activity affects shorter windows more)
    const variance = window === '24h' ? 0.3 : window === '48h' ? 0.2 : 0.1;
    const windowScore = Math.max(100, baseScore + (Math.random() - 0.5) * baseScore * variance);
    const scaledScore = Math.min(10000, Math.max(500, Math.floor(windowScore))); // Ensure minimum 500 as requested
    
    const components = generateComponentScores(scaledScore);
    
    await tx.auraSnapshot.create({
      data: {
        walletId,
        window,
        rawScore: windowScore,
        scaledScore,
        rank: null, // Will be calculated later
        percentile: null, // Will be calculated later
        computedAt: new Date(),
        rhs: components.rhs,
        ras: components.ras,
        ohs: components.ohs,
        oas: components.oas,
        age: components.age,
        ver: components.ver
      }
    });
  }
}

/**
 * Create social links for some mages
 */
async function createSocialLinks(tx: any, walletId: string, mageId: string) {
  if (Math.random() > 0.7) { // 30% chance of having Twitter
    const twitterHandle = TWITTER_HANDLES[Math.floor(Math.random() * TWITTER_HANDLES.length)];
    await tx.mageSocialLink.create({
      data: {
        walletId,
        platform: 'x',
        userId: Math.floor(Math.random() * 1000000).toString(),
        username: twitterHandle,
        linked: true,
        scopes: ['read'],
        linkedAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000) // Random date within last year
      }
    });
  }
}

/**
 * Create sample aura events for some mages
 */
async function createAuraEvents(tx: any, walletId: string) {
  const eventTypes = ['mint', 'buy', 'sell', 'transfer_in', 'transfer_out', 'social_share_x'];
  
  // 70% chance of having some aura events
  if (Math.random() > 0.3) {
    const numEvents = Math.floor(Math.random() * 8) + 2; // 2-10 events
    
    for (let i = 0; i < numEvents; i++) {
      const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
      const daysAgo = Math.floor(Math.random() * 30); // Events in last 30 days
      const happenedAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      
      await tx.auraEvent.create({
        data: {
          walletId,
          type: eventType,
          amount: ['buy', 'sell'].includes(eventType) ? Math.random() * 10 : null,
          counterparty: ['transfer_in', 'transfer_out'].includes(eventType) 
            ? generateBitcoinAddress() 
            : null,
          happenedAt,
          metadata: eventType === 'mint' 
            ? { inscription_id: `${Math.random().toString(36).substr(2, 8)}i0` }
            : null
        }
      });
    }
  }
}

/**
 * Create sample rune balances for some mages
 */
async function createRuneBalances(tx: any, walletId: string) {
  const sampleRunes = [
    { id: 'UNCOMMON•GOODS', name: 'UNCOMMON•GOODS' },
    { id: 'RSIC•GENESIS•RUNE', name: 'RSIC•GENESIS•RUNE' },
    { id: 'DOG•GO•TO•THE•MOON', name: 'DOG•GO•TO•THE•MOON' },
    { id: 'SATOSHI•NAKAMOTO', name: 'SATOSHI•NAKAMOTO' },
    { id: 'BITCOIN•PIZZA•DAY', name: 'BITCOIN•PIZZA•DAY' },
    { id: 'ORDINAL•THEORY', name: 'ORDINAL•THEORY' },
    { id: 'DIGITAL•ARTIFACTS', name: 'DIGITAL•ARTIFACTS' },
    { id: 'RARE•PEPE•RUNES', name: 'RARE•PEPE•RUNES' },
    { id: 'HODLERS•REWARD', name: 'HODLERS•REWARD' },
    { id: 'MAGIC•INTERNET•MONEY', name: 'MAGIC•INTERNET•MONEY' }
  ];
  
  // 60% chance of having rune balances
  if (Math.random() > 0.4) {
    const numRunes = Math.floor(Math.random() * 3) + 1; // 1-3 runes
    const selectedRunes = sampleRunes.sort(() => 0.5 - Math.random()).slice(0, numRunes);
    
    for (const rune of selectedRunes) {
      await tx.runeBalance.create({
        data: {
          walletId,
          runeId: rune.id,
          runeName: rune.name,
          balance: Math.floor(Math.random() * 1000000) + 1000 // 1k to 1M runes
        }
      });
    }
  }
}

/**
 * Main seeding function
 */
async function seedWizards() {
  console.log('🧙‍♂️ Starting mage database seeding...');
  
  try {
    // Clear existing data first
    await clearExistingData();
    
    const targetCount = 75; // Create 75 mages for good leaderboard population
    const magesPerHouse = Math.floor(targetCount / HOUSES.length);
    const remainder = targetCount % HOUSES.length;
    
    console.log(`🏰 Creating ${targetCount} mages distributed across ${HOUSES.length} guilds`);
    
    await prisma.$transaction(async (tx) => {
      let totalCreated = 0;
      const usedHandles = new Set<string>();
      
      for (let houseIndex = 0; houseIndex < HOUSES.length; houseIndex++) {
        const house = HOUSES[houseIndex];
        const countForThisHouse = magesPerHouse + (houseIndex < remainder ? 1 : 0);
        
        console.log(`⚡ Creating ${countForThisHouse} mages for ${house}...`);
        
        for (let i = 0; i < countForThisHouse; i++) {
          // Select unique handle
          let handle: string;
          do {
            handle = WIZARD_HANDLES[Math.floor(Math.random() * WIZARD_HANDLES.length)];
          } while (usedHandles.has(handle));
          usedHandles.add(handle);
          
          // Create wallet
          const walletId = await createWallet(tx);
          
          // Create mage
          const mageId = await createWizard(tx, walletId, handle, house);
          
          // Create aura snapshots
          await createAuraSnapshots(tx, walletId);
          
          // Maybe create social links
          await createSocialLinks(tx, walletId, mageId);
          
          // Maybe create rune balances
          await createRuneBalances(tx, walletId);
          
          // Maybe create some aura events
          await createAuraEvents(tx, walletId);
          
          totalCreated++;
        }
      }
      
      console.log(`✅ Created ${totalCreated} mages successfully`);
    });
    
    // Calculate rankings after all data is inserted
    console.log('📊 Calculating leaderboard rankings...');
    await calculateRankings();
    
    // Display final statistics
    await displayStatistics();
    
    console.log('🎉 Wizard seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error during mage seeding:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * Calculate rankings and percentiles for all aura snapshots
 */
async function calculateRankings() {
  const windows = ['24h', '48h', '7d', '30d', 'all'];
  
  for (const window of windows) {
    const snapshots = await prisma.auraSnapshot.findMany({
      where: { window },
      orderBy: { scaledScore: 'desc' }
    });
    
    const totalCount = snapshots.length;
    
    for (let i = 0; i < snapshots.length; i++) {
      const rank = i + 1;
      const percentile = (totalCount - i) / totalCount;
      
      await prisma.auraSnapshot.update({
        where: {
          walletId_window: {
            walletId: snapshots[i].walletId,
            window: window
          }
        },
        data: {
          rank,
          percentile
        }
      });
    }
  }
}

/**
 * Display final statistics about created data
 */
async function displayStatistics() {
  console.log('\n📈 Seeding Statistics:');
  
  const walletCount = await prisma.wallet.count();
  const mageCount = await prisma.mage.count();
  const auraSnapshotCount = await prisma.auraSnapshot.count();
  const auraEventCount = await prisma.auraEvent.count();
  const socialLinkCount = await prisma.mageSocialLink.count();
  const runeBalanceCount = await prisma.runeBalance.count();
  
  console.log(`Total Wallets: ${walletCount}`);
  console.log(`Total Wizards: ${mageCount}`);
  console.log(`Total Aura Snapshots: ${auraSnapshotCount}`);
  console.log(`Total Aura Events: ${auraEventCount}`);
  console.log(`Total Social Links: ${socialLinkCount}`);
  console.log(`Total Rune Balances: ${runeBalanceCount}`);
  
  // Guild distribution
  for (const house of HOUSES) {
    const count = await prisma.mage.count({ where: { house } });
    console.log(`${house.charAt(0).toUpperCase() + house.slice(1)}: ${count} mages`);
  }
  
  // Top 5 mages by aura (all-time)
  console.log('\n🏆 Top 5 Wizards (All-Time Aura):');
  const topWizards = await prisma.auraSnapshot.findMany({
    where: { window: 'all' },
    orderBy: { scaledScore: 'desc' },
    take: 5,
    include: {
      wallet: {
        include: {
          mage: true
        }
      }
    }
  });
  
  topWizards.forEach((snapshot, index) => {
    console.log(`${index + 1}. ${snapshot.wallet.mage?.handle} (${snapshot.wallet.mage?.house}) - ${snapshot.scaledScore} aura`);
  });
}

// Run the seeding if this script is executed directly
if (require.main === module) {
  seedWizards()
    .then(() => {
      console.log('Script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Script failed:', error);
      process.exit(1);
    });
}

export { seedWizards };