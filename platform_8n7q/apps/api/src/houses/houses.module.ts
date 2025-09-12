import { Module } from '@nestjs/common';
import { HousesService } from './houses.service';
import { HousesController } from './houses.controller';
import { HouseRuleEngine } from './house-rule-engine.service';
import { AuraModule } from '../aura/aura.module';

@Module({
  imports: [AuraModule],
  providers: [HousesService, HouseRuleEngine],
  controllers: [HousesController],
  exports: [HousesService, HouseRuleEngine],
})
export class HousesModule {}