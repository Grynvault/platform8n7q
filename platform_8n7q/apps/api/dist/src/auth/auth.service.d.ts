import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../database/prisma.service';
export interface AuthChallenge {
    nonce: string;
    message: string;
    expiresAt: Date;
}
export interface VerifySignatureDto {
    address: string;
    signature: string;
    message: string;
}
export declare class AuthService {
    private prisma;
    private jwtService;
    private challenges;
    constructor(prisma: PrismaService, jwtService: JwtService);
    generateChallenge(address: string): Promise<AuthChallenge>;
    verifySignature(dto: VerifySignatureDto): Promise<{
        token: string;
        wallet: {
            mage: {
                walletId: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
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
            walletId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            handle: string | null;
            pfpUrl: string | null;
            house: import(".prisma/client").$Enums.HouseType | null;
            power: number;
            lastSortedAt: Date | null;
        };
    }>;
    private verifyBitcoinSignature;
    private createOrUpdateWallet;
    validateToken(payload: any): Promise<{
        mage: {
            walletId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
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
    }>;
    private cleanExpiredChallenges;
}
