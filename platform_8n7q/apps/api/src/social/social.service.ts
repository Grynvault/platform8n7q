import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../database/prisma.service';
import * as crypto from 'crypto';

// In-memory store for PKCE state (in production, use Redis)
const pkceStore = new Map<string, { codeVerifier: string; walletId?: string; timestamp: number }>();

@Injectable()
export class SocialService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService
  ) {}

  async getTwitterAuthUrl(address?: string) {
    const clientId = this.configService.get('TWITTER_CLIENT_ID');
    const redirectUri = this.configService.get('TWITTER_REDIRECT_URI') || 'http://localhost:3000/auth/twitter/callback';
    
    // Generate state for PKCE flow
    const state = crypto.randomBytes(32).toString('hex');
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
    
    // Store state and code verifier with timestamp for cleanup
    pkceStore.set(state, {
      codeVerifier,
      walletId: address, // This will be the wallet address from the query param
      timestamp: Date.now()
    });

    // Clean up old entries (older than 10 minutes)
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

    // Debug logging
    console.log('🔧 TWITTER OAUTH DEBUG:');
    console.log('   Client ID:', clientId);
    console.log('   Redirect URI:', redirectUri);
    console.log('   Auth URL:', authUrl);

    return {
      authUrl,
      state
    };
  }

  async linkTwitter(walletId: string, code: string, state: string) {
    console.log('🚀 linkTwitter called with:', { walletId: walletId || 'empty', code: code?.slice(0, 10) + '...', state: state?.slice(0, 10) + '...' });
    try {
      // Retrieve PKCE data from store
      const pkceData = pkceStore.get(state);
      if (!pkceData) {
        console.error('PKCE state not found for state:', state);
        return { 
          success: false, 
          error: 'Invalid or expired authentication state' 
        };
      }

      // Use walletId from PKCE store if not provided (this is actually a wallet address)
      const walletAddress = walletId || pkceData.walletId;
      if (!walletAddress) {
        console.error('No wallet address found in request or PKCE data');
        return { 
          success: false, 
          error: 'Wallet address not found' 
        };
      }

      // Find the wallet record to get the actual walletId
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

      // Ensure a mage record exists for this wallet
      let mage = await this.prisma.mage.findUnique({
        where: { walletId: actualWalletId }
      });

      if (!mage) {
        try {
          // Create mage and initial aura snapshots in a transaction
          await this.prisma.$transaction(async (tx) => {
            // Create a mage record if it doesn't exist
            mage = await tx.mage.create({
              data: {
                walletId: actualWalletId,
                handle: `mage_${walletAddress.slice(-8)}`, // Default handle
              }
            });
            console.log(`✅ Created new mage record for wallet ${actualWalletId}`);

            // Create initial aura snapshots for new mage to appear in leaderboards
            console.log(`🔄 Creating aura snapshots for wallet ${actualWalletId}`);
            await this.createInitialAuraSnapshotsInTransaction(tx, actualWalletId);
            console.log(`✅ Successfully created aura snapshots for wallet ${actualWalletId}`);
          });
        } catch (transactionError) {
          console.error('❌ Transaction failed:', transactionError);
          throw transactionError;
        }
      } else {
        // Mage exists, check if they have aura snapshots (in case they disconnected/reconnected)
        const existingAuraSnapshots = await this.prisma.auraSnapshot.count({
          where: { walletId: actualWalletId }
        });

        if (existingAuraSnapshots === 0) {
          console.log(`🔄 Mage exists but no aura snapshots found, recreating for wallet ${actualWalletId}`);
          try {
            await this.createInitialAuraSnapshots(actualWalletId);
            console.log(`✅ Recreated aura snapshots for wallet ${actualWalletId}`);
          } catch (error) {
            console.error('❌ Failed to recreate aura snapshots:', error);
          }
        }
      }

      // Clean up used state
      pkceStore.delete(state);

      // Exchange authorization code for access token
      const clientId = this.configService.get('TWITTER_CLIENT_ID');
      const clientSecret = this.configService.get('TWITTER_CLIENT_SECRET');
      const redirectUri = this.configService.get('TWITTER_REDIRECT_URI') || 'http://localhost:3000/auth/twitter/callback';

      // Exchange code for access token with Twitter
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

      // Fetch user profile from Twitter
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

      // Store the social link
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
          accessToken: accessToken, // Consider encrypting this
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
          accessToken: accessToken, // Consider encrypting this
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
    } catch (error) {
      console.error('Twitter OAuth error:', error);
      return { 
        success: false, 
        error: 'Failed to link Twitter account' 
      };
    }
  }

  async getSocialLinks(walletId: string) {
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

  /**
   * Disconnect Twitter and remove from leaderboards
   */
  async disconnectTwitter(walletId: string) {
    try {
      await this.prisma.$transaction(async (tx) => {
        // Mark the social link as unlinked but keep the record for history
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

        // Remove from leaderboards by deleting aura snapshots
        // This ensures they don't appear in rankings until they reconnect
        await tx.auraSnapshot.deleteMany({
          where: { walletId }
        });

        console.log(`Removed wallet ${walletId} from leaderboards after Twitter disconnect`);
      });
      
      return { success: true, message: 'Twitter disconnected and removed from leaderboards' };
    } catch (error) {
      console.error('Error disconnecting Twitter:', error);
      return { success: false, error: 'Failed to disconnect Twitter' };
    }
  }

  /**
   * Create initial aura snapshots for new mage to appear in leaderboards (transaction version)
   */
  private async createInitialAuraSnapshotsInTransaction(tx: any, walletId: string) {
    const windows = ['24h', '48h', '7d', '30d', 'all'];
    const baseScore = 1000; // Starting score for new Twitter users
    
    console.log(`📊 Creating ${windows.length} aura snapshots for wallet ${walletId}`);
    
    for (const window of windows) {
      try {
        const snapshot = await tx.auraSnapshot.create({
          data: {
            walletId,
            window,
            rawScore: baseScore,
            scaledScore: baseScore,
            rank: null, // Will be calculated later by ranking service
            percentile: null, // Will be calculated later by ranking service  
            computedAt: new Date(),
            // Component scores for transparency
            rhs: 0, // Runes Holdings Score
            ras: 0, // Runes Activity Score
            ohs: 0, // Ordinal Holdings Score
            oas: 0, // Ordinal Activity Score
            age: 0, // Tenure Score
            ver: baseScore, // Verification Score (Twitter verification gives initial score)
          },
        });
        console.log(`✅ Created aura snapshot for window ${window}`);
      } catch (error) {
        console.error(`❌ Failed to create aura snapshot for window ${window}:`, error);
        throw error;
      }
    }

    console.log(`🎯 Created initial aura snapshots for wallet ${walletId} with base score ${baseScore}`);
  }

  /**
   * Create initial aura snapshots for new mage to appear in leaderboards
   */
  private async createInitialAuraSnapshots(walletId: string) {
    const windows = ['24h', '48h', '7d', '30d', 'all'];
    const baseScore = 1000; // Starting score for new Twitter users
    
    for (const window of windows) {
      await this.prisma.auraSnapshot.create({
        data: {
          walletId,
          window,
          rawScore: baseScore,
          scaledScore: baseScore,
          rank: null, // Will be calculated later by ranking service
          percentile: null, // Will be calculated later by ranking service  
          computedAt: new Date(),
          // Component scores for transparency
          rhs: 0, // Runes Holdings Score
          ras: 0, // Runes Activity Score
          ohs: 0, // Ordinal Holdings Score
          oas: 0, // Ordinal Activity Score
          age: 0, // Tenure Score
          ver: baseScore, // Verification Score (Twitter verification gives initial score)
        },
      });
    }

    console.log(`Created initial aura snapshots for wallet ${walletId} with base score ${baseScore}`);
  }
}