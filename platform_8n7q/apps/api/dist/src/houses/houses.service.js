"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HousesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const house_rule_engine_service_1 = require("./house-rule-engine.service");
const client_1 = require("@prisma/client");
let HousesService = class HousesService {
    constructor(prisma, ruleEngine) {
        this.prisma = prisma;
        this.ruleEngine = ruleEngine;
    }
    async getHouseSummary(window = 'all') {
        const houses = await Promise.all([
            this.getHouseSummaryForHouse(client_1.HouseType.gryvenmoor, window),
            this.getHouseSummaryForHouse(client_1.HouseType.humberpuff, window),
            this.getHouseSummaryForHouse(client_1.HouseType.slythermere, window),
            this.getHouseSummaryForHouse(client_1.HouseType.ravencourt, window),
        ]);
        const totalParticipants = houses.reduce((sum, house) => sum + house.participantCount, 0);
        return {
            window,
            houses,
            totalParticipants,
            lastUpdated: new Date(),
        };
    }
    async getHouseSummaryForHouse(house, window) {
        const mages = await this.prisma.mage.findMany({
            where: { house },
            include: {
                wallet: {
                    include: {
                        auraSnapshots: {
                            where: { window },
                            take: 1,
                        },
                    },
                },
            },
        });
        const auraScores = mages
            .map(w => w.wallet.auraSnapshots[0]?.scaledScore || 0)
            .filter(score => score > 0);
        const totalAura = auraScores.reduce((sum, score) => sum + score, 0);
        const averageAura = auraScores.length > 0 ? totalAura / auraScores.length : 0;
        const topMages = mages
            .filter(w => w.wallet.auraSnapshots.length > 0)
            .sort((a, b) => (b.wallet.auraSnapshots[0]?.scaledScore || 0) - (a.wallet.auraSnapshots[0]?.scaledScore || 0))
            .slice(0, 10)
            .map(w => ({
            id: w.id,
            handle: w.handle,
            address: w.wallet.address,
            aura: w.wallet.auraSnapshots[0]?.scaledScore || 0,
            power: w.power,
        }));
        const verifiedCount = mages.filter(w => w.wallet.verified).length;
        const powerDistribution = Array(6).fill(0);
        mages.forEach(w => {
            const power = Math.max(0, Math.min(5, w.power));
            powerDistribution[power]++;
        });
        return {
            house,
            name: this.getHouseName(house),
            totalAura,
            participantCount: mages.length,
            averageAura,
            topMages,
            verifiedCount,
            powerDistribution,
        };
    }
    async getHouseLeaderboard(house, window = 'all', limit = 100, offset = 0) {
        const mages = await this.prisma.mage.findMany({
            where: { house },
            include: {
                wallet: {
                    include: {
                        auraSnapshots: {
                            where: { window },
                            take: 1,
                        },
                    },
                },
                badges: true,
                socialLinks: {
                    where: { linked: true },
                },
            },
            skip: offset,
            take: limit,
        });
        const sortedWizards = mages
            .filter(w => w.wallet.auraSnapshots.length > 0)
            .sort((a, b) => (b.wallet.auraSnapshots[0]?.scaledScore || 0) - (a.wallet.auraSnapshots[0]?.scaledScore || 0))
            .map((w, index) => ({
            rank: offset + index + 1,
            mage: {
                id: w.id,
                handle: w.handle,
                pfpUrl: w.pfpUrl,
                house: w.house,
                power: w.power,
                address: w.wallet.address,
                verified: w.wallet.verified,
            },
            aura: w.wallet.auraSnapshots[0]?.scaledScore || 0,
            badges: w.badges.map(b => b.badge),
            socialLinks: w.socialLinks.length,
            events: 0,
        }));
        return {
            house,
            window,
            mages: sortedWizards,
            total: sortedWizards.length,
            offset,
            limit,
        };
    }
    async assignHousesToWizards() {
        console.log('🏠 Starting daily house assignments...');
        try {
            const magesNeedingAssignment = await this.getWizardsNeedingAssignment();
            console.log(`Found ${magesNeedingAssignment.length} mages needing house assignment`);
            let assignedCount = 0;
            for (const mage of magesNeedingAssignment) {
                try {
                    const newHouse = await this.ruleEngine.assignHouse(mage.walletId, mage.wallet.address);
                    await this.prisma.mage.update({
                        where: { id: mage.id },
                        data: {
                            house: newHouse,
                            lastSortedAt: new Date(),
                        },
                    });
                    assignedCount++;
                }
                catch (error) {
                    console.error(`Error assigning house to mage ${mage.id}:`, error);
                }
            }
            console.log(`✅ Successfully assigned houses to ${assignedCount} mages`);
        }
        catch (error) {
            console.error('❌ Error in house assignment job:', error);
        }
    }
    async getWizardsNeedingAssignment() {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        return this.prisma.mage.findMany({
            where: {
                OR: [
                    { house: null },
                    { lastSortedAt: { lt: oneDayAgo } },
                ],
                wallet: {
                    verified: true,
                },
            },
            include: {
                wallet: {
                    include: {
                        auraSnapshots: {
                            where: { window: 'all' },
                            orderBy: { computedAt: 'desc' },
                            take: 1,
                        },
                    },
                },
            },
            orderBy: { lastSortedAt: 'asc' },
        });
    }
    async getHouseDistribution() {
        const distribution = await this.prisma.mage.groupBy({
            by: ['house'],
            _count: {
                house: true,
            },
            where: {
                house: { not: null },
                wallet: {
                    verified: true,
                },
            },
        });
        const total = distribution.reduce((sum, d) => sum + d._count.house, 0);
        return distribution.map(d => ({
            house: d.house,
            name: this.getHouseName(d.house),
            count: d._count.house,
            percentage: total > 0 ? (d._count.house / total) * 100 : 0,
        }));
    }
    async previewHouseAssignment(walletId, address) {
        const newHouse = await this.ruleEngine.assignHouse(walletId, address);
        const explanation = await this.getAssignmentExplanation(walletId, newHouse);
        return {
            house: newHouse,
            houseName: this.getHouseName(newHouse),
            explanation,
        };
    }
    async getAssignmentExplanation(walletId, house) {
        const houseExplanations = {
            [client_1.HouseType.gryvenmoor]: 'Assigned to Gryvenmoor for Grynvault expertise and product innovation focus',
            [client_1.HouseType.humberpuff]: 'Assigned to Humberpuff for RadFi mastery and yield optimization strategies',
            [client_1.HouseType.slythermere]: 'Assigned to Slythermere for social evangelism and community growth leadership',
            [client_1.HouseType.ravencourt]: 'Assigned to Ravencourt for ordinal collection expertise and ancient wisdom',
        };
        return houseExplanations[house];
    }
    getHouseName(house) {
        const names = {
            [client_1.HouseType.gryvenmoor]: 'Gryvenmoor',
            [client_1.HouseType.humberpuff]: 'Humberpuff',
            [client_1.HouseType.slythermere]: 'Slythermere',
            [client_1.HouseType.ravencourt]: 'Ravencourt',
        };
        return names[house];
    }
    async getAssignmentByAddress(address) {
        const wallet = await this.prisma.wallet.findUnique({
            where: { address },
            include: {
                mage: true,
                auraSnapshots: {
                    where: { window: 'all' },
                    orderBy: { computedAt: 'desc' },
                    take: 1,
                },
            },
        });
        if (!wallet || !wallet.mage) {
            return {
                address,
                guild: null,
                guildName: null,
                aura: 0,
                assigned: false,
            };
        }
        const mage = wallet.mage;
        const aura = wallet.auraSnapshots[0]?.scaledScore || 0;
        return {
            address,
            guild: mage.house,
            guildName: mage.house ? this.getHouseName(mage.house) : null,
            aura,
            assigned: !!mage.house,
            mageId: mage.id,
            verified: wallet.verified,
        };
    }
    async createContract(address, guildId, duration = 30) {
        const wallet = await this.prisma.wallet.findUnique({
            where: { address },
            include: { mage: true },
        });
        if (!wallet) {
            throw new Error('Wallet not found');
        }
        let mage = wallet.mage;
        if (!mage) {
            mage = await this.prisma.mage.create({
                data: {
                    walletId: wallet.id,
                    handle: `Wizard_${address.slice(-8)}`,
                    house: guildId,
                    power: 1,
                    lastSortedAt: new Date(),
                },
            });
        }
        else {
            mage = await this.prisma.mage.update({
                where: { id: mage.id },
                data: {
                    house: guildId,
                    lastSortedAt: new Date(),
                },
            });
        }
        const expiresAt = new Date(Date.now() + duration * 24 * 60 * 60 * 1000);
        return {
            address,
            guildId,
            guildName: this.getHouseName(guildId),
            duration,
            expiresAt,
            createdAt: new Date(),
            mageId: mage.id,
        };
    }
    async initializeDefaultRules() {
        const existingRules = await this.prisma.houseRule.count();
        if (existingRules === 0) {
            console.log('🏠 Initializing default house rules...');
            const defaultRules = await this.ruleEngine.getDefaultRules();
            for (const rule of defaultRules) {
                await this.prisma.houseRule.create({
                    data: {
                        priority: rule.priority,
                        ruleJson: rule.ruleJson,
                        house: rule.house,
                        enabled: rule.enabled,
                    },
                });
            }
            console.log('✅ Default house rules initialized');
        }
    }
};
exports.HousesService = HousesService;
exports.HousesService = HousesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        house_rule_engine_service_1.HouseRuleEngine])
], HousesService);
//# sourceMappingURL=houses.service.js.map