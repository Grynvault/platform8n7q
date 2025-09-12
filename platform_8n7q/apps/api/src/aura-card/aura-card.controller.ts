import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuraCardService } from './aura-card.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('aura-card')
export class AuraCardController {
  constructor(private auraCardService: AuraCardService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async generateAuraCard(
    @CurrentUser() user: any,
    @Query('theme') theme: string = 'dark'
  ) {
    return this.auraCardService.generateAuraCard(user.walletId, theme);
  }
}