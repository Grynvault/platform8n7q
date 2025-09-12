import { Module } from '@nestjs/common';
import { AuraService } from './aura.service';
import { AuraController } from './aura.controller';
import { AuraScoringService } from './aura-scoring.service';
import { AuraComputeService } from './aura-compute.service';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [AuraService, AuraScoringService, AuraComputeService],
  controllers: [AuraController],
  exports: [AuraService, AuraScoringService, AuraComputeService],
})
export class AuraModule {}