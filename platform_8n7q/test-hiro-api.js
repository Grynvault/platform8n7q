#!/usr/bin/env node

const https = require('https');

const TEST_ADDRESS = 'bc1pzwmykyjpc6ujyha0t9nmt7nlr8eqsgkt22w687faqrhku7edna9s7g0eyv';

// Hiro API endpoints for runes
const HIRO_BASE_URL = 'https://api.hiro.so';
const RUNES_BALANCE_ENDPOINT = `/ordinals/v1/runes/balances/${TEST_ADDRESS}`;

console.log('🧪 Testing Hiro API for Runes Balance');
console.log('=====================================');
console.log(`Address: ${TEST_ADDRESS}`);
console.log(`Endpoint: ${HIRO_BASE_URL}${RUNES_BALANCE_ENDPOINT}`);
console.log('');

function makeHttpsRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: jsonData
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: data
          });
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.end();
  });
}

async function testHiroRunesAPI() {
  try {
    console.log('📡 Making request to Hiro API...');
    
    const response = await makeHttpsRequest(`${HIRO_BASE_URL}${RUNES_BALANCE_ENDPOINT}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Platform874-Test/1.0.0'
      }
    });
    
    console.log(`Status Code: ${response.statusCode}`);
    console.log('');
    
    if (response.statusCode === 200) {
      console.log('✅ SUCCESS: API call successful');
      console.log('');
      console.log('📊 Runes Balance Data:');
      console.log(JSON.stringify(response.data, null, 2));
      
      // Parse and display runes if available
      if (response.data && response.data.results) {
        console.log('');
        console.log('🪙 Runes Summary:');
        console.log(`Total Runes: ${response.data.results.length}`);
        
        if (response.data.results.length > 0) {
          response.data.results.forEach((rune, index) => {
            console.log(`${index + 1}. ${rune.rune?.spaced_name || rune.rune?.name || 'Unknown'}`);
            console.log(`   Balance: ${rune.balance || '0'}`);
            console.log(`   Symbol: ${rune.rune?.symbol || 'N/A'}`);
            if (rune.rune?.id) {
              console.log(`   ID: ${rune.rune.id}`);
            }
            console.log('');
          });
        } else {
          console.log('No runes found for this address');
        }
      }
      
    } else {
      console.log('❌ ERROR: API call failed');
      console.log(`Response: ${JSON.stringify(response.data, null, 2)}`);
      
      if (response.statusCode === 404) {
        console.log('💡 This might mean:');
        console.log('   - Address has no runes balance');
        console.log('   - Address format is not recognized');
        console.log('   - Endpoint may have changed');
      } else if (response.statusCode === 429) {
        console.log('💡 Rate limited - try again later');
      } else if (response.statusCode >= 500) {
        console.log('💡 Server error - Hiro API may be experiencing issues');
      }
    }
    
  } catch (error) {
    console.error('❌ Network Error:', error.message);
    console.log('');
    console.log('💡 Possible issues:');
    console.log('   - No internet connection');
    console.log('   - Hiro API is down');
    console.log('   - DNS resolution failed');
  }
}

// Also test the general runes endpoint to see API structure
async function testRunesEndpoints() {
  console.log('');
  console.log('🔍 Testing additional Runes endpoints...');
  console.log('==========================================');
  
  const endpoints = [
    '/ordinals/v1/runes',
    `/ordinals/v1/runes/balances/${TEST_ADDRESS}`,
    '/ordinals/v1/runes/market'
  ];
  
  for (const endpoint of endpoints) {
    try {
      console.log(`\n📡 Testing: ${endpoint}`);
      const response = await makeHttpsRequest(`${HIRO_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Platform874-Test/1.0.0'
        }
      });
      
      console.log(`Status: ${response.statusCode}`);
      
      if (response.statusCode === 200) {
        console.log('✅ Available');
        // Show just the structure, not all data
        if (typeof response.data === 'object' && response.data !== null) {
          console.log(`Keys: ${Object.keys(response.data).join(', ')}`);
          if (response.data.results && Array.isArray(response.data.results)) {
            console.log(`Results count: ${response.data.results.length}`);
          }
        }
      } else {
        console.log(`❌ Status ${response.statusCode}`);
      }
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }
  }
}

// Main execution
async function main() {
  await testHiroRunesAPI();
  await testRunesEndpoints();
  
  console.log('');
  console.log('🏁 Test completed!');
  console.log('');
  console.log('💡 Next steps:');
  console.log('   1. If successful, integrate into the main application');
  console.log('   2. Add API key if required for higher rate limits');
  console.log('   3. Implement error handling and retries');
  console.log('   4. Test with multiple addresses');
}

// Handle command line arguments
if (process.argv.length > 2) {
  const customAddress = process.argv[2];
  console.log(`Using custom address: ${customAddress}`);
  // You could modify the script to use the custom address
}

main().catch(console.error);