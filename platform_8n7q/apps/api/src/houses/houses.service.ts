import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { HouseRuleEngine } from './house-rule-engine.service';
import { HouseType } from '@prisma/client';
import { Cron, CronExpression } from '@nestjs/schedule';

export interface HouseSummary {
  house: HouseType;
  name: string;
  totalAura: number;
  participantCount: number;
  averageAura: number;
  topMages: any[];
  verifiedCount: number;
  powerDistribution: number[];
}

export interface HouseStats {
  window: string;
  houses: HouseSummary[];
  totalParticipants: number;
  lastUpdated: Date;
}

@Injectable()
export class HousesService {
  constructor(
    private prisma: PrismaService,
    private ruleEngine: HouseRuleEngine,
  ) {}

  /**
   * Get house summary stats for all houses
   */
  async getHouseSummary(window = 'all'): Promise<HouseStats> {
    const houses = await Promise.all([
      this.getHouseSummaryForHouse(HouseType.gryvenmoor, window),
      this.getHouseSummaryForHouse(HouseType.humberpuff, window),
      this.getHouseSummaryForHouse(HouseType.slythermere, window),
      this.getHouseSummaryForHouse(HouseType.ravencourt, window),
    ]);

    const totalParticipants = houses.reduce((sum, house) => sum + house.participantCount, 0);

    return {
      window,
      houses,
      totalParticipants,
      lastUpdated: new Date(),
    };
  }

  /**
   * Get summary for a specific house
   */
  private async getHouseSummaryForHouse(house: HouseType, window: string): Promise<HouseSummary> {
    // Get all mages in this house with their aura snapshots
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

    // Calculate stats
    const auraScores = mages
      .map(w => w.wallet.auraSnapshots[0]?.scaledScore || 0)
      .filter(score => score > 0);

    const totalAura = auraScores.reduce((sum, score) => sum + score, 0);
    const averageAura = auraScores.length > 0 ? totalAura / auraScores.length : 0;

    // Get top mages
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

    // Count verified mages
    const verifiedCount = mages.filter(w => w.wallet.verified).length;

    // Power distribution (count of mages at each power level 0-5)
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

  /**
   * Get leaderboard for a specific house
   */
  async getHouseLeaderboard(house: HouseType, window = 'all', limit = 100, offset = 0) {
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

    // Sort by aura score descending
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
        events: 0, // TODO: Add recent events count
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

  /**
   * Assign houses to mages that need assignment
   * Runs daily at UTC 00:00
   */
  // @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT) // Temporarily disabled to prevent startup issues
  async assignHousesToWizards() {
    console.log('🏠 Starting daily house assignments...');

    try {
      const magesNeedingAssignment = await this.getWizardsNeedingAssignment();
      
      console.log(`Found ${magesNeedingAssignment.length} mages needing house assignment`);

      let assignedCount = 0;
      for (const mage of magesNeedingAssignment) {
        try {
          const newHouse = await this.ruleEngine.assignHouse(
            mage.walletId,
            mage.wallet.address,
          );

          await this.prisma.mage.update({
            where: { id: mage.id },
            data: {
              house: newHouse,
              lastSortedAt: new Date(),
            },
          });

          assignedCount++;
        } catch (error) {
          console.error(`Error assigning house to mage ${mage.id}:`, error);
        }
      }

      console.log(`✅ Successfully assigned houses to ${assignedCount} mages`);
    } catch (error) {
      console.error('❌ Error in house assignment job:', error);
    }
  }

  /**
   * Get mages that need house assignment
   */
  private async getWizardsNeedingAssignment() {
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

  /**
   * Get house distribution stats
   */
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
      name: this.getHouseName(d.house!),
      count: d._count.house,
      percentage: total > 0 ? (d._count.house / total) * 100 : 0,
    }));
  }

  /**
   * Preview house assignment for a mage without saving
   */
  async previewHouseAssignment(walletId: string, address: string) {
    const newHouse = await this.ruleEngine.assignHouse(walletId, address);
    
    // Get explanation of why this house was assigned
    const explanation = await this.getAssignmentExplanation(walletId, newHouse);

    return {
      house: newHouse,
      houseName: this.getHouseName(newHouse),
      explanation,
    };
  }

  /**
   * Get explanation of house assignment
   */
  private async getAssignmentExplanation(walletId: string, house: HouseType): Promise<string> {
    // This is a simplified explanation - in practice you'd track which rule matched
    const houseExplanations = {
      [HouseType.gryvenmoor]: 'Assigned to Gryvenmoor for Grynvault expertise and product innovation focus',
      [HouseType.humberpuff]: 'Assigned to Humberpuff for RadFi mastery and yield optimization strategies',
      [HouseType.slythermere]: 'Assigned to Slythermere for social evangelism and community growth leadership',
      [HouseType.ravencourt]: 'Assigned to Ravencourt for ordinal collection expertise and ancient wisdom',
    };

    return houseExplanations[house];
  }

  /**
   * Get human-readable house name
   */
  private getHouseName(house: HouseType): string {
    const names = {
      [HouseType.gryvenmoor]: 'Gryvenmoor',
      [HouseType.humberpuff]: 'Humberpuff', 
      [HouseType.slythermere]: 'Slythermere',
      [HouseType.ravencourt]: 'Ravencourt',
    };

    return names[house];
  }

  /**
   * Get guild assignment for a specific address
   */
  async getAssignmentByAddress(address: string) {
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

  /**
   * Create a contract for a guild
   */
  async createContract(address: string, guildId: HouseType, duration: number = 30) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address },
      include: { mage: true },
    });

    if (!wallet) {
      throw new Error('Wallet not found');
    }

    let mage = wallet.mage;
    if (!mage) {
      // Create mage if it doesn't exist
      mage = await this.prisma.mage.create({
        data: {
          walletId: wallet.id,
          handle: `Wizard_${address.slice(-8)}`,
          house: guildId,
          power: 1,
          lastSortedAt: new Date(),
        },
      });
    } else {
      // Update existing mage's house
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

  /**
   * Initialize default house rules if none exist
   */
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
}