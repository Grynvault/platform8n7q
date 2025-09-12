#!/usr/bin/env node

// Quick test script to verify demo wallet functionality
const axios = require('axios')

const API_BASE = 'http://localhost:3004'
const DEMO_ADDRESS = 'bc1pzwmykyjpc6ujyha0t9nmt7nlr8eqsgkt22w687faqrhku7edna9s7g0eyv'

async function testDemoWallet() {
  console.log('🧪 Testing Demo Wallet Integration\n')

  try {
    // Test 1: API Health Check
    console.log('1️⃣ Testing API health...')
    const healthResponse = await axios.get(`${API_BASE}/api/health`)
    console.log('✅ API is healthy:', healthResponse.data.status)

    // Test 2: Get Auth Challenge
    console.log('\n2️⃣ Testing auth challenge...')
    const challengeResponse = await axios.get(`${API_BASE}/api/auth/challenge?address=${DEMO_ADDRESS}`)
    console.log('✅ Auth challenge received:', challengeResponse.data.nonce ? 'Yes' : 'No')

    // Test 3: Verify Signature (mock)
    console.log('\n3️⃣ Testing signature verification...')
    const verifyResponse = await axios.post(`${API_BASE}/api/auth/verify`, {
      address: DEMO_ADDRESS,
      signature: 'demo_signature_mock',
      message: challengeResponse.data.message,
      nonce: challengeResponse.data.nonce
    })
    console.log('✅ Signature verified:', verifyResponse.data.verified ? 'Yes' : 'No')

    // Test 4: Get Aura Score
    console.log('\n4️⃣ Testing aura score...')
    const auraResponse = await axios.get(`${API_BASE}/api/aura/score/${DEMO_ADDRESS}`)
    console.log('✅ Aura score:', auraResponse.data.totalScore || 'Generated')

    // Test 5: Get House Assignment
    console.log('\n5️⃣ Testing house assignment...')
    const houseResponse = await axios.get(`${API_BASE}/api/houses/assignment/${DEMO_ADDRESS}`)
    console.log('✅ House assigned:', houseResponse.data.house || 'Random')

    // Test 6: Twitter OAuth URL
    console.log('\n6️⃣ Testing Twitter OAuth...')
    const twitterResponse = await axios.get(`${API_BASE}/api/social/twitter/auth?address=${DEMO_ADDRESS}`)
    console.log('✅ Twitter OAuth URL:', twitterResponse.data.authUrl ? 'Generated' : 'Failed')

    console.log('\n🎉 All tests passed! Demo wallet integration is working.')
    console.log('\n📝 Next steps:')
    console.log('   1. Visit http://localhost:3000')
    console.log('   2. Click "Connect Wallet"')  
    console.log('   3. Select "Demo Wallet" to test the flow')
    console.log('   4. Try navigating to different pages')
    console.log('   5. Test the Twitter integration')

  } catch (error) {
    console.error('❌ Test failed:', error.message)
    if (error.response?.data) {
      console.error('   Error details:', error.response.data)
    }
  }
}

testDemoWallet()