import { PrismaService } from '../database/prisma.service';
import { HouseRuleEngine } from './house-rule-engine.service';
import { HouseType } from '@prisma/client';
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
export declare class HousesService {
    private prisma;
    private ruleEngine;
    constructor(prisma: PrismaService, ruleEngine: HouseRuleEngine);
    getHouseSummary(window?: string): Promise<HouseStats>;
    private getHouseSummaryForHouse;
    getHouseLeaderboard(house: HouseType, window?: string, limit?: number, offset?: number): Promise<{
        house: import(".prisma/client").$Enums.HouseType;
        window: string;
        mages: {
            rank: number;
            mage: {
                id: string;
                handle: string;
                pfpUrl: string;
                house: import(".prisma/client").$Enums.HouseType;
                power: number;
                address: string;
                verified: boolean;
            };
            aura: number;
            badges: import(".prisma/client").$Enums.BadgeType[];
            socialLinks: number;
            events: number;
        }[];
        total: number;
        offset: number;
        limit: number;
    }>;
    assignHousesToWizards(): Promise<void>;
    private getWizardsNeedingAssignment;
    getHouseDistribution(): Promise<{
        house: import(".prisma/client").$Enums.HouseType;
        name: string;
        count: number;
        percentage: number;
    }[]>;
    previewHouseAssignment(walletId: string, address: string): Promise<{
        house: import(".prisma/client").$Enums.HouseType;
        houseName: string;
        explanation: string;
    }>;
    private getAssignmentExplanation;
    private getHouseName;
    getAssignmentByAddress(address: string): Promise<{
        address: string;
        guild: any;
        guildName: any;
        aura: number;
        assigned: boolean;
        mageId?: undefined;
        verified?: undefined;
    } | {
        address: string;
        guild: import(".prisma/client").$Enums.HouseType;
        guildName: string;
        aura: number;
        assigned: boolean;
        mageId: string;
        verified: boolean;
    }>;
    createContract(address: string, guildId: HouseType, duration?: number): Promise<{
        address: string;
        guildId: import(".prisma/client").$Enums.HouseType;
        guildName: string;
        duration: number;
        expiresAt: Date;
        createdAt: Date;
        mageId: string;
    }>;
    initializeDefaultRules(): Promise<void>;
}
