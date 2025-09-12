#!/usr/bin/env node

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3003'],
  credentials: true
}));
app.use(express.json());

// Basic routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Platform 8 & 7/4 API',
    version: '1.0.0'
  });
});

app.get('/api/status', (req, res) => {
  res.json({
    server_version: 'platform874-api v1.0.0',
    status: 'ready',
    database: 'connecting...',
    redis: 'connecting...',
    features: ['wallet-auth', 'guild-power', 'guilds', 'leaderboards', 'sunflower-seeds']
  });
});

// Auth endpoints
app.get('/api/auth/challenge', (req, res) => {
  const address = req.query.address;
  
  if (!address) {
    return res.status(400).json({ error: 'Address is required' });
  }

  const nonce = require('crypto').randomUUID();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  const message = `platform-8-7/4::claim::${address}::nonce=${nonce}::exp=${expiresAt.toISOString()}`;

  res.json({
    nonce,
    message,
    expiresAt
  });
});

app.post('/api/auth/verify', (req, res) => {
  const { address, signature, message } = req.body;
  
  if (!address || !signature || !message) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Mock verification for now
  const token = 'mock-jwt-token-' + Math.random().toString(36).substring(2, 11);
  
  res.json({
    token,
    wallet: {
      id: 'wallet-' + Math.random().toString(36).substring(2, 11),
      address,
      verified: true
    },
    mage: {
      id: 'mage-' + Math.random().toString(36).substring(2, 11),
      handle: null,
      guild: 'gryvenmoor',
      guildContract: null,
      sunflowerSeeds: Math.floor(Math.random() * 1000),
      power: Math.floor(Math.random() * 6)
    }
  });
});

