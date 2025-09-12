# Platform 8 & 7/4 Integration Testing Guide

## 🚀 System Status
- **Frontend**: http://localhost:3000 ✅ 
- **API**: http://localhost:3004 ✅
- **Database**: PostgreSQL on localhost:5433 ✅
- **Cache**: Redis on localhost:6380 ✅

## 🔗 Wallet Integration Testing

### Supported Wallets
1. **Xverse** - Bitcoin wallet with ordinals support
2. **UniSat** - Popular Bitcoin wallet extension  
3. **Leather** - Bitcoin & Stacks wallet
4. **OYL** - Bitcoin wallet (experimental)

### Testing Steps

#### 1. Install a Wallet Extension
- **UniSat**: https://unisat.io/ (Recommended for testing)
- **Xverse**: https://www.xverse.app/
- **Leather**: https://leather.io/

#### 2. Connect Your Wallet
1. Visit http://localhost:3000
2. Click "Connect Wallet" in navigation
3. Select your installed wallet
4. Approve connection and sign verification message
5. Your address and aura score will appear

#### 3. Link Twitter Account
1. After wallet connection, scroll to "Social Integration" section
2. Click "🐦 Connect Twitter" 
3. You'll be redirected to Twitter OAuth (mock)
4. After callback, Twitter linking is complete

## 🧪 API Testing

### Test Endpoints
```bash
# Health check
curl http://localhost:3004/api/health

# Get auth challenge 
curl "http://localhost:3004/api/auth/challenge?address=bc1p123..."

# Get aura score
curl http://localhost:3004/api/aura/score/bc1p123...

# Get house assignment
curl http://localhost:3004/api/houses/assignment/bc1p123...

# Get leaderboard
curl http://localhost:3004/api/leaderboard

# Twitter OAuth
curl "http://localhost:3004/api/social/twitter/auth?address=bc1p123..."
```

## 🏠 House Assignment Logic

Houses are assigned based on your Bitcoin activity:
- **Ravenblaze**: High ordinal holdings, long tenure, low churn
- **Spliffindor**: High activity, many counterparties, frequent mints
- **Slytherip**: High rune holdings, strategic trading, low activity  
- **Pufflestuff**: Balanced metrics, community focused, diverse activity

## ⚡ Aura Score Components

Your total Aura = **0.35×RHS + 0.15×RAS + 0.35×OHS + 0.10×OAS + 0.03×AGE + 0.02×VER**

- **RHS (35%)**: Runes Holdings Score
- **RAS (15%)**: Runes Activity Score  
- **OHS (35%)**: Ordinal Holdings Score
- **OAS (10%)**: Ordinal Activity Score
- **AGE (3%)**: Account age bonus
- **VER (2%)**: Verification bonus (wallet + Twitter)

## 🐛 Troubleshooting

### Wallet Not Connecting
1. Ensure wallet extension is installed and unlocked
2. Check browser console for error messages  
3. Try refreshing the page and reconnecting

### API Errors
1. Verify all services are running: `docker ps`
2. Check API health: `curl http://localhost:3004/api/health`
3. Restart services if needed

### Twitter Integration Issues
1. Mock OAuth flow should work automatically
2. Check browser network tab for API calls
3. Verify callback URL handling

## 🎯 Next Steps

Ready for production deployment with real:
1. **Bitcoin data providers** (Hiro, UniSat, Ordinals.com APIs)
2. **Twitter API v2** with real OAuth credentials
3. **Database migrations** and real data indexing
4. **Wallet signature verification** with proper cryptography
5. **Rate limiting** and security measures

## 📝 Mock vs Real Data

Currently using mock data for:
- ✅ Aura scores (random generation)
- ✅ House assignments (random)
- ✅ Leaderboards (mock data)
- ✅ Twitter profiles (fake data)

Connect real data providers to index actual:
- Bitcoin addresses and UTXOs
- Ordinal inscriptions and collections
- Runes token balances
- Transaction history and counterparties