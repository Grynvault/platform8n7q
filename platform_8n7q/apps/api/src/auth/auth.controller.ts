import { Controller, Post, Body, Get, Query, UseGuards } from '@nestjs/common';
import { AuthService, VerifySignatureDto } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Get authentication challenge for wallet address
   */
  @Get('challenge')
  async getChallenge(@Query('address') address: string) {
    if (!address) {
      throw new Error('Address is required');
    }
    
    const challenge = await this.authService.generateChallenge(address);
    
    return {
      nonce: challenge.nonce,
      message: challenge.message,
      expiresAt: challenge.expiresAt,
    };
  }

  /**
   * Verify wallet signature and return JWT token
   */
  @Post('verify')
  async verify(@Body() dto: VerifySignatureDto) {
    return this.authService.verifySignature(dto);
  }

  /**
   * Get current authenticated user info
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@CurrentUser() wallet: any) {
    return {
      wallet: {
        id: wallet.id,
        address: wallet.address,
        verified: wallet.verified,
        createdAt: wallet.createdAt,
      },
      mage: wallet.mage ? {
        id: wallet.mage.id,
        handle: wallet.mage.handle,
        pfpUrl: wallet.mage.pfpUrl,
        house: wallet.mage.house,
        power: wallet.mage.power,
      } : null,
    };
  }
}