import { HousesService } from '../houses/houses.service';
import { HouseType } from '@prisma/client';
export declare class GuildsController {
    private housesService;
    constructor(housesService: HousesService);
    getGuildSummary(window?: string): Promise<import("../houses/houses.service").HouseStats>;
    getAssignment(address: string): Promise<{
        address: string;
        guild: any;
        guildName: any;
        aura: number;
        assigned: boolean;
        mageId?: undefined;
        verified?: undefined;
    } | {
        address: string;
        guild: import(".prisma/client").$Enums.HouseType;
        guildName: string;
        aura: number;
        assigned: boolean;
        mageId: string;
        verified: boolean;
    }>;
    createContract(address: string, body: {
        guildId: string;
        duration?: number;
    }): Promise<{
        address: string;
        guildId: import(".prisma/client").$Enums.HouseType;
        guildName: string;
        duration: number;
        expiresAt: Date;
        createdAt: Date;
        mageId: string;
    }>;
    getGuildLeaderboard(guild: HouseType, window?: string, limitStr?: string, offsetStr?: string): Promise<{
        house: import(".prisma/client").$Enums.HouseType;
        window: string;
        mages: {
            rank: number;
            mage: {
                id: string;
                handle: string;
                pfpUrl: string;
                house: import(".prisma/client").$Enums.HouseType;
                power: number;
                address: string;
                verified: boolean;
            };
            aura: number;
            badges: import(".prisma/client").$Enums.BadgeType[];
            socialLinks: number;
            events: number;
        }[];
        total: number;
        offset: number;
        limit: number;
    }>;
}
