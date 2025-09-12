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
exports.AuraService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const aura_scoring_service_1 = require("./aura-scoring.service");
let AuraService = class AuraService {
    constructor(prisma, auraScoringService) {
        this.prisma = prisma;
        this.auraScoringService = auraScoringService;
    }
    async getAuraScore(walletId, window = '7d') {
        const snapshot = await this.prisma.auraSnapshot.findUnique({
            where: {
                walletId_window: { walletId, window }
            }
        });
        return snapshot || { rawScore: 0, scaledScore: 0, rank: null };
    }
    async getAuraScoreByAddress(address, window = 'all') {
        try {
            const wallet = await this.prisma.wallet.findUnique({
                where: { address },
                include: {
                    mage: true,
                    auraSnapshots: {
                        where: { window },
                        orderBy: { computedAt: 'desc' },
                        take: 1,
                    },
                },
            });
            if (!wallet) {
                const newWallet = await this.prisma.wallet.create({
                    data: {
                        address,
                        verified: true,
                    },
                });
                const newMage = await this.prisma.mage.create({
                    data: {
                        walletId: newWallet.id,
                        handle: `mage_${address.slice(-8)}`,
                        power: 1,
                    },
                });
                const initialAura = await this.prisma.auraSnapshot.create({
                    data: {
                        walletId: newWallet.id,
                        window,
                        rawScore: 1000,
                        scaledScore: 1000,
                        rank: null,
                        computedAt: new Date(),
                    },
                });
                return {
                    address,
                    rawScore: initialAura.rawScore,
                    scaledScore: initialAura.scaledScore,
                    rank: initialAura.rank,
                    guild: null,
                    guildName: null,
                    verified: true,
                    mageId: newMage.id,
                    isNew: true,
                };
            }
            const mage = wallet.mage;
            const auraSnapshot = wallet.auraSnapshots[0];
            const score = auraSnapshot?.scaledScore || 0;
            return {
                address,
                rawScore: auraSnapshot?.rawScore || 0,
                scaledScore: score,
                rank: auraSnapshot?.rank,
                guild: mage?.house || null,
                guildName: mage?.house ? this.getGuildName(mage.house) : null,
                verified: wallet.verified,
                mageId: mage?.id,
                isNew: false,
            };
        }
        catch (error) {
            console.error('Error fetching aura score by address:', error);
            throw error;
        }
    }
    async getAuraHistoryByAddress(address, window = 'all') {
        try {
            const wallet = await this.prisma.wallet.findUnique({
                where: { address },
                include: {
                    mage: true,
                    auraSnapshots: {
                        where: { window },
                        orderBy: { computedAt: 'desc' },
                        take: 30,
                    },
                },
            });
            if (!wallet) {
                return {
                    address,
                    history: [],
                    total: 0,
                };
            }
            const history = wallet.auraSnapshots.map(snapshot => ({
                date: snapshot.computedAt,
                rawScore: snapshot.rawScore,
                scaledScore: snapshot.scaledScore,
                rank: snapshot.rank,
            }));
            return {
                address,
                history,
                total: history.length,
                currentScore: history[0]?.scaledScore || 0,
                guild: wallet.mage?.house,
            };
        }
        catch (error) {
            console.error('Error fetching aura history by address:', error);
            throw error;
        }
    }
    async computeAuraScore(walletId, window = '7d') {
        return this.auraScoringService.calculateAuraScore(walletId, window);
    }
    getGuildName(house) {
        const names = {
            gryvenmoor: 'Gryvenmoor',
            humberpuff: 'Humberpuff',
            slythermere: 'Slythermere',
            ravencourt: 'Ravencourt',
        };
        return names[house] || house;
    }
};
exports.AuraService = AuraService;
exports.AuraService = AuraService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        aura_scoring_service_1.AuraScoringService])
], AuraService);
//# sourceMappingURL=aura.service.js.map