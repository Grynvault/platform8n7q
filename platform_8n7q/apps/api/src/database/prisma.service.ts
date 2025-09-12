import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
    
    // Skip TimescaleDB initialization for now to prevent crashes
    // await this.initializeTimescaleDB();
  }

  private async initializeTimescaleDB() {
    try {
      // Convert aura_events to hypertable for better time-series performance
      await this.$executeRaw`
        SELECT create_hypertable('aura_events', 'created_at', 
          chunk_time_interval => INTERVAL '1 day',
          if_not_exists => TRUE
        );
      `;

      // Convert social_ingest_events to hypertable
      await this.$executeRaw`
        SELECT create_hypertable('social_ingest_events', 'created_at',
          chunk_time_interval => INTERVAL '1 day', 
          if_not_exists => TRUE
        );
      `;

      console.log('✅ TimescaleDB hypertables initialized');
    } catch (error) {
      console.warn('⚠️  TimescaleDB hypertables initialization failed:', error.message);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}