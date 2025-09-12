import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { EventType } from '@prisma/client';

export interface AuraWeights {
  rhs: number; // Runes Holdings Score
  ras: number; // Runes Activity Score
  ohs: number; // Ordinal Holdings Score
  oas: number; // Ordinal Activity Score
  age: number; // Tenure Score
  ver: number; // Verification Score
}

export interface RuneWeights {
  [runeId: string]: number;
}

export interface CollectionWeights {
  [collectionId: string]: number;
}

export interface RarityMultipliers {
  common: number;
  uncommon: number;
  rare: number;
  epic: number;
  mythic: number;
}

export interface ComponentScores {
  rhs: number;
  ras: number;
  ohs: number;
  oas: number;
  age: number;
  ver: number;
}

export interface AuraCalculationResult {
  rawScore: number;
  scaledScore: number;
  components: ComponentScores;
}

@Injectable()
export class AuraScoringService {
  constructor(private prisma: PrismaService) {}

  // Default configuration values
  private readonly DEFAULT_WEIGHTS: AuraWeights = {
    rhs: 0.35,
    ras: 0.15,
    ohs: 0.35,
    oas: 0.10,
    age: 0.03,
    ver: 0.02,
  };

  private readonly DEFAULT_RUNE_WEIGHTS: RuneWeights = {
    'GRYN': 2.0,
    // Add other runes as needed
  };

  private readonly DEFAULT_COLLECTION_WEIGHTS: CollectionWeights = {
    'wzrds': 2.0,
    'twelvefold': 1.6,
    // Add other collections as needed
  };

  private readonly DEFAULT_RARITY_MULTIPLIERS: RarityMultipliers = {
    common: 1.0,
    uncommon: 1.2,
    rare: 1.5,
    epic: 2.0,
    mythic: 3.0,
  };

  /**
   * Calculate Aura score for a wallet within a time window
   */
  async calculateAuraScore(
    walletId: string,
    window: string,
  ): Promise<AuraCalculationResult> {
    const weights = await this.getWeights();
    
    // Calculate each component score
    const components: ComponentScores = {
      rhs: await this.calculateRHS(walletId, window),
      ras: await this.calculateRAS(walletId, window),
      ohs: await this.calculateOHS(walletId, window),
      oas: await this.calculateOAS(walletId, window),
      age: await this.calculateAGE(walletId),
      ver: await this.calculateVER(walletId),
    };

    // Calculate final weighted score
    const rawScore = 
      weights.rhs * components.rhs +
      weights.ras * components.ras +
      weights.ohs * components.ohs +
      weights.oas * components.oas +
      weights.age * components.age +
      weights.ver * components.ver;

    // Scale to 0-10000 range (will be normalized against other users)
    const scaledScore = Math.max(0, Math.min(10000, Math.round(rawScore * 1000)));

    return {
      rawScore,
      scaledScore,
      components,
    };
  }

