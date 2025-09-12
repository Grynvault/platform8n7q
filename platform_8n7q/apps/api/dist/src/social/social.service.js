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
exports.SocialService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../database/prisma.service");
const crypto = require("crypto");
const pkceStore = new Map();
let SocialService = class SocialService {
    constructor(prisma, configService) {
        this.prisma = prisma;
        this.configService = configService;
    }
    async getTwitterAuthUrl(address) {
        const clientId = this.configService.get('TWITTER_CLIENT_ID');
        const redirectUri = this.configService.get('TWITTER_REDIRECT_URI') || 'http://localhost:3000/auth/twitter/callback';
        const state = crypto.randomBytes(32).toString('hex');
        const codeVerifier = crypto.randomBytes(32).toString('base64url');
        const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
        pkceStore.set(state, {
            codeVerifier,
            walletId: address,
            timestamp: Date.now()
        });
        const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
        for (const [key, value] of pkceStore.entries()) {
            if (value.timestamp < tenMinutesAgo) {
                pkceStore.delete(key);
            }
        }
        const params = new URLSearchParams({
            response_type: 'code',
            client_id: clientId,
            redirect_uri: redirectUri,
            scope: 'tweet.read users.read',
            state: state,
            code_challenge: codeChallenge,
            code_challenge_method: 'S256'
        });
        const authUrl = `https://twitter.com/i/oauth2/authorize?${params.toString()}`;
        console.log('🔧 TWITTER OAUTH DEBUG:');
        console.log('   Client ID:', clientId);
        console.log('   Redirect URI:', redirectUri);
        console.log('   Auth URL:', authUrl);
        return {
            authUrl,
            state
        };
    }
    async linkTwitter(walletId, code, state) {
        console.log('🚀 linkTwitter called with:', { walletId: walletId || 'empty', code: code?.slice(0, 10) + '...', state: state?.slice(0, 10) + '...' });
        try {
            const pkceData = pkceStore.get(state);
            if (!pkceData) {
                console.error('PKCE state not found for state:', state);
                return {
                    success: false,
                    error: 'Invalid or expired authentication state'
                };
            }
            const walletAddress = walletId || pkceData.walletId;
            if (!walletAddress) {
                console.error('No wallet address found in request or PKCE data');
                return {
                    success: false,
                    error: 'Wallet address not found'
                };
            }
            const wallet = await this.prisma.wallet.findUnique({
                where: { address: walletAddress }
            });
            if (!wallet) {
                console.error('Wallet not found for address:', walletAddress);
                return {
                    success: false,
                    error: 'Wallet not found. Please connect your wallet first.'
                };
            }
            const actualWalletId = wallet.id;
            let mage = await this.prisma.mage.findUnique({
                where: { walletId: actualWalletId }
            });
            if (!mage) {
                try {
                    await this.prisma.$transaction(async (tx) => {
                        mage = await tx.mage.create({
                            data: {
                                walletId: actualWalletId,
                                handle: `mage_${walletAddress.slice(-8)}`,
                            }
                        });
                        console.log(`✅ Created new mage record for wallet ${actualWalletId}`);
                        console.log(`🔄 Creating aura snapshots for wallet ${actualWalletId}`);
                        await this.createInitialAuraSnapshotsInTransaction(tx, actualWalletId);
                        console.log(`✅ Successfully created aura snapshots for wallet ${actualWalletId}`);
                    });
                }
                catch (transactionError) {
                    console.error('❌ Transaction failed:', transactionError);
                    throw transactionError;
                }
            }
            else {
                const existingAuraSnapshots = await this.prisma.auraSnapshot.count({
                    where: { walletId: actualWalletId }
                });
                if (existingAuraSnapshots === 0) {
                    console.log(`🔄 Mage exists but no aura snapshots found, recreating for wallet ${actualWalletId}`);
                    try {
                        await this.createInitialAuraSnapshots(actualWalletId);
                        console.log(`✅ Recreated aura snapshots for wallet ${actualWalletId}`);
                    }
                    catch (error) {
                        console.error('❌ Failed to recreate aura snapshots:', error);
                    }
                }
            }
            pkceStore.delete(state);
            const clientId = this.configService.get('TWITTER_CLIENT_ID');
            const clientSecret = this.configService.get('TWITTER_CLIENT_SECRET');
            const redirectUri = this.configService.get('TWITTER_REDIRECT_URI') || 'http://localhost:3000/auth/twitter/callback';
            const tokenResponse = await fetch('https://api.twitter.com/2/oauth2/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
                },
                body: new URLSearchParams({
                    grant_type: 'authorization_code',
                    code: code,
                    redirect_uri: redirectUri,
                    code_verifier: pkceData.codeVerifier
                }),
            });
            if (!tokenResponse.ok) {
                const errorData = await tokenResponse.text();
                console.error('Twitter token exchange failed:', errorData);
                return {
                    success: false,
                    error: 'Failed to exchange authorization code'
                };
            }
            const tokenData = await tokenResponse.json();
            const accessToken = tokenData.access_token;
            const userResponse = await fetch('https://api.twitter.com/2/users/me', {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
            });
            if (!userResponse.ok) {
                const errorData = await userResponse.text();
                console.error('Twitter user fetch failed:', errorData);
                return {
                    success: false,
                    error: 'Failed to fetch user profile'
                };
            }
            const userData = await userResponse.json();
            const userProfile = userData.data;
            await this.prisma.mageSocialLink.upsert({
                where: {
                    walletId_platform: {
                        walletId: actualWalletId,
                        platform: 'x'
                    }
                },
                update: {
                    userId: userProfile.id,
                    username: userProfile.username,
                    linked: true,
                    linkedAt: new Date(),
                    accessToken: accessToken,
                    expiresAt: tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000) : null,
                },
                create: {
                    walletId: actualWalletId,
                    platform: 'x',
                    userId: userProfile.id,
                    username: userProfile.username,
                    linked: true,
                    scopes: ['tweet.read', 'users.read'],
                    linkedAt: new Date(),
                    accessToken: accessToken,
                    expiresAt: tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000) : null,
                }
            });
            return {
                success: true,
                profile: {
                    id: userProfile.id,
                    username: userProfile.username,
                    name: userProfile.name,
                    verified: userProfile.verified || false
                }
            };
        }
        catch (error) {
            console.error('Twitter OAuth error:', error);
            return {
                success: false,
                error: 'Failed to link Twitter account'
            };
        }
    }
    async getSocialLinks(walletId) {
        return this.prisma.mageSocialLink.findMany({
            where: { walletId }
        });
    }
    async getDebugData() {
        const wallets = await this.prisma.wallet.count();
        const mages = await this.prisma.mage.count();
        const socialLinks = await this.prisma.mageSocialLink.count();
        const auraSnapshots = await this.prisma.auraSnapshot.count();
        const allMages = await this.prisma.mage.findMany({
            include: {
                wallet: {
                    include: {
                        auraSnapshots: {
                            where: { window: 'all' },
                            take: 1,
                            orderBy: { scaledScore: 'desc' }
                        }
                    }
                },
                socialLinks: {
                    where: { linked: true }
                }
            }
        });
        return {
            counts: { wallets, mages, socialLinks, auraSnapshots },
            mages: allMages
        };
    }
    async disconnectTwitter(walletId) {
        try {
            await this.prisma.$transaction(async (tx) => {
                await tx.mageSocialLink.updateMany({
                    where: {
                        walletId,
                        platform: 'x'
                    },
                    data: {
                        linked: false,
                        accessToken: null,
                        refreshToken: null,
                        expiresAt: null
                    }
                });
                await tx.auraSnapshot.deleteMany({
                    where: { walletId }
                });
                console.log(`Removed wallet ${walletId} from leaderboards after Twitter disconnect`);
            });
            return { success: true, message: 'Twitter disconnected and removed from leaderboards' };
        }
        catch (error) {
            console.error('Error disconnecting Twitter:', error);
            return { success: false, error: 'Failed to disconnect Twitter' };
        }
    }
    async createInitialAuraSnapshotsInTransaction(tx, walletId) {
        const windows = ['24h', '48h', '7d', '30d', 'all'];
        const baseScore = 1000;
        console.log(`📊 Creating ${windows.length} aura snapshots for wallet ${walletId}`);
        for (const window of windows) {
            try {
                const snapshot = await tx.auraSnapshot.create({
                    data: {
                        walletId,
                        window,
                        rawScore: baseScore,
                        scaledScore: baseScore,
                        rank: null,
                        percentile: null,
                        computedAt: new Date(),
                        rhs: 0,
                        ras: 0,
                        ohs: 0,
                        oas: 0,
                        age: 0,
                        ver: baseScore,
                    },
                });
                console.log(`✅ Created aura snapshot for window ${window}`);
            }
            catch (error) {
                console.error(`❌ Failed to create aura snapshot for window ${window}:`, error);
                throw error;
            }
        }
        console.log(`🎯 Created initial aura snapshots for wallet ${walletId} with base score ${baseScore}`);
    }
    async createInitialAuraSnapshots(walletId) {
        const windows = ['24h', '48h', '7d', '30d', 'all'];
        const baseScore = 1000;
        for (const window of windows) {
            await this.prisma.auraSnapshot.create({
                data: {
                    walletId,
                    window,
                    rawScore: baseScore,
                    scaledScore: baseScore,
                    rank: null,
                    percentile: null,
                    computedAt: new Date(),
                    rhs: 0,
                    ras: 0,
                    ohs: 0,
                    oas: 0,
                    age: 0,
                    ver: baseScore,
                },
            });
        }
        console.log(`Created initial aura snapshots for wallet ${walletId} with base score ${baseScore}`);
    }
};
exports.SocialService = SocialService;
exports.SocialService = SocialService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], SocialService);
//# sourceMappingURL=social.service.js.map