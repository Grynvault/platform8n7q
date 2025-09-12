import { Controller, Get, Query } from '@nestjs/common';
import { LeaderboardService } from './leaderboard.service';

@Controller('leaderboard')
export class LeaderboardController {
  constructor(private leaderboardService: LeaderboardService) {}

  @Get()
  async getLeaderboard(
    @Query('window') window: string = '7d',
    @Query('limit') limit: string = '100',
    @Query('offset') offset: string = '0'
  ) {
    return this.leaderboardService.getLeaderboard(
      window,
      parseInt(limit),
      parseInt(offset)
    );
  }
}