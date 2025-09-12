import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AuraScoringService } from './aura-scoring.service';

@Injectable()
export class AuraComputeService {
  constructor(
    private prisma: PrismaService,
    private auraScoringService: AuraScoringService
  ) {}

  async computeAllAuraScores() {
    const wallets = await this.prisma.wallet.findMany({
      where: { verified: true }
    });

    for (const wallet of wallets) {
      await this.auraScoringService.calculateAuraScore(wallet.id, '7d');
    }

    return { computed: wallets.length };
  }

  async computeAuraForWallet(walletId: string, window: string = '7d') {
    return this.auraScoringService.calculateAuraScore(walletId, window);
  }
}