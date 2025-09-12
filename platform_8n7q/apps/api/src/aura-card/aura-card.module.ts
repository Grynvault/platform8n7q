import { Module } from '@nestjs/common';
import { AuraCardService } from './aura-card.service';
import { AuraCardController } from './aura-card.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [AuraCardService],
  controllers: [AuraCardController],
  exports: [AuraCardService],
})
export class AuraCardModule {}