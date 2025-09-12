#!/usr/bin/env node

const TEST_ADDRESS = 'bc1pzwmykyjpc6ujyha0t9nmt7nlr8eqsgkt22w687faqrhku7edna9s7g0eyv';

console.log('🪙 Focused Runes API Testing');
console.log('============================');
console.log(`Address: ${TEST_ADDRESS}`);
console.log('');

async function testRunesEndpoints() {
  // Based on the results, let's try to find runes data through different approaches
  
  console.log('📡 Strategy 1: Check if UniSat has any runes endpoints with API key...');
  
  // UniSat might have runes support but require API key
  const unisatEndpoints = [
    `https://open-api.unisat.io/v1/indexer/address/${TEST_ADDRESS}/runes`,
    `https://open-api.unisat.io/v1/indexer/runes/address/${TEST_ADDRESS}`,
    `https://open-api.unisat.io/v1/indexer/address/${TEST_ADDRESS}/brc20-runes`,
    `https://open-api.unisat.io/v2/indexer/address/${TEST_ADDRESS}/runes-balance`,
  ];

  for (const url of unisatEndpoints) {
    console.log(`\n🔍 Testing: ${url.split('/').slice(-2).join('/')}`);
    try {
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Platform874-Test/1.0.0',
          // Note: In production you'd add: 'Authorization': `Bearer ${UNISAT_API_KEY}`
        }
      });

      console.log(`   Status: ${response.status}`);
      
      if (response.status === 401) {
        console.log('   🔐 Requires API key - endpoint might exist');
      } else if (response.status === 200) {
        const data = await response.json();
        console.log('   ✅ SUCCESS!');
        console.log('   📊 Data:', JSON.stringify(data, null, 2));
      } else {
        const text = await response.text();
        console.log(`   ❌ ${response.status}: ${text.substring(0, 100)}`);
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }

  console.log('\n📡 Strategy 2: Check Bitcoin explorers that might have Runes...');
  
  // Try some Bitcoin explorers that might have runes data
  const explorerEndpoints = [
    `https://mempool.space/api/address/${TEST_ADDRESS}`,
    `https://blockstream.info/api/address/${TEST_ADDRESS}`,
    `https://api.blockcypher.com/v1/btc/main/addrs/${TEST_ADDRESS}`,
  ];

  for (const url of explorerEndpoints) {
    console.log(`\n🔍 Testing: ${url.split('/')[2]}`);
    try {
      const response = await fetch(url);
      console.log(`   Status: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('   ✅ Basic address data available');
        
        // Look for any runes-related fields
        const jsonStr = JSON.stringify(data).toLowerCase();
        if (jsonStr.includes('rune')) {
          console.log('   🎯 Contains "rune" references!');
          console.log('   📊 Data:', JSON.stringify(data, null, 2));
        } else {
          console.log('   📝 No runes data, but address is valid');
          console.log(`   💰 Sample: ${JSON.stringify(data, null, 2).substring(0, 200)}...`);
        }
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }

  console.log('\n📡 Strategy 3: Test specialized Runes APIs...');
  
  // Try some newer APIs that might specialize in runes
  const runesSpecialized = [
    'https://api.runestone.com/api/v1/runes',
    'https://runes-api.ordinals.com/address/' + TEST_ADDRESS,
    'https://api.ord.io/runes/' + TEST_ADDRESS,
    'https://runealpha.xyz/api/address/' + TEST_ADDRESS,
  ];

  for (const url of runesSpecialized) {
    console.log(`\n🔍 Testing: ${url.split('/')[2]}`);
    try {
      const response = await fetch(url);
      console.log(`   Status: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('   ✅ SUCCESS!');
        console.log('   📊 Data:', JSON.stringify(data, null, 2));
      } else if (response.status === 404) {
        console.log('   📭 API not found - might not exist yet');
      }
    } catch (error) {
      // Expected for non-existent APIs
      console.log(`   📭 API not accessible`);
    }
  }
}

