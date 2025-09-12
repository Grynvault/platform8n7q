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
exports.MageService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
let MageService = class MageService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getMageProfile(address) {
        const wallet = await this.prisma.wallet.findUnique({
            where: { address },
            include: {
                mage: {
                    include: {
                        badges: true,
                        socialLinks: {
                            where: { linked: true },
                        },
                    },
                },
                auraSnapshots: {
                    orderBy: { computedAt: 'desc' },
                    take: 5,
                },
                runeBalances: {
                    orderBy: { balance: 'desc' },
                    take: 5,
                },
                ordinalHoldings: {
                    orderBy: { acquiredAt: 'desc' },
                    take: 5,
                },
                auraEvents: {
                    orderBy: { happenedAt: 'desc' },
                    take: 10,
                },
            },
        });
        if (!wallet || !wallet.mage) {
            return null;
        }
        return {
            id: wallet.mage.id,
            handle: wallet.mage.handle,
            pfpUrl: wallet.mage.pfpUrl,
            house: wallet.mage.house,
            power: wallet.mage.power,
            address: wallet.address,
            verified: wallet.verified,
            badges: wallet.mage.badges.map(b => b.badge),
            auraSnapshots: wallet.auraSnapshots,
            topRunes: wallet.runeBalances,
            topOrdinals: wallet.ordinalHoldings,
            recentEvents: wallet.auraEvents,
        };
    }
    async updateMageProfile(walletId, dto) {
        return this.prisma.mage.update({
            where: { walletId },
            data: {
                handle: dto.handle,
                pfpUrl: dto.pfpUrl,
                updatedAt: new Date(),
            },
        });
    }
    async assignHouse(walletId, house) {
        return this.prisma.mage.update({
            where: { walletId },
            data: {
                house,
                lastSortedAt: new Date(),
                updatedAt: new Date(),
            },
        });
    }
    async updatePower(walletId, power) {
        return this.prisma.mage.update({
            where: { walletId },
            data: {
                power: Math.max(0, Math.min(5, power)),
                updatedAt: new Date(),
            },
        });
    }
    async awardBadge(walletId, badge) {
        const mage = await this.prisma.mage.findUnique({
            where: { walletId },
        });
        if (!mage) {
            throw new Error('Mage not found');
        }
        return this.prisma.mageBadge.upsert({
            where: {
                mageId_badge: {
                    mageId: mage.id,
                    badge,
                },
            },
            update: {
                earnedAt: new Date(),
            },
            create: {
                mageId: mage.id,
                badge,
            },
        });
    }
    async removeBadge(walletId, badge) {
        const mage = await this.prisma.mage.findUnique({
            where: { walletId },
        });
        if (!mage) {
            throw new Error('Mage not found');
        }
        try {
            await this.prisma.mageBadge.delete({
                where: {
                    mageId_badge: {
                        mageId: mage.id,
                        badge,
                    },
                },
            });
        }
        catch (error) {
            console.warn(`Badge ${badge} not found for mage ${mage.id}`);
        }
    }
    async getMagesNeedingHouseAssignment(limit = 100) {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        return this.prisma.mage.findMany({
            where: {
                OR: [
                    { house: null },
                    { lastSortedAt: { lt: oneDayAgo } },
                ],
            },
            include: {
                wallet: {
                    include: {
                        auraSnapshots: {
                            where: { window: 'all' },
                            orderBy: { computedAt: 'desc' },
                            take: 1,
                        },
                        runeBalances: true,
                        ordinalHoldings: true,
                    },
                },
            },
            take: limit,
            orderBy: { lastSortedAt: 'asc' },
        });
    }
};
exports.MageService = MageService;
exports.MageService = MageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MageService);
//# sourceMappingURL=mage.service.js.map