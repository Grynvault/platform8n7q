import { PrismaService } from '../database/prisma.service';
import { HouseType } from '@prisma/client';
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
    rhs: number;
    ras: number;
    ohs: number;
    oas: number;
    age: number;
    ver: number;
    runeCount: number;
    ordinalCount: number;
    totalActivity: number;
}
export declare class HouseRuleEngine {
    private prisma;
    constructor(prisma: PrismaService);
    assignHouse(walletId: string, address: string): Promise<HouseType>;
    private getWizardMetrics;
    private evaluateRule;
    private evaluateRuneHolding;
    private evaluateCollectionHolding;
    private evaluateMetricCondition;
    private evaluateCompositeCondition;
    private getMetricValue;
    private getPercentileThreshold;
    private hashBasedFallback;
    getDefaultRules(): Promise<HouseRule[]>;
    validateRule(ruleJson: any): {
        valid: boolean;
        errors: string[];
    };
}
