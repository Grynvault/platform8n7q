import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { HouseType } from '@prisma/client';
import * as crypto from 'crypto';

export interface HouseRule {
  id?: string;
  priority: number;
  ruleJson: any;
  house: HouseType;
  enabled: boolean;
}

export interface WizardMetrics {
  walletId: string;
  address: string;
  rhs: number; // Runes Holdings Score
  ras: number; // Runes Activity Score  
  ohs: number; // Ordinal Holdings Score
  oas: number; // Ordinal Activity Score
  age: number; // Tenure Score
  ver: number; // Verification Score
  runeCount: number;
  ordinalCount: number;
  totalActivity: number;
}

@Injectable()
export class HouseRuleEngine {
  constructor(private prisma: PrismaService) {}

  /**
   * Assign house to a mage based on rules and metrics
   */
  async assignHouse(walletId: string, address: string): Promise<HouseType> {
    // Get mage metrics
    const metrics = await this.getWizardMetrics(walletId, address);
    
    // Get active rules ordered by priority
    const rules = await this.prisma.houseRule.findMany({
      where: { enabled: true },
      orderBy: { priority: 'asc' },
    });

    // Apply rules in order (first match wins)
    for (const rule of rules) {
      const match = await this.evaluateRule(rule, metrics);
      if (match) {
        return rule.house;
      }
    }

    // Fallback: deterministic hash-based assignment
    return this.hashBasedFallback(address);
  }

  /**
   * Get comprehensive metrics for a mage
   */
  private async getWizardMetrics(walletId: string, address: string): Promise<WizardMetrics> {
    const [
      wallet,
      auraSnapshot,
      runeBalances,
      ordinalHoldings,
      recentEvents
    ] = await Promise.all([
      this.prisma.wallet.findUnique({
        where: { id: walletId },
        include: { mage: true },
      }),
      this.prisma.auraSnapshot.findUnique({
        where: {
          walletId_window: { walletId, window: 'all' },
        },
      }),
      this.prisma.runeBalance.findMany({
        where: { walletId },
      }),
      this.prisma.ordinalHolding.findMany({
        where: { walletId },
      }),
      this.prisma.auraEvent.findMany({
        where: {
          walletId,
          happenedAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
          },
        },
      }),
    ]);

