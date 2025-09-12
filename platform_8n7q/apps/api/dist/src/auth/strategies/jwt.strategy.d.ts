import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private configService;
    private authService;
    constructor(configService: ConfigService, authService: AuthService);
    validate(payload: any): Promise<{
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
}
export {};
