import { PrismaService } from '../database/prisma.service';
import { HouseType, BadgeType } from '@prisma/client';
export interface UpdateMageDto {
    handle?: string;
    pfpUrl?: string;
}
export interface MageProfile {
    id: string;
    handle?: string;
    pfpUrl?: string;
    house?: HouseType;
    power: number;
    address: string;
    verified: boolean;
    badges: BadgeType[];
    auraSnapshots: any[];
    topRunes: any[];
    topOrdinals: any[];
    recentEvents: any[];
}
export declare class MageService {
    private prisma;
    constructor(prisma: PrismaService);
    getMageProfile(address: string): Promise<MageProfile | null>;
    updateMageProfile(walletId: string, dto: UpdateMageDto): Promise<{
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
    assignHouse(walletId: string, house: HouseType): Promise<{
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
    updatePower(walletId: string, power: number): Promise<{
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
    awardBadge(walletId: string, badge: BadgeType): Promise<{
        id: string;
        mageId: string;
        badge: import(".prisma/client").$Enums.BadgeType;
        earnedAt: Date;
    }>;
    removeBadge(walletId: string, badge: BadgeType): Promise<void>;
    getMagesNeedingHouseAssignment(limit?: number): Promise<({
        wallet: {
            runeBalances: {
                walletId: string;
                updatedAt: Date;
                runeId: string;
                runeName: string;
                balance: import("@prisma/client/runtime/library").Decimal;
            }[];
            ordinalHoldings: {
                walletId: string;
                createdAt: Date;
                inscriptionId: string;
                collectionId: string | null;
                collectionName: string | null;
                satRarity: string | null;
                acquiredAt: Date | null;
            }[];
            auraSnapshots: {
                walletId: string;
                window: string;
                rawScore: import("@prisma/client/runtime/library").Decimal;
                scaledScore: number;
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
            address: string;
            network: string;
            verified: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        walletId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        handle: string | null;
        pfpUrl: string | null;
        house: import(".prisma/client").$Enums.HouseType | null;
        power: number;
        lastSortedAt: Date | null;
    })[]>;
}
