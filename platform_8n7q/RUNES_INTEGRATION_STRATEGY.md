# Runes Integration Strategy - Platform 8 & 7/4

Based on comprehensive API testing, here's our approach to integrating Runes data:

## 🔍 Test Results Summary

**✅ Working APIs:**
- **Hiro**: Full Ordinals/Inscriptions data available
- **UniSat**: Basic Bitcoin balance and UTXO data  
- **Bitcoin Explorers**: Transaction history and OP_RETURN data

**❌ Missing APIs:**
- **Runes**: No major provider offers direct Runes balance APIs yet
- **Specialized Runes APIs**: Not publicly available or require special access

**🎯 Discovery:**
- Test address shows 6/10 recent transactions with OP_RETURN (Runes protocol markers)
- This confirms the address likely has Runes activity
- Data exists on-chain, just needs proper parsing

## 🚀 Implementation Phases

### Phase 1: Foundation (Immediate - Week 1-2)
```typescript
// Implement with working APIs first
export class DataIndexingService {
  async getWalletData(address: string) {
    return {
      // ✅ Available now
      ordinals: await this.hiroProvider.getOrdinals(address),
      bitcoin: await this.bitcoinProvider.getBalance(address),
      transactions: await this.explorerProvider.getTransactions(address),
      
      // 🚧 Placeholder for now
      runes: await this.parseRunesFromTransactions(address), // Manual parsing
    };
  }
}
```

### Phase 2: Manual Runes Parsing (Week 2-3)
```typescript
export class RunesParser {
  async parseRunesFromTransactions(address: string): Promise<RuneBalance[]> {
    // Get transactions with OP_RETURN outputs
    const txs = await this.getTransactionsWithOpReturn(address);
    const runes: RuneBalance[] = [];
    
    for (const tx of txs) {
      // Parse OP_RETURN data for Runes protocol
      const runesData = this.decodeRunesOpReturn(tx.opReturnData);
      if (runesData) {
        runes.push(...runesData);
      }
    }
    
    return this.consolidateRuneBalances(runes);
  }
  
  private decodeRunesOpReturn(data: string): RuneBalance[] | null {
    // Implement Runes protocol parsing
    // Based on: https://github.com/ordinals/ord/blob/master/docs/src/runes.md
    try {
      // Runes uses specific OP_RETURN format
      // Format: OP_RETURN + Magic Number + Runestone data
      return this.parseRunestone(data);
    } catch (error) {
      return null;
    }
  }
}
```

### Phase 3: API Integration When Available (Week 4+)
```typescript
export class DataProviderChain {
  private providers = [
    new RunesAPIProvider(), // When available
    new HiroProvider(),     // For ordinals
    new UnisatProvider(),   // For basic data
    new ManualRunesParser(), // Fallback
  ];
  
  async getRuneBalance(address: string): Promise<RuneBalance[]> {
    for (const provider of this.providers) {
      try {
        if (await provider.supportsRunes()) {
          return await provider.getRuneBalance(address);
        }
      } catch (error) {
        console.warn(`Provider ${provider.name} failed, trying next...`);
        continue;
      }
    }
    
    throw new Error('All Runes providers failed');
  }
}
```

## 📊 Immediate Implementation Plan

### 1. Working APIs Integration (This Week)
```bash
# Create data provider implementations
mkdir -p apps/api/src/data/providers
touch apps/api/src/data/providers/hiro.provider.ts      # ✅ Ready
touch apps/api/src/data/providers/unisat.provider.ts    # ✅ Ready  
touch apps/api/src/data/providers/explorer.provider.ts  # ✅ Ready
touch apps/api/src/data/providers/runes-parser.ts       # 🚧 Manual
```

