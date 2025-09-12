import { Controller, Post, Body, Get, UseGuards, Query } from '@nestjs/common';
import { SocialService } from './social.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('social')
export class SocialController {
  constructor(private socialService: SocialService) {}

  @Get('twitter/auth')
  async getTwitterAuth(@Query('address') address?: string) {
    return this.socialService.getTwitterAuthUrl(address);
  }

  @Post('twitter/callback')
  async twitterCallback(
    @Body() body: { code: string; state: string }
  ) {
    return this.socialService.linkTwitter('', body.code, body.state); // walletId will be retrieved from PKCE store
  }

  @Post('twitter/link')
  @UseGuards(JwtAuthGuard)
  async linkTwitter(
    @CurrentUser() user: any,
    @Body() body: { code: string; state: string }
  ) {
    return this.socialService.linkTwitter(user.walletId, body.code, body.state);
  }

  @Get('links')
  @UseGuards(JwtAuthGuard)
  async getSocialLinks(@CurrentUser() user: any) {
    return this.socialService.getSocialLinks(user.walletId);
  }

  @Post('twitter/disconnect')
  @UseGuards(JwtAuthGuard)
  async disconnectTwitter(@CurrentUser() user: any) {
    return this.socialService.disconnectTwitter(user.walletId);
  }

  @Get('debug/data')
  async getDebugData() {
    return this.socialService.getDebugData();
  }
}