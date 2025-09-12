'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useWalletStore } from '@/lib/wallet-store'
import { WalletConnectModal } from '@/components/wallet/wallet-connect-modal'
import { useWalletPersistence } from '@/hooks/use-wallet-persistence'
import { formatAddress } from '@/lib/utils'

export function Navigation() {
  const [showWalletModal, setShowWalletModal] = useState(false)
  const { isConnected, address, auraScore, guild, disconnect } = useWalletStore()
  const { isLoading } = useWalletPersistence()

  return (
    <nav className="bg-readable-dark backdrop-blur-md border-b border-rose-500/50 shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="text-2xl">🚂</div>
            <div>
              <h1 className="text-xl font-bold text-high-contrast">
                Platform <span className="bitcoin-gold">8<span className="vfrac" aria-label="seven fourths">7&#x2044;4</span></span>
              </h1>
              <p className="text-xs text-medium-contrast">Bitcoin Express</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/leaderboard" className="text-medium-contrast hover:text-high-contrast transition-colors">
              Leaderboards
            </Link>
            <Link href="/guilds" className="text-medium-contrast hover:text-high-contrast transition-colors">
              Guilds
            </Link>
            <Link href="/mages" className="text-medium-contrast hover:text-high-contrast transition-colors">
              Mages
            </Link>
            <Link href="/about" className="text-medium-contrast hover:text-high-contrast transition-colors">
              About
            </Link>
          </div>

          {/* Connect Button */}
          <div className="flex items-center gap-4">
            {isLoading ? (
              <div className="flex items-center gap-2 px-3 py-2 bg-readable-accent border border-rose-400/60 rounded-lg shadow-md">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse"></div>
                <span className="text-sm text-slate-400">Loading...</span>
              </div>
            ) : isConnected ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-2 bg-readable-accent border border-rose-400/60 rounded-lg shadow-md">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                  <span className="text-sm text-high-contrast">{formatAddress(address || '')}</span>
                  <span className="text-xs text-medium-contrast">⚡ {Math.round(auraScore / 1000) || 0}</span>
                  {guild && (
                    <span className="text-xs px-2 py-1 bg-rose-700/70 border border-rose-400/50 rounded text-high-contrast">
                      {guild}
                    </span>
                  )}
                </div>
                <Button 
                  variant="ghost"
                  size="sm"
                  onClick={disconnect}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </Button>
              </div>
            ) : (
              <Button 
                variant="outline" 
                className="border-rose-500 text-medium-contrast hover:bg-readable-accent hover:text-high-contrast shadow-md"
                onClick={() => setShowWalletModal(true)}
              >
                Connect Wallet
              </Button>
            )}
          </div>
        </div>
      </div>
      
      <WalletConnectModal 
        open={showWalletModal} 
        onOpenChange={setShowWalletModal} 
      />
    </nav>
  )
}