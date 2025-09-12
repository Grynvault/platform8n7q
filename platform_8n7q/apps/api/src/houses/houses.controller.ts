import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { HousesService } from './houses.service';
import { HouseType } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('houses')
export class HousesController {
  constructor(private housesService: HousesService) {}

  /**
   * Get summary stats for all houses
   */
  @Get('summary')
  async getHouseSummary(@Query('window') window = 'all') {
    return this.housesService.getHouseSummary(window);
  }

  /**
   * Get leaderboard for a specific house
   */
  @Get(':house/leaderboard')
  async getHouseLeaderboard(
    @Param('house') house: HouseType,
    @Query('window') window = 'all',
    @Query('limit') limitStr = '100',
    @Query('offset') offsetStr = '0',
  ) {
    const limit = Math.min(parseInt(limitStr) || 100, 1000);
    const offset = Math.max(parseInt(offsetStr) || 0, 0);

    return this.housesService.getHouseLeaderboard(house, window, limit, offset);
  }

  /**
   * Get house distribution statistics
   */
  @Get('distribution')
  async getHouseDistribution() {
    return this.housesService.getHouseDistribution();
  }

  /**
   * Preview house assignment for current user
   */
  @Get('preview-assignment')
  @UseGuards(JwtAuthGuard)
  async previewAssignment(@CurrentUser() wallet: any) {
    return this.housesService.previewHouseAssignment(wallet.id, wallet.address);
  }
}