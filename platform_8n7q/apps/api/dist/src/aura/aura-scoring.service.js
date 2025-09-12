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
exports.AuraScoringService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const client_1 = require("@prisma/client");
let AuraScoringService = class AuraScoringService {
    constructor(prisma) {
        this.prisma = prisma;
        this.DEFAULT_WEIGHTS = {
            rhs: 0.35,
            ras: 0.15,
            ohs: 0.35,
            oas: 0.10,
            age: 0.03,
            ver: 0.02,
        };
        this.DEFAULT_RUNE_WEIGHTS = {
            'GRYN': 2.0,
        };
        this.DEFAULT_COLLECTION_WEIGHTS = {
            'wzrds': 2.0,
            'twelvefold': 1.6,
        };
        this.DEFAULT_RARITY_MULTIPLIERS = {
            common: 1.0,
            uncommon: 1.2,
            rare: 1.5,
            epic: 2.0,
            mythic: 3.0,
        };
    }
    async calculateAuraScore(walletId, window) {
        const weights = await this.getWeights();
        const components = {
            rhs: await this.calculateRHS(walletId, window),
            ras: await this.calculateRAS(walletId, window),
            ohs: await this.calculateOHS(walletId, window),
            oas: await this.calculateOAS(walletId, window),
            age: await this.calculateAGE(walletId),
            ver: await this.calculateVER(walletId),
        };
        const rawScore = weights.rhs * components.rhs +
            weights.ras * components.ras +
            weights.ohs * components.ohs +
            weights.oas * components.oas +
            weights.age * components.age +
            weights.ver * components.ver;
        const scaledScore = Math.max(0, Math.min(10000, Math.round(rawScore * 1000)));
        return {
            rawScore,
            scaledScore,
            components,
        };
    }
    async calculateRHS(walletId, window) {
        const runeBalances = await this.prisma.runeBalance.findMany({
            where: { walletId },
        });
        const runeWeights = await this.getRuneWeights();
        let score = 0;
        for (const balance of runeBalances) {
            const weight = runeWeights[balance.runeId] || runeWeights[balance.runeName] || 1.0;
            const balanceNum = parseFloat(balance.balance.toString());
            score += weight * Math.log(1 + balanceNum);
        }
        return score;
    }
    async calculateRAS(walletId, window) {
        const windowDate = this.getWindowDate(window);
        const events = await this.prisma.auraEvent.findMany({
            where: {
                walletId,
                type: { in: [client_1.EventType.mint, client_1.EventType.transfer_in, client_1.EventType.transfer_out] },
                happenedAt: { gte: windowDate },
            },
        });
        let mints = 0;
        let netInflow = 0;
        const counterparties = new Set();
        for (const event of events) {
            if (event.type === client_1.EventType.mint) {
                mints++;
            }
            if (event.counterparty) {
                counterparties.add(event.counterparty);
            }
            const amount = parseFloat(event.amount?.toString() || '0');
            if (event.type === client_1.EventType.transfer_in) {
                netInflow += amount;
            }
            else if (event.type === client_1.EventType.transfer_out) {
                netInflow -= amount;
            }
        }
        return 5 * mints + 2 * counterparties.size + 0.002 * Math.max(0, netInflow);
    }
    async calculateOHS(walletId, window) {
        const holdings = await this.prisma.ordinalHolding.findMany({
            where: { walletId },
        });
        const collectionWeights = await this.getCollectionWeights();
        const rarityMultipliers = await this.getRarityMultipliers();
        let score = 0;
        const collectionCounts = new Map();
        for (const holding of holdings) {
            const collectionId = holding.collectionId || 'uncategorized';
            const rarity = holding.satRarity || 'common';
            if (!collectionCounts.has(collectionId)) {
                collectionCounts.set(collectionId, { count: 0, rarities: [] });
            }
            const collection = collectionCounts.get(collectionId);
            collection.count++;
            collection.rarities.push(rarity);
        }
        for (const [collectionId, data] of collectionCounts) {
            const weight = collectionWeights[collectionId] || 1.0;
            const avgRarityMultiplier = data.rarities.reduce((sum, rarity) => {
                return sum + (rarityMultipliers[rarity] || 1.0);
            }, 0) / data.rarities.length;
            score += weight * data.count * avgRarityMultiplier;
        }
        return score;
    }
    async calculateOAS(walletId, window) {
        const windowDate = this.getWindowDate(window);
        const events = await this.prisma.auraEvent.findMany({
            where: {
                walletId,
                type: { in: [client_1.EventType.buy, client_1.EventType.sell, client_1.EventType.transfer_in, client_1.EventType.transfer_out] },
                happenedAt: { gte: windowDate },
            },
            orderBy: { happenedAt: 'asc' },
        });
        const counterparties = new Set();
        const activeDays = new Set();
        for (const event of events) {
            if (event.counterparty) {
                counterparties.add(event.counterparty);
            }
            const dayKey = event.happenedAt.toISOString().split('T')[0];
            activeDays.add(dayKey);
        }
        return events.length + counterparties.size * 2 + activeDays.size * 3;
    }
    async calculateAGE(walletId) {
        const [earliestEvent, earliestOrdinal] = await Promise.all([
            this.prisma.auraEvent.findFirst({
                where: { walletId },
                orderBy: { happenedAt: 'asc' },
            }),
            this.prisma.ordinalHolding.findFirst({
                where: { walletId, acquiredAt: { not: null } },
                orderBy: { acquiredAt: 'asc' },
            }),
        ]);
        const earliestDate = [
            earliestEvent?.happenedAt,
            earliestOrdinal?.acquiredAt,
        ]
            .filter(Boolean)
            .sort((a, b) => a.getTime() - b.getTime())[0];
        if (!earliestDate) {
            return 0;
        }
        const daysSince = (Date.now() - earliestDate.getTime()) / (1000 * 60 * 60 * 24);
        return 100 / (1 + Math.exp(-daysSince / 365));
    }
    async calculateVER(walletId) {
        const wallet = await this.prisma.wallet.findUnique({
            where: { id: walletId },
            include: {
                socialLinks: {
                    where: { linked: true },
                },
            },
        });
        if (!wallet) {
            return 0;
        }
        let score = 0;
        if (wallet.verified) {
            score += 50;
        }
        score += wallet.socialLinks.length * 10;
        return Math.min(100, score);
    }
    getWindowDate(window) {
        const now = new Date();
        switch (window) {
            case '24h':
                return new Date(now.getTime() - 24 * 60 * 60 * 1000);
            case '48h':
                return new Date(now.getTime() - 48 * 60 * 60 * 1000);
            case '7d':
                return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            case '30d':
                return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            case 'all':
            default:
                return new Date(0);
        }
    }
    async getWeights() {
        const config = await this.prisma.config.findUnique({
            where: { key: 'aura_weights' },
        });
        return config?.value || this.DEFAULT_WEIGHTS;
    }
    async getRuneWeights() {
        const config = await this.prisma.config.findUnique({
            where: { key: 'rune_weights' },
        });
        return config?.value || this.DEFAULT_RUNE_WEIGHTS;
    }
    async getCollectionWeights() {
        const config = await this.prisma.config.findUnique({
            where: { key: 'collection_weights' },
        });
        return config?.value || this.DEFAULT_COLLECTION_WEIGHTS;
    }
    async getRarityMultipliers() {
        const config = await this.prisma.config.findUnique({
            where: { key: 'rarity_multipliers' },
        });
        return config?.value || this.DEFAULT_RARITY_MULTIPLIERS;
    }
};
exports.AuraScoringService = AuraScoringService;
exports.AuraScoringService = AuraScoringService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuraScoringService);
//# sourceMappingURL=aura-scoring.service.js.map