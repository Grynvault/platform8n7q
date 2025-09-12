import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

export interface WalletInfo {
  id: string;
  address: string;
  verified: boolean;
  runesCount: number;
  ordinalsCount: number;
  lastActivity?: Date;
}

@Injectable()
export class WalletService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get wallet information with summary stats
   */
  async getWalletInfo(address: string): Promise<WalletInfo | null> {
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

  /**
   * Get wallet's rune balances
   */
  async getRuneBalances(walletId: string) {
    return this.prisma.runeBalance.findMany({
      where: { walletId },
      orderBy: { balance: 'desc' },
    });
  }

  /**
   * Get wallet's ordinal holdings
   */
  async getOrdinalHoldings(walletId: string) {
    return this.prisma.ordinalHolding.findMany({
      where: { walletId },
      orderBy: { acquiredAt: 'desc' },
    });
  }

  /**
   * Update rune balance for a wallet
   */
  async updateRuneBalance(
    walletId: string,
    runeId: string,
    runeName: string,
    balance: string,
  ) {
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

  /**
   * Add ordinal holding for a wallet
   */
  async addOrdinalHolding(
    walletId: string,
    inscriptionId: string,
    collectionId?: string,
    collectionName?: string,
    satRarity?: string,
    acquiredAt?: Date,
  ) {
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

  /**
   * Remove ordinal holding from a wallet
   */
  async removeOrdinalHolding(walletId: string, inscriptionId: string) {
    try {
      await this.prisma.ordinalHolding.delete({
        where: {
          walletId_inscriptionId: { walletId, inscriptionId },
        },
      });
    } catch (error) {
      // Ignore if not found
      console.warn(`Ordinal holding not found: ${walletId}:${inscriptionId}`);
    }
  }

  /**
   * Get wallets with recent activity for indexing
   */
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
}