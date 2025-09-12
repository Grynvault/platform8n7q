import { WalletService } from './wallet.service';
export declare class WalletController {
    private walletService;
    constructor(walletService: WalletService);
    getWalletInfo(address: string): Promise<import("./wallet.service").WalletInfo>;
    getMyWalletInfo(wallet: any): Promise<import("./wallet.service").WalletInfo>;
    getMyRuneBalances(wallet: any): Promise<{
        walletId: string;
        updatedAt: Date;
        runeId: string;
        runeName: string;
        balance: import("@prisma/client/runtime/library").Decimal;
    }[]>;
    getMyOrdinalHoldings(wallet: any): Promise<{
        walletId: string;
        createdAt: Date;
        inscriptionId: string;
        collectionId: string | null;
        collectionName: string | null;
        satRarity: string | null;
        acquiredAt: Date | null;
    }[]>;
}
