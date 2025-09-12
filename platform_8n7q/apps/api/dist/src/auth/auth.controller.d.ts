import { AuthService, VerifySignatureDto } from './auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    getChallenge(address: string): Promise<{
        nonce: string;
        message: string;
        expiresAt: Date;
    }>;
    verify(dto: VerifySignatureDto): Promise<{
        token: string;
        wallet: {
            mage: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                walletId: string;
                handle: string | null;
                pfpUrl: string | null;
                house: import(".prisma/client").$Enums.HouseType | null;
                power: number;
                lastSortedAt: Date | null;
            };
        } & {
            id: string;
            address: string;
            network: string;
            verified: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        mage: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            walletId: string;
            handle: string | null;
            pfpUrl: string | null;
            house: import(".prisma/client").$Enums.HouseType | null;
            power: number;
            lastSortedAt: Date | null;
        };
    }>;
    getMe(wallet: any): Promise<{
        wallet: {
            id: any;
            address: any;
            verified: any;
            createdAt: any;
        };
        mage: {
            id: any;
            handle: any;
            pfpUrl: any;
            house: any;
            power: any;
        };
    }>;
}
