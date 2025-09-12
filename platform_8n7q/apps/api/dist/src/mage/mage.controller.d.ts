import { MageService, UpdateMageDto } from './mage.service';
export declare class MageController {
    private mageService;
    constructor(mageService: MageService);
    getMageProfile(address: string): Promise<import("./mage.service").MageProfile>;
    getMyProfile(wallet: any): Promise<import("./mage.service").MageProfile>;
    updateMyProfile(wallet: any, dto: UpdateMageDto): Promise<{
        walletId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        handle: string | null;
        pfpUrl: string | null;
        house: import(".prisma/client").$Enums.HouseType | null;
        power: number;
        lastSortedAt: Date | null;
    }>;
}
