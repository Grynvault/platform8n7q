import { PrismaService } from '../database/prisma.service';
import { AuraScoringService } from './aura-scoring.service';
export declare class AuraService {
    private prisma;
    private auraScoringService;
    constructor(prisma: PrismaService, auraScoringService: AuraScoringService);
    getAuraScore(walletId: string, window?: string): Promise<{
        walletId: string;
        window: string;
        rawScore: import("@prisma/client/runtime/library").Decimal;
        scaledScore: number;
        rank: number | null;
        percentile: import("@prisma/client/runtime/library").Decimal | null;
        computedAt: Date;
        rhs: import("@prisma/client/runtime/library").Decimal;
        ras: import("@prisma/client/runtime/library").Decimal;
        ohs: import("@prisma/client/runtime/library").Decimal;
        oas: import("@prisma/client/runtime/library").Decimal;
        age: import("@prisma/client/runtime/library").Decimal;
        ver: import("@prisma/client/runtime/library").Decimal;
    } | {
        rawScore: number;
        scaledScore: number;
        rank: any;
    }>;
    getAuraScoreByAddress(address: string, window?: string): Promise<{
        address: string;
        rawScore: number | import("@prisma/client/runtime/library").Decimal;
        scaledScore: number;
        rank: number;
        guild: import(".prisma/client").$Enums.HouseType;
        guildName: string;
        verified: boolean;
        mageId: string;
        isNew: boolean;
    }>;
    getAuraHistoryByAddress(address: string, window?: string): Promise<{
        address: string;
        history: any[];
        total: number;
        currentScore?: undefined;
        guild?: undefined;
    } | {
        address: string;
        history: {
            date: Date;
            rawScore: import("@prisma/client/runtime/library").Decimal;
            scaledScore: number;
            rank: number;
        }[];
        total: number;
        currentScore: number;
        guild: import(".prisma/client").$Enums.HouseType;
    }>;
    computeAuraScore(walletId: string, window?: string): Promise<import("./aura-scoring.service").AuraCalculationResult>;
    private getGuildName;
}
