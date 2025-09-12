import { LeaderboardService } from './leaderboard.service';
export declare class LeaderboardController {
    private leaderboardService;
    constructor(leaderboardService: LeaderboardService);
    getLeaderboard(window?: string, limit?: string, offset?: string): Promise<{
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
}
