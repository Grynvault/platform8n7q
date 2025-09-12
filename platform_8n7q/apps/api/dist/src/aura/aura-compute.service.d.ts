import { PrismaService } from '../database/prisma.service';
import { AuraScoringService } from './aura-scoring.service';
export declare class AuraComputeService {
    private prisma;
    private auraScoringService;
    constructor(prisma: PrismaService, auraScoringService: AuraScoringService);
    computeAllAuraScores(): Promise<{
        computed: number;
    }>;
    computeAuraForWallet(walletId: string, window?: string): Promise<import("./aura-scoring.service").AuraCalculationResult>;
}
