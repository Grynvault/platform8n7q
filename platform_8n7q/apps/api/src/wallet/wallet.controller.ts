import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('wallet')
export class WalletController {
  constructor(private walletService: WalletService) {}

  /**
   * Get wallet info by address (public)
   */
  @Get(':address/info')
  async getWalletInfo(@Param('address') address: string) {
    return this.walletService.getWalletInfo(address);
  }

  /**
   * Get current user's wallet info
   */
  @Get('me/info')
  @UseGuards(JwtAuthGuard)
  async getMyWalletInfo(@CurrentUser() wallet: any) {
    return this.walletService.getWalletInfo(wallet.address);
  }

  /**
   * Get current user's rune balances
   */
  @Get('me/runes')
  @UseGuards(JwtAuthGuard)
  async getMyRuneBalances(@CurrentUser() wallet: any) {
    return this.walletService.getRuneBalances(wallet.id);
  }

  /**
   * Get current user's ordinal holdings
   */
  @Get('me/ordinals')
  @UseGuards(JwtAuthGuard)
  async getMyOrdinalHoldings(@CurrentUser() wallet: any) {
    return this.walletService.getOrdinalHoldings(wallet.id);
  }
}