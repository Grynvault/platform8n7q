import { Module } from '@nestjs/common';
import { DataService } from './data.service';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [DataService],
  exports: [DataService],
})
export class DataModule {}