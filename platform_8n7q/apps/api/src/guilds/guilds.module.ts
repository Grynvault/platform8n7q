import { Module } from '@nestjs/common';
import { GuildsController } from './guilds.controller';
import { HousesModule } from '../houses/houses.module';

@Module({
  imports: [HousesModule],
  controllers: [GuildsController],
  exports: [],
})
export class GuildsModule {}