  /**
   * Calculate Runes Holdings Score (RHS)
   * RHS = Σ(weight_rune_i * log(1 + balance_i))
   */
  private async calculateRHS(walletId: string, window: string): Promise<number> {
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

  /**
   * Calculate Runes Activity Score (RAS)
   * RAS = 5*mints + 2*unique_counterparties + 0.002*net_sats_inflow
   */
  private async calculateRAS(walletId: string, window: string): Promise<number> {
    const windowDate = this.getWindowDate(window);
    
    const events = await this.prisma.auraEvent.findMany({
      where: {
        walletId,
        type: { in: [EventType.mint, EventType.transfer_in, EventType.transfer_out] },
        happenedAt: { gte: windowDate },
      },
    });

    let mints = 0;
    let netInflow = 0;
    const counterparties = new Set<string>();

    for (const event of events) {
      if (event.type === EventType.mint) {
        mints++;
      }
      
      if (event.counterparty) {
        counterparties.add(event.counterparty);
      }

      const amount = parseFloat(event.amount?.toString() || '0');
      if (event.type === EventType.transfer_in) {
        netInflow += amount;
      } else if (event.type === EventType.transfer_out) {
        netInflow -= amount;
      }
    }

    return 5 * mints + 2 * counterparties.size + 0.002 * Math.max(0, netInflow);
  }

  /**
   * Calculate Ordinal Holdings Score (OHS)
   * OHS = Σ(collection_weight_i * count_i * rarity_multiplier_i)
   */
  private async calculateOHS(walletId: string, window: string): Promise<number> {
    const holdings = await this.prisma.ordinalHolding.findMany({
      where: { walletId },
    });

    const collectionWeights = await this.getCollectionWeights();
    const rarityMultipliers = await this.getRarityMultipliers();
    let score = 0;

    // Group by collection
    const collectionCounts = new Map<string, { count: number; rarities: string[] }>();
    
    for (const holding of holdings) {
      const collectionId = holding.collectionId || 'uncategorized';
      const rarity = holding.satRarity || 'common';
      
      if (!collectionCounts.has(collectionId)) {
        collectionCounts.set(collectionId, { count: 0, rarities: [] });
      }
      
      const collection = collectionCounts.get(collectionId)!;
      collection.count++;
      collection.rarities.push(rarity);
    }

    // Calculate score for each collection
    for (const [collectionId, data] of collectionCounts) {
      const weight = collectionWeights[collectionId] || 1.0;
      
      // Average rarity multiplier for this collection
      const avgRarityMultiplier = data.rarities.reduce((sum, rarity) => {
        return sum + (rarityMultipliers[rarity as keyof RarityMultipliers] || 1.0);
      }, 0) / data.rarities.length;

      score += weight * data.count * avgRarityMultiplier;
    }

    return score;
  }

  /**
   * Calculate Ordinal Activity Score (OAS)
   * OAS = buys/sells/transfers + unique_counterparties + days_active
   */
  private async calculateOAS(walletId: string, window: string): Promise<number> {
    const windowDate = this.getWindowDate(window);
    
    const events = await this.prisma.auraEvent.findMany({
      where: {
        walletId,
        type: { in: [EventType.buy, EventType.sell, EventType.transfer_in, EventType.transfer_out] },
        happenedAt: { gte: windowDate },
      },
      orderBy: { happenedAt: 'asc' },
    });

    const counterparties = new Set<string>();
    const activeDays = new Set<string>();

    for (const event of events) {
      if (event.counterparty) {
        counterparties.add(event.counterparty);
      }
      
      const dayKey = event.happenedAt.toISOString().split('T')[0];
      activeDays.add(dayKey);
    }

    return events.length + counterparties.size * 2 + activeDays.size * 3;
  }

  /**
   * Calculate Tenure Score (AGE)
   * AGE = sigmoid(earliest_inscription_days) * 100
   */
  private async calculateAGE(walletId: string): Promise<number> {
    // Find earliest activity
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
      .sort((a, b) => a!.getTime() - b!.getTime())[0];

    if (!earliestDate) {
      return 0;
    }

    const daysSince = (Date.now() - earliestDate.getTime()) / (1000 * 60 * 60 * 24);
    
    // Sigmoid function: f(x) = 100 / (1 + e^(-x/365))
    // This gives higher scores for older accounts, capped at 100
    return 100 / (1 + Math.exp(-daysSince / 365));
  }

  /**
   * Calculate Verification Score (VER)
   * VER = wallet_verified_bonus + social_links_bonus
   */
  private async calculateVER(walletId: string): Promise<number> {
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
    
    // Base verification bonus
    if (wallet.verified) {
      score += 50;
    }

    // Social links bonus (10 points per linked platform)
    score += wallet.socialLinks.length * 10;

    return Math.min(100, score); // Cap at 100
  }

  /**
   * Get time window date for filtering events
   */
  private getWindowDate(window: string): Date {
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
        return new Date(0); // Beginning of time
    }
  }

  /**
   * Get current aura weights from config or defaults
   */
  private async getWeights(): Promise<AuraWeights> {
    const config = await this.prisma.config.findUnique({
      where: { key: 'aura_weights' },
    });

    return (config?.value as unknown as AuraWeights) || this.DEFAULT_WEIGHTS;
  }

  /**
   * Get rune weights from config or defaults
   */
  private async getRuneWeights(): Promise<RuneWeights> {
    const config = await this.prisma.config.findUnique({
      where: { key: 'rune_weights' },
    });

    return config?.value as RuneWeights || this.DEFAULT_RUNE_WEIGHTS;
  }

  /**
   * Get collection weights from config or defaults
   */
  private async getCollectionWeights(): Promise<CollectionWeights> {
    const config = await this.prisma.config.findUnique({
      where: { key: 'collection_weights' },
    });

    return config?.value as CollectionWeights || this.DEFAULT_COLLECTION_WEIGHTS;
  }

  /**
   * Get rarity multipliers from config or defaults
   */
  private async getRarityMultipliers(): Promise<RarityMultipliers> {
    const config = await this.prisma.config.findUnique({
      where: { key: 'rarity_multipliers' },
    });

    return (config?.value as unknown as RarityMultipliers) || this.DEFAULT_RARITY_MULTIPLIERS;
  }
}