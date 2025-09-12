import { PrismaService } from '../database/prisma.service';
export interface WalletInfo {
    id: string;
    address: string;
    verified: boolean;
    runesCount: number;
    ordinalsCount: number;
    lastActivity?: Date;
}
export declare class WalletService {
    private prisma;
    constructor(prisma: PrismaService);
    getWalletInfo(address: string): Promise<WalletInfo | null>;
    getRuneBalances(walletId: string): Promise<{
        walletId: string;
        updatedAt: Date;
        runeId: string;
        runeName: string;
        balance: import("@prisma/client/runtime/library").Decimal;
    }[]>;
    getOrdinalHoldings(walletId: string): Promise<{
        walletId: string;
        createdAt: Date;
        inscriptionId: string;
        collectionId: string | null;
        collectionName: string | null;
        satRarity: string | null;
        acquiredAt: Date | null;
    }[]>;
    updateRuneBalance(walletId: string, runeId: string, runeName: string, balance: string): Promise<{
        walletId: string;
        updatedAt: Date;
        runeId: string;
        runeName: string;
        balance: import("@prisma/client/runtime/library").Decimal;
    }>;
    addOrdinalHolding(walletId: string, inscriptionId: string, collectionId?: string, collectionName?: string, satRarity?: string, acquiredAt?: Date): Promise<{
        walletId: string;
        createdAt: Date;
        inscriptionId: string;
        collectionId: string | null;
        collectionName: string | null;
        satRarity: string | null;
        acquiredAt: Date | null;
    }>;
    removeOrdinalHolding(walletId: string, inscriptionId: string): Promise<void>;
    getWalletsForIndexing(limit?: number): Promise<{
        id: string;
        address: string;
        updatedAt: Date;
    }[]>;
}
