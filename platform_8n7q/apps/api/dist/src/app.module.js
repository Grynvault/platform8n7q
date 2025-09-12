"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const schedule_1 = require("@nestjs/schedule");
const throttler_1 = require("@nestjs/throttler");
const cache_manager_1 = require("@nestjs/cache-manager");
const database_module_1 = require("./database/database.module");
const auth_module_1 = require("./auth/auth.module");
const wallet_module_1 = require("./wallet/wallet.module");
const mage_module_1 = require("./mage/mage.module");
const aura_module_1 = require("./aura/aura.module");
const houses_module_1 = require("./houses/houses.module");
const leaderboard_module_1 = require("./leaderboard/leaderboard.module");
const social_module_1 = require("./social/social.module");
const data_module_1 = require("./data/data.module");
const admin_module_1 = require("./admin/admin.module");
const aura_card_module_1 = require("./aura-card/aura-card.module");
const guilds_module_1 = require("./guilds/guilds.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: ['.env.local', '.env'],
            }),
            cache_manager_1.CacheModule.register({
                isGlobal: true,
                ttl: 300,
            }),
            throttler_1.ThrottlerModule.forRoot([
                {
                    name: 'short',
                    ttl: 1000,
                    limit: 10,
                },
                {
                    name: 'medium',
                    ttl: 60000,
                    limit: 100,
                },
                {
                    name: 'long',
                    ttl: 900000,
                    limit: 1000,
                },
            ]),
            schedule_1.ScheduleModule.forRoot(),
            database_module_1.DatabaseModule,
            auth_module_1.AuthModule,
            wallet_module_1.WalletModule,
            mage_module_1.MageModule,
            aura_module_1.AuraModule,
            houses_module_1.HousesModule,
            leaderboard_module_1.LeaderboardModule,
            social_module_1.SocialModule,
            data_module_1.DataModule,
            admin_module_1.AdminModule,
            aura_card_module_1.AuraCardModule,
            guilds_module_1.GuildsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map