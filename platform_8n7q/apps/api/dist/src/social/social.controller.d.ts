import { SocialService } from './social.service';
export declare class SocialController {
    private socialService;
    constructor(socialService: SocialService);
    getTwitterAuth(address?: string): Promise<{
        authUrl: string;
        state: string;
    }>;
    twitterCallback(body: {
        code: string;
        state: string;
    }): Promise<{
        success: boolean;
        error: string;
        profile?: undefined;
    } | {
        success: boolean;
        profile: {
            id: any;
            username: any;
            name: any;
            verified: any;
        };
        error?: undefined;
    }>;
    linkTwitter(user: any, body: {
        code: string;
        state: string;
    }): Promise<{
        success: boolean;
        error: string;
        profile?: undefined;
    } | {
        success: boolean;
        profile: {
            id: any;
            username: any;
            name: any;
            verified: any;
        };
        error?: undefined;
    }>;
    getSocialLinks(user: any): Promise<{
        walletId: string;
        platform: string;
        userId: string;
        username: string;
        linked: boolean;
        scopes: string[];
        linkedAt: Date;
        accessToken: string | null;
        refreshToken: string | null;
        expiresAt: Date | null;
    }[]>;
    disconnectTwitter(user: any): Promise<{
        success: boolean;
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: string;
        message?: undefined;
    }>;
    getDebugData(): Promise<{
        counts: {
            wallets: number;
            mages: number;
            socialLinks: number;
            auraSnapshots: number;
        };
        mages: ({
            wallet: {
                auraSnapshots: {
                    walletId: string;
                    scaledScore: number;
                    window: string;
                    rawScore: import("@prisma/client/runtime/library").Decimal;
                    rank: number | null;
                    percentile: import("@prisma/client/runtime/library").Decimal | null;
                    computedAt: Date;
                    rhs: import("@prisma/client/runtime/library").Decimal;
                    ras: import("@prisma/client/runtime/library").Decimal;
                    ohs: import("@prisma/client/runtime/library").Decimal;
                    oas: import("@prisma/client/runtime/library").Decimal;
                    age: import("@prisma/client/runtime/library").Decimal;
                    ver: import("@prisma/client/runtime/library").Decimal;
                }[];
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                address: string;
                network: string;
                verified: boolean;
            };
            socialLinks: {
                walletId: string;
                platform: string;
                userId: string;
                username: string;
                linked: boolean;
                scopes: string[];
                linkedAt: Date;
                accessToken: string | null;
                refreshToken: string | null;
                expiresAt: Date | null;
            }[];
        } & {
            walletId: string;
            id: string;
            handle: string | null;
            pfpUrl: string | null;
            house: import(".prisma/client").$Enums.HouseType | null;
            power: number;
            lastSortedAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
        })[];
    }>;
}
