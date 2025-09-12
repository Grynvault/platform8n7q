import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class LeaderboardService {
  constructor(private prisma: PrismaService) {}

  async getLeaderboard(window: string = 'all', limit = 100, offset = 0) {
    try {
      console.log(`Fetching leaderboard for window: ${window}, limit: ${limit}, offset: ${offset}`);
      
      // Get all mages with their wallet and social links
      const mages = await this.prisma.mage.findMany({
        take: limit,
        skip: offset,
        include: {
          wallet: {
            include: {
              auraSnapshots: {
                where: { window: window },
                orderBy: { scaledScore: 'desc' },
                take: 1
              }
            }
          },
          socialLinks: {
            where: { linked: true, platform: 'x' },
            select: { username: true }
          }
        }
      });

      console.log(`Found ${mages.length} mages in database`);

      // No filtering - show all mages instantly
      // Sort by aura score (mages without aura get score 0)
      const sortedMages = mages.sort((a, b) => {
        const scoreA = a.wallet.auraSnapshots[0]?.scaledScore || 0;
        const scoreB = b.wallet.auraSnapshots[0]?.scaledScore || 0;
        return scoreB - scoreA;
      });

      const result = sortedMages.map((mage, index) => ({
        rank: index + 1,
        mage: {
          id: mage.id,
          handle: mage.handle || `mage_${mage.wallet.address.slice(-8)}`,
          guild: mage.house,
          power: mage.power,
          address: mage.wallet.address,
          twitterHandle: mage.socialLinks[0]?.username || null,
          verified: mage.wallet.verified
        },
        auraScore: mage.wallet.auraSnapshots[0]?.scaledScore || 0,
        window: window
      }));

      console.log(`Returning ${result.length} mages in leaderboard`);
      return { mages: result };
    } catch (error) {
      console.error('Leaderboard query error:', error);
      // Return empty mages array on error
      return { mages: [] };
    }
  }

  private getMockLeaderboard() {
    return [
      {
        id: '1',
        handle: 'mage_master',
        guild: 'gryvenmoor',
        createdAt: new Date(),
        wallet: {
          address: 'bc1p...abc123',
          verified: true,
          auraSnapshots: [{ scaledScore: 45000 }]
        }
      },
      {
        id: '2', 
        handle: 'rune_collector',
        guild: 'slythermere',
        createdAt: new Date(),
        wallet: {
          address: 'bc1p...def456',
          verified: true,
          auraSnapshots: [{ scaledScore: 38500 }]
        }
      },
      {
        id: '3',
        handle: 'ordinal_sage', 
        guild: 'ravencourt',
        createdAt: new Date(),
        wallet: {
          address: 'bc1p...ghi789',
          verified: true,
          auraSnapshots: [{ scaledScore: 32100 }]
        }
      },
      {
        id: '4',
        handle: 'community_builder',
        guild: 'humberpuff', 
        createdAt: new Date(),
        wallet: {
          address: 'bc1p...jkl012',
          verified: true,
          auraSnapshots: [{ scaledScore: 28900 }]
        }
      }
    ];
  }
}