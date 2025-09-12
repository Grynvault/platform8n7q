#!/usr/bin/env ts-node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedWizards = seedWizards;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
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
const HOUSES = ['gryvenmoor', 'humberpuff', 'slythermere', 'ravencourt'];
function generateBitcoinAddress() {
    const prefixes = ['bc1', '1', '3'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    if (prefix === 'bc1') {
        const chars = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
        let address = 'bc1';
        const length = Math.random() > 0.5 ? 42 : 62;
        for (let i = 0; i < length - 3; i++) {
            address += chars[Math.floor(Math.random() * chars.length)];
        }
        return address;
    }
    else {
        const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
        let address = prefix;
        const length = Math.random() > 0.5 ? 34 : 35;
        for (let i = 0; i < length - prefix.length; i++) {
            address += chars[Math.floor(Math.random() * chars.length)];
        }
        return address;
    }
}
function generateManaScore(min = 500, max = 15000) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
function generateComponentScores(scaledScore) {
    const total = scaledScore / 100;
    const components = [];
    for (let i = 0; i < 5; i++) {
        components.push(Math.random());
    }
    const sum = components.reduce((a, b) => a + b, 0);
    const normalized = components.map(c => c / sum);
    return {
        rhs: normalized[0] * total,
        ras: normalized[1] * total,
        ohs: normalized[2] * total,
        oas: normalized[3] * total,
        age: normalized[4] * total,
        ver: Math.random() > 0.7 ? 10 : 0
    };
}
async function clearExistingData() {
    console.log('🧹 Clearing existing mage data...');
    await prisma.$transaction(async (tx) => {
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
async function createWallet(tx) {
    const wallet = await tx.wallet.create({
        data: {
            address: generateBitcoinAddress(),
            network: 'bitcoin',
            verified: Math.random() > 0.3
        }
    });
    return wallet.id;
}
async function createWizard(tx, walletId, handle, house) {
    const mage = await tx.mage.create({
        data: {
            walletId,
            handle,
            house,
            power: generateManaScore(100, 1000),
            pfpUrl: Math.random() > 0.6 ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${handle}` : null
        }
    });
    return mage.id;
}
async function createAuraSnapshots(tx, walletId) {
    const windows = ['24h', '48h', '7d', '30d', 'all'];
    const baseScore = generateManaScore(500, 15000);
    for (const window of windows) {
        const variance = window === '24h' ? 0.3 : window === '48h' ? 0.2 : 0.1;
        const windowScore = Math.max(100, baseScore + (Math.random() - 0.5) * baseScore * variance);
        const scaledScore = Math.min(10000, Math.max(500, Math.floor(windowScore)));
        const components = generateComponentScores(scaledScore);
        await tx.auraSnapshot.create({
            data: {
                walletId,
                window,
                rawScore: windowScore,
                scaledScore,
                rank: null,
                percentile: null,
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
async function createSocialLinks(tx, walletId, mageId) {
    if (Math.random() > 0.7) {
        const twitterHandle = TWITTER_HANDLES[Math.floor(Math.random() * TWITTER_HANDLES.length)];
        await tx.mageSocialLink.create({
            data: {
                walletId,
                platform: 'x',
                userId: Math.floor(Math.random() * 1000000).toString(),
                username: twitterHandle,
                linked: true,
                scopes: ['read'],
                linkedAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
            }
        });
    }
}
async function createAuraEvents(tx, walletId) {
    const eventTypes = ['mint', 'buy', 'sell', 'transfer_in', 'transfer_out', 'social_share_x'];
    if (Math.random() > 0.3) {
        const numEvents = Math.floor(Math.random() * 8) + 2;
        for (let i = 0; i < numEvents; i++) {
            const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
            const daysAgo = Math.floor(Math.random() * 30);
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
async function createRuneBalances(tx, walletId) {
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
    if (Math.random() > 0.4) {
        const numRunes = Math.floor(Math.random() * 3) + 1;
        const selectedRunes = sampleRunes.sort(() => 0.5 - Math.random()).slice(0, numRunes);
        for (const rune of selectedRunes) {
            await tx.runeBalance.create({
                data: {
                    walletId,
                    runeId: rune.id,
                    runeName: rune.name,
                    balance: Math.floor(Math.random() * 1000000) + 1000
                }
            });
        }
    }
}
async function seedWizards() {
    console.log('🧙‍♂️ Starting mage database seeding...');
    try {
        await clearExistingData();
        const targetCount = 75;
        const magesPerHouse = Math.floor(targetCount / HOUSES.length);
        const remainder = targetCount % HOUSES.length;
        console.log(`🏰 Creating ${targetCount} mages distributed across ${HOUSES.length} guilds`);
        await prisma.$transaction(async (tx) => {
            let totalCreated = 0;
            const usedHandles = new Set();
            for (let houseIndex = 0; houseIndex < HOUSES.length; houseIndex++) {
                const house = HOUSES[houseIndex];
                const countForThisHouse = magesPerHouse + (houseIndex < remainder ? 1 : 0);
                console.log(`⚡ Creating ${countForThisHouse} mages for ${house}...`);
                for (let i = 0; i < countForThisHouse; i++) {
                    let handle;
                    do {
                        handle = WIZARD_HANDLES[Math.floor(Math.random() * WIZARD_HANDLES.length)];
                    } while (usedHandles.has(handle));
                    usedHandles.add(handle);
                    const walletId = await createWallet(tx);
                    const mageId = await createWizard(tx, walletId, handle, house);
                    await createAuraSnapshots(tx, walletId);
                    await createSocialLinks(tx, walletId, mageId);
                    await createRuneBalances(tx, walletId);
                    await createAuraEvents(tx, walletId);
                    totalCreated++;
                }
            }
            console.log(`✅ Created ${totalCreated} mages successfully`);
        });
        console.log('📊 Calculating leaderboard rankings...');
        await calculateRankings();
        await displayStatistics();
        console.log('🎉 Wizard seeding completed successfully!');
    }
    catch (error) {
        console.error('❌ Error during mage seeding:', error);
        throw error;
    }
    finally {
        await prisma.$disconnect();
    }
}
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
    for (const house of HOUSES) {
        const count = await prisma.mage.count({ where: { house } });
        console.log(`${house.charAt(0).toUpperCase() + house.slice(1)}: ${count} mages`);
    }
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
//# sourceMappingURL=seed-mages.js.map