'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useWalletStore } from '@/lib/wallet-store'
import { socialApi } from '@/lib/api'

export function TwitterConnect() {
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { address, twitterLinked, linkTwitter } = useWalletStore()
  
  // Debug logging
  console.log('🔧 TwitterConnect Debug:', { address, twitterLinked })

  const handleTwitterConnect = async () => {
    if (!address) {
      setError('Please connect your wallet first')
      return
    }

    setConnecting(true)
    setError(null)

    try {
      // Get Twitter OAuth URL with wallet address
      const authData = await socialApi.getTwitterAuth(address)
      
      // Redirect to Twitter OAuth
      window.location.href = authData.authUrl
      
    } catch (error: any) {
      console.error('Twitter connection failed:', error)
      setError(error.message || 'Failed to connect to Twitter')
      setConnecting(false)
    }
  }

  const handleDisconnect = () => {
    linkTwitter(false)
  }

  if (!address) {
    return (
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            🐦 Twitter Integration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-300 mb-4">
            Connect your wallet first to link your Twitter account and boost your Mana score.
          </p>
          <Button disabled className="w-full">
            Connect Wallet Required
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          🐦 Twitter Integration
        </CardTitle>
      </CardHeader>
      <CardContent>
        {twitterLinked ? (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-green-400 font-semibold">Connected</span>
            </div>
            <p className="text-slate-300 mb-4">
              Your Twitter account is linked! This boosts your Mana score through social verification.
            </p>
            <Button 
              variant="outline" 
              onClick={handleDisconnect}
              className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              Disconnect Twitter
            </Button>
          </div>
        ) : (
          <div>
            <p className="text-slate-300 mb-4">
              Link your Twitter account to:
            </p>
            <ul className="text-sm text-slate-400 mb-4 space-y-1">
              <li>• Increase your Mana verification score (+2%)</li>
              <li>• Enable Mode B social ingest</li>
              <li>• Show your Twitter handle on leaderboards</li>
              <li>• Participate in community features</li>
            </ul>
            
            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}
            
            <Button 
              onClick={handleTwitterConnect}
              disabled={connecting}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white"
            >
              {connecting ? (
                <span>Connecting...</span>
              ) : (
                <span className="flex items-center gap-2">
                  🐦 Connect Twitter
                </span>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}