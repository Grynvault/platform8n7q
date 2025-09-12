import { Controller, Get, Query, Param, Post, Body, UseGuards } from '@nestjs/common';
import { HousesService } from '../houses/houses.service';
import { HouseType } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('guilds')
export class GuildsController {
  constructor(private housesService: HousesService) {}

  /**
   * Get summary stats for all guilds (alias to houses)
   */
  @Get('summary')
  async getGuildSummary(@Query('window') window = 'all') {
    return this.housesService.getHouseSummary(window);
  }

  /**
   * Get guild assignment for a specific address
   */
  @Get('assignment/:address')
  async getAssignment(@Param('address') address: string) {
    return this.housesService.getAssignmentByAddress(address);
  }

  /**
   * Create a contract for a guild
   */
  @Post('contract/:address')
  async createContract(
    @Param('address') address: string,
    @Body() body: { guildId: string; duration?: number }
  ) {
    const { guildId, duration = 30 } = body;
    return this.housesService.createContract(address, guildId as HouseType, duration);
  }

  /**
   * Get leaderboard for a specific guild
   */
  @Get(':guild/leaderboard')
  async getGuildLeaderboard(
    @Param('guild') guild: HouseType,
    @Query('window') window = 'all',
    @Query('limit') limitStr = '100',
    @Query('offset') offsetStr = '0',
  ) {
    const limit = Math.min(parseInt(limitStr) || 100, 1000);
    const offset = Math.max(parseInt(offsetStr) || 0, 0);

    return this.housesService.getHouseLeaderboard(guild, window, limit, offset);
  }
}