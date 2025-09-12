#!/usr/bin/env node

// Alternative version using fetch (Node 18+)
const TEST_ADDRESS = 'bc1pzwmykyjpc6ujyha0t9nmt7nlr8eqsgkt22w687faqrhku7edna9s7g0eyv';

console.log('🧪 Testing Hiro API for Runes Balance (Fetch Version)');
console.log('====================================================');
console.log(`Address: ${TEST_ADDRESS}`);
console.log('');

async function testHiroAPI() {
  const endpoints = [
    // Try different possible endpoints
    `https://api.hiro.so/ordinals/v1/runes/balances/${TEST_ADDRESS}`,
    `https://api.hiro.so/ordinals/v1/runes/holders/${TEST_ADDRESS}`,
    `https://api.mainnet.hiro.so/ordinals/v1/runes/balances/${TEST_ADDRESS}`,
    `https://api.hiro.so/extended/v1/address/${TEST_ADDRESS}/runes`,
  ];

  for (const [index, url] of endpoints.entries()) {
    console.log(`\n📡 Test ${index + 1}: ${url.split('/').pop()}`);
    console.log(`Full URL: ${url}`);
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Platform874-Test/1.0.0'
        }
      });

      console.log(`Status: ${response.status} ${response.statusText}`);
      console.log(`Headers: ${JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2)}`);

      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (response.ok) {
        console.log('✅ SUCCESS');
        console.log('Response:', JSON.stringify(data, null, 2));
        
        // If this is runes balance data, parse it
        if (data && typeof data === 'object') {
          if (data.results && Array.isArray(data.results)) {
            console.log(`\n🪙 Found ${data.results.length} runes:`);
            data.results.forEach((rune, i) => {
              console.log(`  ${i + 1}. ${rune.rune?.spaced_name || rune.rune?.name || 'Unknown Rune'}`);
              console.log(`     Balance: ${rune.balance || '0'}`);
              console.log(`     Symbol: ${rune.rune?.symbol || 'N/A'}`);
            });
          } else if (data.error) {
            console.log(`❌ API Error: ${data.error}`);
          }
        }
        
        // If we got success, we can stop testing other endpoints
        if (response.status === 200 && data) {
          console.log('\n🎉 Found working endpoint!');
          break;
        }
        
      } else {
        console.log('❌ FAILED');
        console.log('Response:', typeof data === 'string' ? data : JSON.stringify(data, null, 2));
        
        if (response.status === 404) {
          console.log('💡 404 - Endpoint not found or no data for this address');
        } else if (response.status === 429) {
          console.log('💡 429 - Rate limited');
        } else if (response.status >= 500) {
          console.log('💡 Server error');
        }
      }

    } catch (error) {
      console.log(`❌ ERROR: ${error.message}`);
    }
    
    console.log('-'.repeat(50));
  }
}

// Test general runes API to understand structure
async function testGeneralRunesAPI() {
  console.log('\n🔍 Testing general Runes API endpoints...');
  console.log('==========================================');
  
  const generalEndpoints = [
    'https://api.hiro.so/ordinals/v1/runes',
    'https://api.hiro.so/ordinals/v1/runes?limit=5',
    'https://api.mainnet.hiro.so/ordinals/v1/runes?limit=5',
  ];
  
  for (const url of generalEndpoints) {
    console.log(`\n📡 Testing: ${url}`);
    
    try {
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Platform874-Test/1.0.0'
        }
      });
      
      console.log(`Status: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ SUCCESS - API is working');
        
        if (data.results && Array.isArray(data.results)) {
          console.log(`📊 Sample runes available (showing ${Math.min(3, data.results.length)}):`);
          data.results.slice(0, 3).forEach((rune, i) => {
            console.log(`  ${i + 1}. ${rune.spaced_name || rune.name || rune.id}`);
            if (rune.symbol) console.log(`     Symbol: ${rune.symbol}`);
            if (rune.holders) console.log(`     Holders: ${rune.holders}`);
          });
          
          // This tells us the API is working and structure
          console.log('\n✅ Runes API is functional - now testing balance endpoint makes sense');
          break;
        }
      } else {
        console.log(`❌ Status ${response.status}`);
      }
      
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }
  }
}

async function main() {
  await testGeneralRunesAPI();
  await testHiroAPI();
  
  console.log('\n🏁 Test completed!');
  console.log('\n📋 Summary:');
  console.log('   - This test tries multiple Hiro API endpoints');
  console.log('   - Shows response structure and status codes');
  console.log('   - Helps identify the correct endpoint format');
  console.log('\n🔑 To use in production:');
  console.log('   - Add API key to headers if you have one');
  console.log('   - Implement proper error handling');
  console.log('   - Add retry logic with exponential backoff');
  console.log('   - Cache responses to reduce API calls');
}

// Check Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 18) {
  console.error('❌ This script requires Node.js 18+ for fetch support');
  console.log('💡 Use "test-hiro-api.js" instead for older Node.js versions');
  process.exit(1);
}

main().catch(console.error);