async function analyzeExistingData() {
  console.log('\n📊 Analyzing existing working APIs for Runes clues...');
  console.log('=====================================================');

  // Let's look at the Hiro ordinals data more carefully for runes
  try {
    console.log('🔍 Deep dive into Hiro Ordinals data...');
    
    const response = await fetch(`https://api.hiro.so/ordinals/v1/inscriptions?address=${TEST_ADDRESS}&limit=5`);
    const data = await response.json();
    
    console.log(`Found ${data.total} inscriptions for this address`);
    
    if (data.results && data.results.length > 0) {
      console.log('\n🧐 Checking inscriptions for Runes protocols...');
      
      for (let i = 0; i < Math.min(5, data.results.length); i++) {
        const inscription = data.results[i];
        console.log(`\nInscription ${i + 1}:`);
        console.log(`   ID: ${inscription.id}`);
        console.log(`   Number: ${inscription.number}`);
        console.log(`   Content Type: ${inscription.content_type}`);
        console.log(`   Meta Protocol: ${inscription.meta_protocol || 'None'}`);
        
        // Check for runes-related metadata
        if (inscription.meta_protocol) {
          console.log(`   🎯 Has meta protocol: ${inscription.meta_protocol}`);
        }
        
        // Try to fetch the content to see if it's runes-related
        if (inscription.id && inscription.content_type) {
          try {
            const contentUrl = `https://api.hiro.so/ordinals/v1/inscriptions/${inscription.id}/content`;
            const contentResponse = await fetch(contentUrl);
            
            if (contentResponse.ok) {
              const contentText = await contentResponse.text();
              
              if (contentText.toLowerCase().includes('rune') || 
                  contentText.toLowerCase().includes('protocol') ||
                  contentText.includes('{"p":') ||
                  contentText.includes('"op":')) {
                console.log('   🪙 POTENTIAL RUNES CONTENT FOUND!');
                console.log(`   📄 Content: ${contentText.substring(0, 200)}...`);
              } else {
                console.log(`   📄 Content type: ${inscription.content_type} (${contentText.length} chars)`);
              }
            }
          } catch (e) {
            console.log('   📄 Content not readable');
          }
        }
      }
    }
  } catch (error) {
    console.log(`❌ Error analyzing Hiro data: ${error.message}`);
  }
}

async function checkRunesProtocolSupport() {
  console.log('\n🔬 Checking for Runes Protocol Support...');
  console.log('==========================================');
  
  console.log('💡 Runes Protocol Background:');
  console.log('   - Launched April 20, 2024 (Bitcoin halving)');
  console.log('   - Created by Casey Rodarmor (Ordinals creator)');
  console.log('   - Uses OP_RETURN transactions');
  console.log('   - Rune names are encoded using Base26');
  console.log('');
  
  // Check if we can find any runes transactions for this address
  try {
    console.log('🔍 Looking for OP_RETURN transactions (Runes protocol)...');
    
    // Try to get transaction history from a basic API
    const response = await fetch(`https://blockstream.info/api/address/${TEST_ADDRESS}/txs`);
    
    if (response.ok) {
      const txs = await response.json();
      console.log(`   📊 Found ${txs.length} transactions for address`);
      
      let runesLikeTxs = 0;
      for (const tx of txs.slice(0, 10)) { // Check first 10 txs
        // Look for OP_RETURN outputs which Runes uses
        const hasOpReturn = tx.vout.some(output => 
          output.scriptpubkey_type === 'op_return' || 
          (output.scriptpubkey && output.scriptpubkey.startsWith('6a')) // OP_RETURN hex prefix
        );
        
        if (hasOpReturn) {
          runesLikeTxs++;
          console.log(`   🎯 TX ${tx.txid.substring(0, 16)}... has OP_RETURN (possible Runes)`);
        }
      }
      
      console.log(`   📈 Found ${runesLikeTxs} transactions with OP_RETURN out of ${Math.min(10, txs.length)} checked`);
      
      if (runesLikeTxs > 0) {
        console.log('   💡 This address might have Runes activity!');
        console.log('   🔧 Next: Need specialized Runes parser to decode OP_RETURN data');
      }
    }
  } catch (error) {
    console.log(`   ❌ Error checking transactions: ${error.message}`);
  }
}

async function main() {
  await testRunesEndpoints();
  await analyzeExistingData();
  await checkRunesProtocolSupport();
  
  console.log('\n🏁 FINAL RECOMMENDATIONS');
  console.log('========================');
  console.log('');
  console.log('📋 Current State:');
  console.log('   ✅ Hiro: Ordinals/Inscriptions data available');
  console.log('   ✅ UniSat: Basic balance data available');
  console.log('   ❌ Runes: No direct API support found yet');
  console.log('');
  console.log('🚀 Implementation Strategy:');
  console.log('   1. Use Hiro for Ordinals data (confirmed working)');
  console.log('   2. Use UniSat for basic Bitcoin data (confirmed working)');
  console.log('   3. For Runes: Parse OP_RETURN transactions manually');
  console.log('   4. OR: Wait for API providers to add Runes support');
  console.log('   5. OR: Use specialized Runes indexers when available');
  console.log('');
  console.log('💡 Development Approach:');
  console.log('   - Start with Ordinals integration (data available now)');
  console.log('   - Add Runes placeholder with manual parsing');
  console.log('   - Monitor API providers for Runes endpoint releases');
  console.log('   - Consider running own Runes indexer if needed');
  console.log('');
  console.log('📚 Resources:');
  console.log('   - Runes Protocol: https://docs.ordinals.com/runes.html');
  console.log('   - Casey\'s Runes Repo: https://github.com/ordinals/ord');
  console.log('   - Runes Specification: https://github.com/ordinals/ord/blob/master/docs/src/runes.md');
}

main().catch(console.error);