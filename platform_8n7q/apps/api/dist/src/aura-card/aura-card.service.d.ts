import { PrismaService } from '../database/prisma.service';
export declare class AuraCardService {
    private prisma;
    constructor(prisma: PrismaService);
    generateAuraCard(walletId: string, theme?: string): Promise<{
        url: string;
        theme: string;
    }>;
}
