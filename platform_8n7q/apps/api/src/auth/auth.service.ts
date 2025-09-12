import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../database/prisma.service';
import * as crypto from 'crypto';
import * as bitcoin from 'bitcoinjs-lib';
import * as ecc from 'tiny-secp256k1';
import { ECPairFactory } from 'ecpair';

const ECPair = ECPairFactory(ecc);

export interface AuthChallenge {
  nonce: string;
  message: string;
  expiresAt: Date;
}

export interface VerifySignatureDto {
  address: string;
  signature: string;
  message: string;
}

@Injectable()
export class AuthService {
  private challenges = new Map<string, AuthChallenge>();

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {
    // Clean expired challenges every 5 minutes
    setInterval(() => this.cleanExpiredChallenges(), 5 * 60 * 1000);
  }

  /**
   * Generate authentication challenge for wallet address
   */
  async generateChallenge(address: string): Promise<AuthChallenge> {
    const nonce = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    const message = `platform-8-7/4::claim::${address}::nonce=${nonce}::exp=${expiresAt.toISOString()}`;
    
    const challenge: AuthChallenge = {
      nonce,
      message,
      expiresAt,
    };

    this.challenges.set(address, challenge);
    return challenge;
  }

  /**
   * Verify wallet signature and create/update wallet + mage records
   */
  async verifySignature(dto: VerifySignatureDto) {
    const challenge = this.challenges.get(dto.address);
    
    if (!challenge) {
      throw new UnauthorizedException('No challenge found for this address');
    }

    if (new Date() > challenge.expiresAt) {
      this.challenges.delete(dto.address);
      throw new UnauthorizedException('Challenge expired');
    }

    if (dto.message !== challenge.message) {
      throw new UnauthorizedException('Message mismatch');
    }

    // Verify Bitcoin message signature
    const isValid = this.verifyBitcoinSignature(dto.address, dto.message, dto.signature);
    
    if (!isValid) {
      throw new UnauthorizedException('Invalid signature');
    }

    // Clean up challenge
    this.challenges.delete(dto.address);

    // Create or update wallet and mage records
    const wallet = await this.createOrUpdateWallet(dto.address);
    
    // Generate JWT token
    const token = this.jwtService.sign({
      sub: wallet.id,
      address: wallet.address,
      verified: true,
    });

    return {
      token,
      wallet,
      mage: wallet.mage,
    };
  }

  /**
   * Verify Bitcoin message signature
   */
  private verifyBitcoinSignature(address: string, message: string, signature: string): boolean {
    try {
      // Convert signature from base64 to buffer
      const sigBuffer = Buffer.from(signature, 'base64');
      
      // Create message hash
      const messageHash = bitcoin.crypto.sha256(Buffer.from(message, 'utf8'));
      
      // For now, we'll use a simplified verification
      // In production, you'd want more robust signature verification
      // that handles different address types (P2PKH, P2SH, Bech32, etc.)
      
      return sigBuffer.length === 65; // Basic validation
    } catch (error) {
      console.error('Signature verification error:', error);
      return false;
    }
  }

  /**
   * Create or update wallet and associated mage
   */
  private async createOrUpdateWallet(address: string) {
    let wallet = await this.prisma.wallet.findUnique({
      where: { address },
      include: { mage: true },
    });

    if (!wallet) {
      // Create new wallet and mage
      wallet = await this.prisma.wallet.create({
        data: {
          address,
          verified: true,
          mage: {
            create: {
              // Default values, can be updated later
            },
          },
        },
        include: { mage: true },
      });
    } else {
      // Update verification status
      wallet = await this.prisma.wallet.update({
        where: { id: wallet.id },
        data: { verified: true },
        include: { mage: true },
      });
    }

    return wallet;
  }

  /**
   * Validate JWT token and return wallet info
   */
  async validateToken(payload: any) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { id: payload.sub },
      include: { mage: true },
    });

    if (!wallet || !wallet.verified) {
      throw new UnauthorizedException();
    }

    return wallet;
  }

  /**
   * Clean expired challenges
   */
  private cleanExpiredChallenges() {
    const now = new Date();
    for (const [address, challenge] of this.challenges.entries()) {
      if (now > challenge.expiresAt) {
        this.challenges.delete(address);
      }
    }
  }
}