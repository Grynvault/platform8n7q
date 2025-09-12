"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeaderboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
let LeaderboardService = class LeaderboardService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getLeaderboard(window = 'all', limit = 100, offset = 0) {
        try {
            console.log(`Fetching leaderboard for window: ${window}, limit: ${limit}, offset: ${offset}`);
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
        }
        catch (error) {
            console.error('Leaderboard query error:', error);
            return { mages: [] };
        }
    }
    getMockLeaderboard() {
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
};
exports.LeaderboardService = LeaderboardService;
exports.LeaderboardService = LeaderboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LeaderboardService);
//# sourceMappingURL=leaderboard.service.js.map