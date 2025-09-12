import { Module } from '@nestjs/common';
import { MageService } from './mage.service';
import { MageController } from './mage.controller';

@Module({
  providers: [MageService],
  controllers: [MageController],
  exports: [MageService],
})
export class MageModule {}