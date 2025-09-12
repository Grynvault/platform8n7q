import { PrismaService } from '../database/prisma.service';
export declare class DataService {
    private prisma;
    constructor(prisma: PrismaService);
    indexWalletData(address: string): Promise<{
        success: boolean;
        address: string;
    }>;
    getRuneBalances(address: string): Promise<any[]>;
    getOrdinalHoldings(address: string): Promise<any[]>;
}