### 2. Hiro Provider Implementation
```typescript
// apps/api/src/data/providers/hiro.provider.ts
export class HiroProvider implements DataProvider {
  constructor(private apiKey?: string) {}
  
  async getOrdinals(address: string): Promise<OrdinalHolding[]> {
    const response = await fetch(
      `https://api.hiro.so/ordinals/v1/inscriptions?address=${address}`,
      { headers: this.getHeaders() }
    );
    
    const data = await response.json();
    return data.results.map(this.mapToOrdinalHolding);
  }
  
  async getWalletActivity(address: string): Promise<ActivityEvent[]> {
    // Implementation based on test results
    // ✅ This endpoint is confirmed working
  }
}
```

### 3. Runes Parser Implementation
```typescript
// apps/api/src/data/providers/runes-parser.ts
export class RunesParser {
  async getRunesFromAddress(address: string): Promise<RuneBalance[]> {
    // Step 1: Get transactions (confirmed working)
    const txs = await this.getAddressTransactions(address);
    
    // Step 2: Filter OP_RETURN transactions (confirmed 6/10 have them)
    const runesTxs = txs.filter(tx => this.hasOpReturn(tx));
    
    // Step 3: Parse Runes protocol data
    const runes = [];
    for (const tx of runesTxs) {
      const parsed = await this.parseRunesTransaction(tx);
      if (parsed) runes.push(...parsed);
    }
    
    return this.consolidateBalances(runes);
  }
}
```

### 4. Aura Scoring Adaptation
```typescript
// Modify aura scoring to handle missing Runes data gracefully
export class AuraScoringService {
  async calculateRHS(walletId: string, window: string): Promise<number> {
    const runeBalances = await this.getRuneBalances(walletId);
    
    // Handle case where Runes data is incomplete
    if (runeBalances.length === 0) {
      console.warn(`No Runes data for ${walletId}, using ordinals proxy`);
      // Use ordinals activity as temporary proxy for Runes activity
      return await this.calculateProxyRunesScore(walletId, window);
    }
    
    return this.calculateRunesHoldingScore(runeBalances);
  }
}
```

## 🔧 Technical Implementation

### Environment Variables Needed
```bash
# Add to .env
HIRO_API_KEY=your_hiro_api_key_optional
UNISAT_API_KEY=your_unisat_api_key_optional
BLOCKSTREAM_API_URL=https://blockstream.info/api
MEMPOOL_API_URL=https://mempool.space/api
```

### Quick Test Implementation
```typescript
// Create a simple service to test the working endpoints
export class QuickRunesTest {
  async testAddress(address: string) {
    const [ordinals, bitcoin, transactions] = await Promise.all([
      this.getOrderedOrdinals(address),    // ✅ Confirmed working  
      this.getBitcoinBalance(address),     // ✅ Confirmed working
      this.getOpReturnTransactions(address), // ✅ Confirmed working
    ]);
    
    return {
      ordinals: ordinals.length,
      bitcoin: bitcoin.balance,
      potentialRunes: transactions.filter(tx => tx.hasOpReturn).length,
    };
  }
}
```

## 📈 Monitoring & Alerting

### Track API Availability
```typescript
// Monitor when Runes APIs become available
export class APIMonitor {
  async checkRunesAPIs() {
    const providers = [
      'https://api.hiro.so/runes/v1/status',
      'https://open-api.unisat.io/v1/runes/status', 
      'https://api.ordinals.com/runes/status',
    ];
    
    for (const url of providers) {
      if (await this.isEndpointAvailable(url)) {
        // Alert: New Runes API available!
        await this.notifyNewRunesAPI(url);
      }
    }
  }
}
```

## 🎯 Success Metrics

**Phase 1 Success:**
- [ ] Ordinals data fully integrated (22 inscriptions confirmed for test address)
- [ ] Bitcoin balance tracking working
- [ ] Transaction history with OP_RETURN detection
- [ ] Basic Aura calculation with ordinals-only scoring

**Phase 2 Success:**
- [ ] Manual Runes parsing extracting data from OP_RETURN
- [ ] At least basic Runes balance detection
- [ ] Proxy scoring system working without full Runes data

**Phase 3 Success:**
- [ ] Full Runes API integration when available
- [ ] Complete Aura scoring with all components
- [ ] House assignment working with Runes data

## 🚦 Go-Live Strategy

**Immediate (This Week):**
1. Deploy with Ordinals + Bitcoin data (confirmed working)
2. Add "Runes data coming soon" messaging
3. Implement OP_RETURN detection as placeholder

**Short Term (2-4 weeks):**
1. Add manual Runes parsing
2. Update Aura scoring to use available data
3. Monitor for API provider Runes support

**Long Term (1-3 months):**
1. Integrate with first available Runes API
2. Full feature completion as specified in PRD
3. Advanced anti-gaming with complete dataset

This approach ensures the platform can launch immediately with most features working, while building toward complete Runes integration as the ecosystem matures.