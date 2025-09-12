#!/usr/bin/env node

const TEST_ADDRESS = 'bc1pzwmykyjpc6ujyha0t9nmt7nlr8eqsgkt22w687faqrhku7edna9s7g0eyv';

console.log('🧪 Testing Multiple Bitcoin APIs for Runes Data');
console.log('===============================================');
console.log(`Test Address: ${TEST_ADDRESS}`);
console.log('');

async function testAPI(name, url, expectedFields = []) {
  console.log(`📡 Testing ${name}:`);
  console.log(`   URL: ${url}`);
  
  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Platform874-Test/1.0.0'
      }
    });

    console.log(`   Status: ${response.status} ${response.statusText}`);

    if (response.ok) {
      const data = await response.json();
      console.log('   ✅ SUCCESS');
      
      // Check for expected fields
      if (expectedFields.length > 0) {
        const hasExpectedFields = expectedFields.some(field => 
          JSON.stringify(data).toLowerCase().includes(field.toLowerCase())
        );
        if (hasExpectedFields) {
          console.log(`   🎯 Contains expected data (${expectedFields.join(', ')})`);
        }
      }
      
      // Show structure
      if (typeof data === 'object' && data !== null) {
        const keys = Object.keys(data);
        console.log(`   📊 Response keys: ${keys.join(', ')}`);
        
        // If it's a results array, show count
        if (data.results && Array.isArray(data.results)) {
          console.log(`   📝 Results count: ${data.results.length}`);
          if (data.results.length > 0) {
            const firstResult = data.results[0];
            if (typeof firstResult === 'object') {
              console.log(`   🔍 First result keys: ${Object.keys(firstResult).join(', ')}`);
            }
          }
        }
        
        // Show a sample of the data
        const jsonStr = JSON.stringify(data, null, 2);
        if (jsonStr.length > 500) {
          console.log(`   📄 Sample data: ${jsonStr.substring(0, 500)}...`);
        } else {
          console.log(`   📄 Data: ${jsonStr}`);
        }
      }
      
      return { success: true, data };
    } else {
      console.log(`   ❌ FAILED - ${response.status}`);
      const text = await response.text();
      console.log(`   📄 Error: ${text.substring(0, 200)}${text.length > 200 ? '...' : ''}`);
      return { success: false, status: response.status };
    }
  } catch (error) {
    console.log(`   ❌ ERROR: ${error.message}`);
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('🔍 Testing different Bitcoin API providers for Runes data...\n');

  const tests = [
    // Hiro API variations
    {
      name: 'Hiro - Ordinals API',
      url: 'https://api.hiro.so/ordinals/v1/',
      expectedFields: ['results']
    },
    {
      name: 'Hiro - Address Ordinals',
      url: `https://api.hiro.so/ordinals/v1/inscriptions?address=${TEST_ADDRESS}`,
      expectedFields: ['results', 'inscriptions']
    },
    {
      name: 'Hiro - BTC Address',
      url: `https://api.hiro.so/extended/v1/address/${TEST_ADDRESS}`,
      expectedFields: ['balance']
    },

    // UniSat API
    {
      name: 'UniSat - Address Info', 
      url: `https://open-api.unisat.io/v1/indexer/address/${TEST_ADDRESS}/balance`,
      expectedFields: ['balance']
    },
    {
      name: 'UniSat - BRC20',
      url: `https://open-api.unisat.io/v1/indexer/address/${TEST_ADDRESS}/brc20-summary`,
      expectedFields: ['brc20']
    },
    {
      name: 'UniSat - Runes (attempt)',
      url: `https://open-api.unisat.io/v1/indexer/address/${TEST_ADDRESS}/runes-balance`,
      expectedFields: ['runes']
    },
    {
      name: 'UniSat - Inscriptions',
      url: `https://open-api.unisat.io/v1/indexer/address/${TEST_ADDRESS}/inscription-utxo`,
      expectedFields: ['inscription']
    },

    // Ordiscan
    {
      name: 'Ordiscan - Address',
      url: `https://ordiscan.com/api/address/${TEST_ADDRESS}`,
      expectedFields: ['address', 'balance']
    },
    
    // OrdinalHub
    {
      name: 'OrdinalHub - Address',
      url: `https://api.ordinalhub.com/address/${TEST_ADDRESS}`,
      expectedFields: ['inscriptions']
    },

    // Magic Eden (different approaches)
    {
      name: 'Magic Eden - Wallet',
      url: `https://api-mainnet.magiceden.dev/v2/ord/btc/wallet/${TEST_ADDRESS}`,
      expectedFields: ['inscriptions']
    },

    // Try some Runes-specific endpoints that might exist
    {
      name: 'Generic Runes API Test 1',
      url: `https://api.hiro.so/runes/v1/address/${TEST_ADDRESS}/balance`,
      expectedFields: ['runes']
    },
    {
      name: 'Generic Runes API Test 2', 
      url: `https://open-api.unisat.io/v2/indexer/address/${TEST_ADDRESS}/runes`,
      expectedFields: ['runes']
    },
  ];

  let successCount = 0;
  const workingAPIs = [];

  for (const test of tests) {
    const result = await testAPI(test.name, test.url, test.expectedFields);
    if (result.success) {
      successCount++;
      workingAPIs.push({
        name: test.name,
        url: test.url,
        data: result.data
      });
    }
    console.log(''); // spacing
    
    // Small delay to respect rate limits
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log('📊 SUMMARY');
  console.log('==========');
  console.log(`✅ Working APIs: ${successCount}/${tests.length}`);
  console.log('');

  if (workingAPIs.length > 0) {
    console.log('🎯 Working endpoints:');
    workingAPIs.forEach((api, index) => {
      console.log(`${index + 1}. ${api.name}`);
      console.log(`   ${api.url}`);
    });
    console.log('');
  }

  // Provide guidance based on results
  console.log('💡 RECOMMENDATIONS');
  console.log('==================');
  
  if (workingAPIs.length === 0) {
    console.log('❌ No APIs returned successful responses');
    console.log('   Possible reasons:');
    console.log('   - Address has no activity on these services');
    console.log('   - APIs require authentication/API keys');
    console.log('   - Runes support is not yet available in these APIs');
    console.log('   - Need to try different endpoint formats');
  } else {
    console.log('✅ Found working APIs! Next steps:');
    console.log('   1. Add API keys where required for higher rate limits');
    console.log('   2. Implement proper error handling and retries');
    console.log('   3. Parse the response data to extract runes information');
    console.log('   4. Set up fallback chain: primary → secondary → tertiary');
  }
  
  console.log('\n🔑 For production implementation:');
  console.log('   - Store API keys in environment variables');
  console.log('   - Implement exponential backoff for rate limits');
  console.log('   - Cache responses to reduce API calls');
  console.log('   - Monitor API health and switch providers if needed');
  
  console.log('\n📚 Resources:');
  console.log('   - Hiro API Docs: https://docs.hiro.so/');
  console.log('   - UniSat API Docs: https://docs.unisat.io/');
  console.log('   - Ordiscan API Docs: https://ordiscan.com/docs');
}

main().catch(console.error);