// Mock leaderboard
app.get('/api/leaderboard', (req, res) => {
  try {
    const { window = 'all', guild, limit = 100 } = req.query;
    
    const mockMages = [];
    const guilds = ['gryvenmoor', 'humberpuff', 'slythermere', 'ravencourt'];
    
    for (let i = 0; i < Math.min(limit, 50); i++) {
      const randomGuild = guilds[Math.floor(Math.random() * guilds.length)];
      
      if (guild && randomGuild !== guild) continue;
      
      mockMages.push({
        rank: i + 1,
        mage: {
          id: `mage-${i}`,
          handle: `mage${i}`,
          guild: randomGuild,
          guildContract: Math.random() > 0.5 ? randomGuild : null,
          sunflowerSeeds: Math.floor(Math.random() * 5000),
          power: Math.floor(Math.random() * 6),
          address: `bc1p${Math.random().toString(36).substring(2, 60)}`,
          verified: Math.random() > 0.3
        },
        auraScore: Math.floor(Math.random() * 9000) + 1000,
        badges: ['verified', Math.random() > 0.5 ? 'whale' : 'minter'].filter(Boolean),
        events: Math.floor(Math.random() * 100)
      });
    }

    res.json({
      window,
      guild,
      mages: mockMages,
      total: mockMages.length,
      offset: 0,
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Leaderboard API error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Aura endpoints
app.get('/api/aura/score/:address', (req, res) => {
  const { address } = req.params;
  const { window = 'all' } = req.query;
  
  // Mock aura score generation
  const baseScore = Math.floor(Math.random() * 8000) + 2000; // 2000-10000
  const guilds = ['gryvenmoor', 'humberpuff', 'slythermere', 'ravencourt'];
  const randomGuild = guilds[Math.floor(Math.random() * guilds.length)];
  
  res.json({
    address,
    window,
    totalScore: baseScore,
    scaledScore: Math.floor(baseScore / 100), // 20-100 range
    guild: randomGuild,
    components: {
      rhs: Math.floor(baseScore * 0.35), // Runes Holdings Score
      ras: Math.floor(baseScore * 0.15), // Runes Activity Score
      ohs: Math.floor(baseScore * 0.35), // Ordinal Holdings Score
      oas: Math.floor(baseScore * 0.10), // Ordinal Activity Score
      age: Math.floor(baseScore * 0.03), // Age bonus
      ver: Math.floor(baseScore * 0.02)  // Verification bonus
    },
    breakdown: {
      runesHoldings: Math.floor(Math.random() * 50) + 10,
      runesActivity: Math.floor(Math.random() * 100) + 20,
      ordinalHoldings: Math.floor(Math.random() * 200) + 50,
      ordinalActivity: Math.floor(Math.random() * 150) + 30,
      accountAge: Math.floor(Math.random() * 365) + 30,
      verified: true
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/api/aura/history/:address', (req, res) => {
  const { address } = req.params;
  const { window = 'all', limit = 30 } = req.query;
  
  // Mock historical data
  const history = [];
  const now = Date.now();
  
  for (let i = 0; i < Math.min(limit, 30); i++) {
    const daysAgo = i;
    const timestamp = new Date(now - (daysAgo * 24 * 60 * 60 * 1000));
    const baseScore = 5000 + Math.floor(Math.random() * 3000);
    
    history.push({
      timestamp: timestamp.toISOString(),
      totalScore: baseScore,
      scaledScore: Math.floor(baseScore / 100),
      window,
      components: {
        rhs: Math.floor(baseScore * 0.35),
        ras: Math.floor(baseScore * 0.15),
        ohs: Math.floor(baseScore * 0.35),
        oas: Math.floor(baseScore * 0.10),
        age: Math.floor(baseScore * 0.03),
        ver: Math.floor(baseScore * 0.02)
      }
    });
  }
  
  res.json({
    address,
    window,
    history: history.reverse(), // Oldest first
    total: history.length
  });
});

// Guilds endpoints
app.get('/api/guilds/assignment/:address', (req, res) => {
  const { address } = req.params;
  const guilds = ['gryvenmoor', 'humberpuff', 'slythermere', 'ravencourt'];
  const randomGuild = guilds[Math.floor(Math.random() * guilds.length)];
  
  // Mock guild assignment reasoning
  const reasons = {
    gryvenmoor: ['High Wizards/Ordrains holdings', 'Ancient artifact collecting', 'Strategic NFT accumulation'],
    humberpuff: ['Strong GRYN social activity', 'Community building', 'Content creation'],
    slythermere: ['Active radFi protocol usage', 'Yield optimization', 'Strategic DeFi positioning'],
    ravencourt: ['Heavy Grynvault product usage', 'Feature adoption', 'Product evangelism']
  };
  
  res.json({
    address,
    guild: randomGuild,
    guildContract: null, // No active contract by default
    sunflowerSeedsBalance: Math.floor(Math.random() * 1000),
    confidence: 0.75 + Math.random() * 0.25,
    reasons: reasons[randomGuild],
    assignedAt: new Date().toISOString(),
    traits: {
      dominant: reasons[randomGuild][0],
      secondary: reasons[randomGuild][1],
      supporting: reasons[randomGuild][2]
    },
    guildBonuses: {
      gryvenmoor: 'Wizards/Ordrains +50%',
      humberpuff: 'GRYN Social +50%',
      slythermere: 'radFi Usage +50%',
      ravencourt: 'Grynvault Products +50%'
    }
  });
});

app.get('/api/guilds/summary', (req, res) => {
  const { window = 'all' } = req.query;
  
  const guilds = [
    {
      guild: 'gryvenmoor',
      name: 'Gryvenmoor',
      totalPower: 125000,
      participantCount: 342,
      averagePower: 365,
      verifiedCount: 298,
      powerDistribution: [45, 82, 95, 67, 38, 15]
    },
    {
      guild: 'humberpuff', 
      name: 'Humberpuff',
      totalPower: 118500,
      participantCount: 378,
      averagePower: 314,
      verifiedCount: 312,
      powerDistribution: [52, 89, 103, 78, 41, 15]
    },
    {
      guild: 'slythermere',
      name: 'Slythermere', 
      totalPower: 142000,
      participantCount: 289,
      averagePower: 491,
      verifiedCount: 267,
      powerDistribution: [38, 65, 78, 62, 34, 12]
    },
    {
      guild: 'ravencourt',
      name: 'Ravencourt',
      totalPower: 98500,
      participantCount: 445,
      averagePower: 221,
      verifiedCount: 398,
      powerDistribution: [78, 112, 125, 89, 32, 9]
    }
  ];

  res.json({
    window,
    guilds,
    totalParticipants: guilds.reduce((sum, g) => sum + g.participantCount, 0),
    lastUpdated: new Date().toISOString()
  });
});

// Mage profile
app.get('/api/mage/:address', (req, res) => {
  const { address } = req.params;
  
  const guilds = ['gryvenmoor', 'humberpuff', 'slythermere', 'ravencourt'];
  const guild = guilds[Math.floor(Math.random() * guilds.length)];
  
  res.json({
    id: 'mage-' + address.slice(-8),
    handle: `mage_${address.slice(-6)}`,
    pfpUrl: null,
    guild,
    power: Math.floor(Math.random() * 6),
    address,
    verified: Math.random() > 0.2,
    badges: ['verified', 'og'].filter(() => Math.random() > 0.5),
    auraSnapshots: [
      { window: 'all', rawScore: 1250.5, scaledScore: 8500, rank: 142 },
      { window: '7d', rawScore: 342.1, scaledScore: 6800, rank: 89 },
      { window: '24h', rawScore: 89.3, scaledScore: 4500, rank: 234 }
    ],
    topRunes: [
      { runeId: 'GRYN', runeName: 'GRYNVAULT', balance: '1000000' },
      { runeId: 'WZRD', runeName: 'WIZARD', balance: '500000' }
    ],
    topOrdinals: [
      { inscriptionId: 'abc123', collectionId: 'wzrds', satRarity: 'rare' },
      { inscriptionId: 'def456', collectionId: 'punks', satRarity: 'uncommon' }
    ],
    recentEvents: [
      { type: 'mint', amount: '100000', happenedAt: new Date(Date.now() - 86400000).toISOString() },
      { type: 'transfer_in', amount: '50000', happenedAt: new Date(Date.now() - 172800000).toISOString() }
    ]
  });
});

// Twitter OAuth endpoints
app.get('/api/social/twitter/auth', (req, res) => {
  const { address } = req.query;
  
  // Mock Twitter OAuth URL
  const state = Buffer.from(JSON.stringify({ address, timestamp: Date.now() })).toString('base64');
  const mockOAuthUrl = `https://twitter.com/i/oauth2/authorize?response_type=code&client_id=mock_client_id&redirect_uri=${encodeURIComponent('http://localhost:3000/auth/twitter/callback')}&scope=tweet.read%20users.read&state=${state}&code_challenge=mock_challenge&code_challenge_method=S256`;
  
  res.json({
    authUrl: mockOAuthUrl,
    state: state
  });
});

app.post('/api/social/twitter/callback', (req, res) => {
  const { code, state } = req.body;
  
  try {
    const decodedState = JSON.parse(Buffer.from(state, 'base64').toString());
    
    // Mock successful Twitter linking
    res.json({
      success: true,
      profile: {
        id: '12345',
        username: 'demo_user',
        name: 'Demo User',
        verified: false,
        profileImageUrl: 'https://pbs.twimg.com/profile_images/1234567890/demo.jpg'
      },
      address: decodedState.address,
      linked: true,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(400).json({ error: 'Invalid state parameter' });
  }
});

app.get('/api/social/twitter/profile/:address', (req, res) => {
  const { address } = req.params;
  
  // Mock Twitter profile data
  res.json({
    linked: Math.random() > 0.5,
    profile: {
      id: '12345',
      username: 'demo_user',
      name: 'Demo User',
      verified: false,
      profileImageUrl: 'https://pbs.twimg.com/profile_images/1234567890/demo.jpg',
      followersCount: Math.floor(Math.random() * 10000),
      tweetsCount: Math.floor(Math.random() * 5000)
    }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Platform 8 & 7/4 API Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🏰 Guilds: http://localhost:${PORT}/api/guilds/summary`);
  console.log(`📈 Leaderboard: http://localhost:${PORT}/api/leaderboard`);
  console.log('');
  console.log('🔧 Mock server ready for frontend development!');
});