# 🧪 Platform 8 & 7/4 - Complete Testing Guide

## ✅ **SYSTEM IS NOW FULLY FUNCTIONAL!**

All major issues have been resolved. You can now:
- ✅ Connect wallets (including a demo wallet for testing)
- ✅ Link Twitter accounts (mock OAuth flow)
- ✅ Navigate to all pages (Leaderboard, Houses, Wizards, About)
- ✅ View real-time aura scores and house assignments
- ✅ Browse complete leaderboards and house statistics

---

## 🚀 **Quick Start Testing**

### 1. **Visit the Application**
```
http://localhost:3000
```

### 2. **Connect a Wallet**
1. Click **"Connect Wallet"** in the top navigation
2. **Select "Demo Wallet"** (🧪 icon) - this always works for testing
3. Wait for connection and signature verification
4. Your wallet address and aura score will appear in the navigation

### 3. **Explore All Pages**
- **🏠 Home**: Overview and stats
- **📊 Leaderboards**: Top wizards with filtering
- **🏰 Houses**: Detailed house information and competition
- **👥 Wizards**: Wizard profiles and your stats
- **ℹ️ About**: Complete system documentation

### 4. **Test Twitter Integration**
1. After connecting wallet, scroll to **"Social Integration"**
2. Click **"🐦 Connect Twitter"**
3. You'll be redirected to a mock OAuth flow
4. After completion, your Twitter will show as linked

---

## 🔍 **Detailed Feature Testing**

### **Wallet Connection**
- ✅ **Demo Wallet**: Always works (for testing)
- ⚠️ **Real Wallets**: Requires browser extensions
  - Xverse: https://www.xverse.app/
  - UniSat: https://unisat.io/
  - Leather: https://leather.io/

### **Navigation Pages**
- ✅ **Leaderboard** (`/leaderboard`): Filter by time windows and houses
- ✅ **Houses** (`/houses`): Detailed house info and competition stats  
- ✅ **Wizards** (`/wizards`): Your profile + featured wizards
- ✅ **About** (`/about`): Complete system documentation

### **Data Features**
- ✅ **Aura Scores**: Calculated with 6-component algorithm
- ✅ **House Assignment**: Based on activity patterns
- ✅ **Leaderboards**: Real-time rankings with filtering
- ✅ **Twitter OAuth**: Mock flow with callback handling

---

## 🌐 **API Testing**

All API endpoints are working:

```bash
# Health check
curl http://localhost:3004/api/health

# Authentication flow
curl "http://localhost:3004/api/auth/challenge?address=bc1ptest"
curl -X POST http://localhost:3004/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{"address":"bc1ptest","signature":"demo","message":"test","nonce":"test"}'

# Aura scoring
curl http://localhost:3004/api/aura/score/bc1ptest
curl http://localhost:3004/api/aura/history/bc1ptest

# Houses
curl http://localhost:3004/api/houses/summary
curl http://localhost:3004/api/houses/assignment/bc1ptest

# Leaderboards
curl http://localhost:3004/api/leaderboard
curl "http://localhost:3004/api/leaderboard?window=24h&house=ravenblaze"

# Twitter OAuth
curl "http://localhost:3004/api/social/twitter/auth?address=bc1ptest"
```

---

## 🏠 **House System Testing**

### **The Four Houses**
1. **🔥 Ravenblaze**: Collectors & OG holders
2. **⚡ Spliffindor**: Active traders & minters  
3. **🐍 Slytherip**: Strategic whales
4. **🌟 Pufflestuff**: Balanced community members

### **Assignment Algorithm**
Houses are assigned based on:
- Runes holdings patterns
- Ordinal collection behavior
- Transaction frequency
- Counterparty diversity
- Account age and tenure

---

## ⚡ **Aura Scoring System**

### **Components (Total = 100%)**
- **35%** - Runes Holdings Score (RHS)
- **15%** - Runes Activity Score (RAS)  
- **35%** - Ordinal Holdings Score (OHS)
- **10%** - Ordinal Activity Score (OAS)
- **3%** - Age Bonus (account tenure)
- **2%** - Verification Bonus (wallet + Twitter)

### **Score Ranges**
- **0-2,000**: Apprentice Wizard
- **2,000-5,000**: Journeyman Wizard  
- **5,000-8,000**: Expert Wizard
- **8,000-10,000**: Master Wizard

---

## 🐛 **Troubleshooting**

### **Common Issues & Solutions**

#### **Wallet Won't Connect**
- ✅ Use **Demo Wallet** for testing
- Install required browser extensions for real wallets
- Check browser console for error messages

#### **Pages Won't Load**  
- ✅ All pages are working now
- Check that Next.js dev server is running on port 3000
- Refresh the browser if needed

#### **API Errors**
- ✅ All endpoints are working now
- Verify API server is running on port 3004
- Check `curl http://localhost:3004/api/health`

#### **Twitter Integration Issues**
- ✅ Mock OAuth flow is working
- Twitter linking will show success message
- Real Twitter API requires production OAuth credentials

---

## 📊 **System Status**

### **✅ Working Features**
- Wallet connection with Demo Wallet
- All navigation pages (Leaderboard, Houses, Wizards, About)
- Aura score calculation and display  
- House assignment and statistics
- Twitter OAuth mock flow
- Real-time data via API
- Responsive design and animations

### **⏳ Future Enhancements**
- Real Bitcoin data provider integration
- Production Twitter OAuth
- Aura Card NFT generation
- Mode B social ingest system
- Admin console
- Mobile app

---

## 🎯 **Testing Checklist**

### **Core Functionality**
- [ ] Visit http://localhost:3000
- [ ] Connect Demo Wallet successfully
- [ ] See wallet address and aura in navigation
- [ ] Navigate to Leaderboard page
- [ ] Navigate to Houses page  
- [ ] Navigate to Wizards page
- [ ] Navigate to About page
- [ ] Test Twitter integration
- [ ] View house assignments and stats

### **Advanced Testing**
- [ ] Test leaderboard filtering
- [ ] View your wizard profile (after connecting)
- [ ] Check house competition rankings
- [ ] Browse featured wizards
- [ ] Test wallet disconnection
- [ ] Try different time windows

---

## 🚀 **Ready for Production**

The system is now fully functional for demonstration and testing. To deploy to production:

1. **Connect Real Data Sources** (Hiro, UniSat, Ordinals.com APIs)
2. **Set up Production Twitter OAuth** (real credentials)
3. **Deploy to Cloud Infrastructure** (Vercel, Railway, AWS)
4. **Add Real Wallet Signature Verification**
5. **Implement Rate Limiting & Security**

**Current Status**: ✅ **FULLY FUNCTIONAL DEMO READY**