import { PrismaService } from '../database/prisma.service';
export interface AuraWeights {
    rhs: number;
    ras: number;
    ohs: number;
    oas: number;
    age: number;
    ver: number;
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
export declare class AuraScoringService {
    private prisma;
    constructor(prisma: PrismaService);
    private readonly DEFAULT_WEIGHTS;
    private readonly DEFAULT_RUNE_WEIGHTS;
    private readonly DEFAULT_COLLECTION_WEIGHTS;
    private readonly DEFAULT_RARITY_MULTIPLIERS;
    calculateAuraScore(walletId: string, window: string): Promise<AuraCalculationResult>;
    private calculateRHS;
    private calculateRAS;
    private calculateOHS;
    private calculateOAS;
    private calculateAGE;
    private calculateVER;
    private getWindowDate;
    private getWeights;
    private getRuneWeights;
    private getCollectionWeights;
    private getRarityMultipliers;
}
