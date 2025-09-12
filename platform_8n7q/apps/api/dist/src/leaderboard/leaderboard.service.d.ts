import { PrismaService } from '../database/prisma.service';
export declare class LeaderboardService {
    private prisma;
    constructor(prisma: PrismaService);
    getLeaderboard(window?: string, limit?: number, offset?: number): Promise<{
        mages: {
            rank: number;
            mage: {
                id: string;
                handle: string;
                guild: import(".prisma/client").$Enums.HouseType;
                power: number;
                address: string;
                twitterHandle: string;
                verified: boolean;
            };
            auraScore: number;
            window: string;
        }[];
    }>;
    private getMockLeaderboard;
}
