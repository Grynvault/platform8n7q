import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';

// Core modules
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { WalletModule } from './wallet/wallet.module';
import { MageModule } from './mage/mage.module';
import { AuraModule } from './aura/aura.module';
import { HousesModule } from './houses/houses.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';
import { SocialModule } from './social/social.module';
import { DataModule } from './data/data.module';
import { AdminModule } from './admin/admin.module';
import { AuraCardModule } from './aura-card/aura-card.module';
import { GuildsModule } from './guilds/guilds.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Caching
    CacheModule.register({
      isGlobal: true,
      ttl: 300, // 5 minutes default
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000, // 1 second
        limit: 10,
      },
      {
        name: 'medium',
        ttl: 60000, // 1 minute
        limit: 100,
      },
      {
        name: 'long',
        ttl: 900000, // 15 minutes
        limit: 1000,
      },
    ]),

    // Task scheduling
    ScheduleModule.forRoot(),

    // Application modules
    DatabaseModule,
    AuthModule,
    WalletModule,
    MageModule,
    AuraModule,
    HousesModule,
    LeaderboardModule,
    SocialModule,
    DataModule,
    AdminModule,
    AuraCardModule,
    GuildsModule,
  ],
})
export class AppModule {}