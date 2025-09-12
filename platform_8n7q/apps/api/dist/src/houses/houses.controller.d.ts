import { HousesService } from './houses.service';
import { HouseType } from '@prisma/client';
export declare class HousesController {
    private housesService;
    constructor(housesService: HousesService);
    getHouseSummary(window?: string): Promise<import("./houses.service").HouseStats>;
    getHouseLeaderboard(house: HouseType, window?: string, limitStr?: string, offsetStr?: string): Promise<{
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
    getHouseDistribution(): Promise<{
        house: import(".prisma/client").$Enums.HouseType;
        name: string;
        count: number;
        percentage: number;
    }[]>;
    previewAssignment(wallet: any): Promise<{
        house: import(".prisma/client").$Enums.HouseType;
        houseName: string;
        explanation: string;
    }>;
}
