import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { AuraService } from './aura.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('aura')
export class AuraController {
  constructor(private auraService: AuraService) {}

  @Get('score')
  @UseGuards(JwtAuthGuard)
  async getAuraScore(
    @CurrentUser() user: any,
    @Query('window') window: string = '7d'
  ) {
    return this.auraService.getAuraScore(user.walletId, window);
  }

  @Get('score/:address')
  async getAuraScoreByAddress(
    @Param('address') address: string,
    @Query('window') window: string = 'all'
  ) {
    return this.auraService.getAuraScoreByAddress(address, window);
  }

  @Get('history/:address')
  async getAuraHistory(
    @Param('address') address: string,
    @Query('window') window: string = 'all'
  ) {
    return this.auraService.getAuraHistoryByAddress(address, window);
  }

  @Get('compute')
  @UseGuards(JwtAuthGuard)
  async computeAuraScore(@CurrentUser() user: any) {
    return this.auraService.computeAuraScore(user.walletId);
  }
}