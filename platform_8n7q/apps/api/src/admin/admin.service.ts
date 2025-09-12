import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const mageCount = await this.prisma.mage.count();
    const walletCount = await this.prisma.wallet.count();
    
    return {
      mages: mageCount,
      wallets: walletCount
    };
  }

  async updateConfig(key: string, value: any) {
    return this.prisma.config.upsert({
      where: { key },
      update: { value },
      create: { key, value }
    });
  }
}