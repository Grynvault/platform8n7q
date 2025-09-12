import { Controller, Get, Put, Body, Param, UseGuards } from '@nestjs/common';
import { MageService, UpdateMageDto } from './mage.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('mage')
export class MageController {
  constructor(private mageService: MageService) {}

  /**
   * Get mage profile by address (public)
   */
  @Get(':address')
  async getMageProfile(@Param('address') address: string) {
    return this.mageService.getMageProfile(address);
  }

  /**
   * Get current user's mage profile
   */
  @Get('me/profile')
  @UseGuards(JwtAuthGuard)
  async getMyProfile(@CurrentUser() wallet: any) {
    return this.mageService.getMageProfile(wallet.address);
  }

  /**
   * Update current user's mage profile
   */
  @Put('me/profile')
  @UseGuards(JwtAuthGuard)
  async updateMyProfile(
    @CurrentUser() wallet: any,
    @Body() dto: UpdateMageDto,
  ) {
    return this.mageService.updateMageProfile(wallet.id, dto);
  }
}