    return {
      walletId,
      address,
      rhs: auraSnapshot?.rhs ? parseFloat(auraSnapshot.rhs.toString()) : 0,
      ras: auraSnapshot?.ras ? parseFloat(auraSnapshot.ras.toString()) : 0,
      ohs: auraSnapshot?.ohs ? parseFloat(auraSnapshot.ohs.toString()) : 0,
      oas: auraSnapshot?.oas ? parseFloat(auraSnapshot.oas.toString()) : 0,
      age: auraSnapshot?.age ? parseFloat(auraSnapshot.age.toString()) : 0,
      ver: auraSnapshot?.ver ? parseFloat(auraSnapshot.ver.toString()) : 0,
      runeCount: runeBalances.length,
      ordinalCount: ordinalHoldings.length,
      totalActivity: recentEvents.length,
    };
  }

  /**
   * Evaluate a single rule against mage metrics
   */
  private async evaluateRule(rule: HouseRule, metrics: WizardMetrics): Promise<boolean> {
    try {
      const condition = rule.ruleJson;

      // Handle different rule types
      if (condition.hold_rune) {
        return await this.evaluateRuneHolding(condition.hold_rune, metrics.walletId);
      }

      if (condition.hold_collection) {
        return await this.evaluateCollectionHolding(condition.hold_collection, metrics.walletId);
      }

      if (condition.metric) {
        return this.evaluateMetricCondition(condition.metric, metrics);
      }

      if (condition.composite) {
        return this.evaluateCompositeCondition(condition.composite, metrics);
      }

      if (condition.fallback) {
        return false; // Fallback rules are handled separately
      }

      return false;
    } catch (error) {
      console.error(`Error evaluating rule ${rule.id}:`, error);
      return false;
    }
  }

  /**
   * Check if wallet holds specific rune
   */
  private async evaluateRuneHolding(condition: any, walletId: string): Promise<boolean> {
    const balance = await this.prisma.runeBalance.findUnique({
      where: {
        walletId_runeId: {
          walletId,
          runeId: condition.id,
        },
      },
    });

    if (!balance) return false;

    const balanceNum = parseFloat(balance.balance.toString());
    const minRequired = condition.min || 1;

    return balanceNum >= minRequired;
  }

  /**
   * Check if wallet holds from specific collection
   */
  private async evaluateCollectionHolding(condition: any, walletId: string): Promise<boolean> {
    const count = await this.prisma.ordinalHolding.count({
      where: {
        walletId,
        collectionId: condition.id,
      },
    });

    const minRequired = condition.min || 1;
    return count >= minRequired;
  }

  /**
   * Evaluate metric-based condition (percentile or absolute)
   */
  private evaluateMetricCondition(condition: any, metrics: WizardMetrics): boolean {
    const metricValue = this.getMetricValue(condition.name, metrics);
    
    if (condition.percentile) {
      // TODO: Calculate actual percentiles from all mages
      // For now, use simple thresholds as approximation
      const threshold = this.getPercentileThreshold(condition.name, condition.gte || condition.lte);
      
      if (condition.gte) {
        return metricValue >= threshold;
      }
      if (condition.lte) {
        return metricValue <= threshold;
      }
    }

    // Absolute value comparison
    if (condition.gte && metricValue < condition.gte) return false;
    if (condition.lte && metricValue > condition.lte) return false;
    if (condition.gt && metricValue <= condition.gt) return false;
    if (condition.lt && metricValue >= condition.lt) return false;
    if (condition.eq && metricValue !== condition.eq) return false;

    return true;
  }

  /**
   * Evaluate composite condition (multiple metrics)
   */
  private evaluateCompositeCondition(condition: any, metrics: WizardMetrics): boolean {
    for (const [metricName, metricCondition] of Object.entries(condition)) {
      const metricValue = this.getMetricValue(metricName, metrics);
      
      // Parse condition string like ">=80p" or "<50p" 
      const conditionStr = metricCondition as string;
      const match = conditionStr.match(/^([><=!]+)(\d+)([p%]?)$/);
      
      if (!match) continue;
      
      const [, operator, valueStr, unit] = match;
      const value = parseInt(valueStr);
      const isPercentile = unit === 'p' || unit === '%';
      
      const threshold = isPercentile 
        ? this.getPercentileThreshold(metricName, value)
        : value;

      let satisfied = false;
      switch (operator) {
        case '>=':
          satisfied = metricValue >= threshold;
          break;
        case '>':
          satisfied = metricValue > threshold;
          break;
        case '<=':
          satisfied = metricValue <= threshold;
          break;
        case '<':
          satisfied = metricValue < threshold;
          break;
        case '=':
        case '==':
          satisfied = Math.abs(metricValue - threshold) < 0.001;
          break;
      }

      if (!satisfied) return false;
    }

    return true;
  }

  /**
   * Get metric value by name from mage metrics
   */
  private getMetricValue(metricName: string, metrics: WizardMetrics): number {
    switch (metricName.toUpperCase()) {
      case 'RHS': return metrics.rhs;
      case 'RAS': return metrics.ras;
      case 'OHS': return metrics.ohs;
      case 'OAS': return metrics.oas;
      case 'AGE': return metrics.age;
      case 'VER': return metrics.ver;
      case 'RUNE_COUNT': return metrics.runeCount;
      case 'ORDINAL_COUNT': return metrics.ordinalCount;
      case 'TOTAL_ACTIVITY': return metrics.totalActivity;
      default: return 0;
    }
  }

  /**
   * Get approximate threshold for percentile (simplified)
   * In production, this would query actual percentiles from database
   */
  private getPercentileThreshold(metricName: string, percentile: number): number {
    // Simplified thresholds - in production, calculate from actual data
    const thresholds: Record<string, Record<number, number>> = {
      RHS: { 50: 100, 75: 500, 90: 1000, 95: 2000 },
      RAS: { 50: 50, 75: 200, 90: 500, 95: 1000 },
      OHS: { 50: 25, 75: 100, 90: 300, 95: 500 },
      OAS: { 50: 10, 75: 50, 90: 100, 95: 200 },
      AGE: { 50: 30, 75: 60, 90: 80, 95: 90 },
      VER: { 50: 50, 75: 60, 90: 70, 95: 80 },
    };

    const metricThresholds = thresholds[metricName.toUpperCase()] || {};
    
    // Find closest percentile
    const availablePercentiles = Object.keys(metricThresholds).map(Number).sort();
    const closest = availablePercentiles.reduce((prev, curr) => 
      Math.abs(curr - percentile) < Math.abs(prev - percentile) ? curr : prev
    );

    return metricThresholds[closest] || 0;
  }

  /**
   * Deterministic hash-based fallback house assignment
   */
  private hashBasedFallback(address: string): HouseType {
    const hash = crypto.createHash('sha256').update(address).digest('hex');
    const hashInt = parseInt(hash.slice(0, 8), 16);
    const houseIndex = hashInt % 4;

    const houses: HouseType[] = ['gryvenmoor', 'humberpuff', 'slythermere', 'ravencourt'];
    return houses[houseIndex];
  }

  /**
   * Get default house rules for initial setup
   */
  async getDefaultRules(): Promise<HouseRule[]> {
    return [
      {
        priority: 1,
        ruleJson: { hold_rune: { id: 'GRYN', min: 1 } },
        house: HouseType.gryvenmoor,
        enabled: true,
      },
      {
        priority: 2,
        ruleJson: { hold_collection: { id: 'wzrds', min: 1 } },
        house: HouseType.ravencourt,
        enabled: true,
      },
      {
        priority: 3,
        ruleJson: { metric: { name: 'RHS', gte: 95, percentile: true } },
        house: HouseType.slythermere,
        enabled: true,
      },
      {
        priority: 4,
        ruleJson: {
          composite: {
            OHS: '>=80p',
            AGE: '>=50p',
            RAS: '<50p',
          },
        },
        house: HouseType.ravencourt,
        enabled: true,
      },
      {
        priority: 5,
        ruleJson: {
          composite: {
            RAS: '>=75p',
            OAS: '>=75p',
            TOTAL_ACTIVITY: '>=50p',
          },
        },
        house: HouseType.humberpuff,
        enabled: true,
      },
      {
        priority: 6,
        ruleJson: {
          composite: {
            RHS: '>=80p',
            TOTAL_ACTIVITY: '<25p',
          },
        },
        house: HouseType.slythermere,
        enabled: true,
      },
      // Fallback is handled by hash function, not a rule
    ];
  }

  /**
   * Validate rule JSON structure
   */
  validateRule(ruleJson: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!ruleJson || typeof ruleJson !== 'object') {
      errors.push('Rule JSON must be an object');
      return { valid: false, errors };
    }

    const validKeys = ['hold_rune', 'hold_collection', 'metric', 'composite', 'fallback'];
    const ruleKeys = Object.keys(ruleJson);
    
    if (ruleKeys.length === 0) {
      errors.push('Rule must have at least one condition');
    }

    if (ruleKeys.some(key => !validKeys.includes(key))) {
      errors.push(`Invalid rule keys. Valid keys: ${validKeys.join(', ')}`);
    }

    // Validate specific rule types
    if (ruleJson.hold_rune) {
      if (!ruleJson.hold_rune.id) {
        errors.push('hold_rune rule must have id');
      }
    }

    if (ruleJson.hold_collection) {
      if (!ruleJson.hold_collection.id) {
        errors.push('hold_collection rule must have id');
      }
    }

    if (ruleJson.metric) {
      if (!ruleJson.metric.name) {
        errors.push('metric rule must have name');
      }
    }

    return { valid: errors.length === 0, errors };
  }
}