import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { HouseType, BadgeType } from '@prisma/client';

export interface UpdateMageDto {
  handle?: string;
  pfpUrl?: string;
}

export interface MageProfile {
  id: string;
  handle?: string;
  pfpUrl?: string;
  house?: HouseType;
  power: number;
  address: string;
  verified: boolean;
  badges: BadgeType[];
  auraSnapshots: any[];
  topRunes: any[];
  topOrdinals: any[];
  recentEvents: any[];
}

@Injectable()
export class MageService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get mage profile by address
   */
  async getMageProfile(address: string): Promise<MageProfile | null> {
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

  /**
   * Update mage profile
   */
  async updateMageProfile(walletId: string, dto: UpdateMageDto) {
    return this.prisma.mage.update({
      where: { walletId },
      data: {
        handle: dto.handle,
        pfpUrl: dto.pfpUrl,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Assign house to mage
   */
  async assignHouse(walletId: string, house: HouseType) {
    return this.prisma.mage.update({
      where: { walletId },
      data: {
        house,
        lastSortedAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Update mage power level
   */
  async updatePower(walletId: string, power: number) {
    return this.prisma.mage.update({
      where: { walletId },
      data: {
        power: Math.max(0, Math.min(5, power)), // Clamp 0-5
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Award badge to mage
   */
  async awardBadge(walletId: string, badge: BadgeType) {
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

  /**
   * Remove badge from mage
   */
  async removeBadge(walletId: string, badge: BadgeType) {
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
    } catch (error) {
      // Ignore if badge doesn't exist
      console.warn(`Badge ${badge} not found for mage ${mage.id}`);
    }
  }

  /**
   * Get mages needing house assignment
   */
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
}