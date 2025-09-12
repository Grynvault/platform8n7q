import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class WalletStrategy extends PassportStrategy(Strategy, 'wallet') {
  constructor() {
    super({
      usernameField: 'address',
      passwordField: 'signature',
    });
  }

  async validate(address: string, signature: string): Promise<any> {
    // This strategy is mainly for documentation
    // The actual validation is done in AuthService.verifySignature
    throw new UnauthorizedException('Use /auth/verify endpoint instead');
  }
}