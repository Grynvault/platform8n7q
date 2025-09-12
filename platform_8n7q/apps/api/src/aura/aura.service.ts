import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AuraScoringService } from './aura-scoring.service';

@Injectable()
export class AuraService {
  constructor(
    private prisma: PrismaService,
    private auraScoringService: AuraScoringService
  ) {}

  async getAuraScore(walletId: string, window: string = '7d') {
    const snapshot = await this.prisma.auraSnapshot.findUnique({
      where: {
        walletId_window: { walletId, window }
      }
    });

    return snapshot || { rawScore: 0, scaledScore: 0, rank: null };
  }

  async getAuraScoreByAddress(address: string, window: string = 'all') {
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
        // Create wallet if it doesn't exist
        const newWallet = await this.prisma.wallet.create({
          data: {
            address,
            verified: true, // Auto-verify for now
          },
        });

        // Create mage
        const newMage = await this.prisma.mage.create({
          data: {
            walletId: newWallet.id,
            handle: `mage_${address.slice(-8)}`,
            power: 1,
          },
        });

        // Create initial aura snapshot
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
    } catch (error) {
      console.error('Error fetching aura score by address:', error);
      throw error;
    }
  }

  async getAuraHistoryByAddress(address: string, window: string = 'all') {
    try {
      const wallet = await this.prisma.wallet.findUnique({
        where: { address },
        include: {
          mage: true,
          auraSnapshots: {
            where: { window },
            orderBy: { computedAt: 'desc' },
            take: 30, // Last 30 snapshots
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
    } catch (error) {
      console.error('Error fetching aura history by address:', error);
      throw error;
    }
  }

  async computeAuraScore(walletId: string, window: string = '7d') {
    return this.auraScoringService.calculateAuraScore(walletId, window);
  }

  private getGuildName(house: any): string {
    const names = {
      gryvenmoor: 'Gryvenmoor',
      humberpuff: 'Humberpuff', 
      slythermere: 'Slythermere',
      ravencourt: 'Ravencourt',
    };

    return names[house] || house;
  }
}