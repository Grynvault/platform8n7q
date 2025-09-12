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
exports.WalletService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
let WalletService = class WalletService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getWalletInfo(address) {
        const wallet = await this.prisma.wallet.findUnique({
            where: { address },
            include: {
                runeBalances: true,
                ordinalHoldings: true,
                auraEvents: {
                    orderBy: { happenedAt: 'desc' },
                    take: 1,
                },
            },
        });
        if (!wallet) {
            return null;
        }
        return {
            id: wallet.id,
            address: wallet.address,
            verified: wallet.verified,
            runesCount: wallet.runeBalances.length,
            ordinalsCount: wallet.ordinalHoldings.length,
            lastActivity: wallet.auraEvents[0]?.happenedAt,
        };
    }
    async getRuneBalances(walletId) {
        return this.prisma.runeBalance.findMany({
            where: { walletId },
            orderBy: { balance: 'desc' },
        });
    }
    async getOrdinalHoldings(walletId) {
        return this.prisma.ordinalHolding.findMany({
            where: { walletId },
            orderBy: { acquiredAt: 'desc' },
        });
    }
    async updateRuneBalance(walletId, runeId, runeName, balance) {
        return this.prisma.runeBalance.upsert({
            where: {
                walletId_runeId: { walletId, runeId },
            },
            update: {
                balance,
                updatedAt: new Date(),
            },
            create: {
                walletId,
                runeId,
                runeName,
                balance,
            },
        });
    }
    async addOrdinalHolding(walletId, inscriptionId, collectionId, collectionName, satRarity, acquiredAt) {
        return this.prisma.ordinalHolding.upsert({
            where: {
                walletId_inscriptionId: { walletId, inscriptionId },
            },
            update: {
                collectionId,
                collectionName,
                satRarity,
                acquiredAt,
            },
            create: {
                walletId,
                inscriptionId,
                collectionId,
                collectionName,
                satRarity,
                acquiredAt,
            },
        });
    }
    async removeOrdinalHolding(walletId, inscriptionId) {
        try {
            await this.prisma.ordinalHolding.delete({
                where: {
                    walletId_inscriptionId: { walletId, inscriptionId },
                },
            });
        }
        catch (error) {
            console.warn(`Ordinal holding not found: ${walletId}:${inscriptionId}`);
        }
    }
    async getWalletsForIndexing(limit = 100) {
        return this.prisma.wallet.findMany({
            where: {
                verified: true,
            },
            orderBy: {
                updatedAt: 'desc',
            },
            take: limit,
            select: {
                id: true,
                address: true,
                updatedAt: true,
            },
        });
    }
};
exports.WalletService = WalletService;
exports.WalletService = WalletService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WalletService);
//# sourceMappingURL=wallet.service.js.map