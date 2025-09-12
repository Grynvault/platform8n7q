'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/layout/navigation'
import { useWalletStore } from '@/lib/wallet-store'
import { TwitterConnect } from '@/components/social/twitter-connect'

export default function HomePage() {
  const { isConnected } = useWalletStore()

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-rose-950 to-purple-950 relative">
      {/* Train Station Platform Overlay */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: `
            url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M0 50h100M50 0v100M20 20h60M20 80h60M80 20v60M20 20v60'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E"),
            linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.1) 50%, transparent 100%)
          `,
        }}
      >
        {/* Railway tracks at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="h-3 bg-gradient-to-r from-transparent via-rose-600/30 to-transparent mb-2"></div>
          <div className="h-2 bg-gradient-to-r from-transparent via-rose-700/20 to-transparent mb-1"></div>
          <div className="h-1 bg-gradient-to-r from-transparent via-rose-800/40 to-transparent"></div>
        </div>
        
        {/* Platform edge highlighting */}
        <div className="absolute inset-x-0 bottom-10 h-px bg-gradient-to-r from-transparent via-yellow-500/20 to-transparent"></div>
      </div>

      <Navigation />
      
      {/* Hero Section - Simplified Rail Platform Design */}
      <section className="relative py-32 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          {/* Platform Sign */}
          <div className="mb-12">
            <h1 className="text-7xl font-bold text-high-contrast mb-6 tracking-tight">
              Platform{' '}
              <span className="bitcoin-gold">8<span className="vfrac" aria-label="seven fourths">7&#x2044;4</span></span>
            </h1>
            <p className="text-2xl text-medium-contrast mb-12 max-w-3xl mx-auto leading-relaxed">
              All aboard the Bitcoin Express! Travel to guilds, pickup contracts, slay your demons, and unleash your mana to earn Bitcoin based on your <span className="bitcoin-gold font-bold">Runes + Ordinals + radFi</span> on-chain activity.
            </p>
          </div>

          {/* Railway Lines - Centered Design */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto mb-16">
            {/* Line 0 to Slythermere (Socials) */}
            <Card className="bg-black/30 backdrop-blur-sm border border-purple-600/50 hover:border-purple-400/70 transition-all duration-300 hover:scale-105 shadow-2xl group">
              <CardContent className="p-8 text-center">
                <div className="text-5xl mb-4 group-hover:animate-bounce">🐍</div>
                <h3 className="text-2xl font-bold bitcoin-gold mb-2">Slythermere</h3>
                <p className="text-sm text-purple-300">Line 0</p>
                <div className="text-sm text-medium-contrast mt-2 h-10 flex items-center justify-center">
                  <div className="text-center">
                    <div>Social Evangelists &</div>
                    <div>Community Growth</div>
                  </div>
                </div>
                <div className="mt-6 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent rounded-full"></div>
              </CardContent>
            </Card>

            {/* Line 4 to Humberpuff (RadFi) */}
            <Card className="bg-black/30 backdrop-blur-sm border border-yellow-600/50 hover:border-yellow-400/70 transition-all duration-300 hover:scale-105 shadow-2xl group">
              <CardContent className="p-8 text-center">
                <div className="text-5xl mb-4 group-hover:animate-bounce">🍯</div>
                <h3 className="text-2xl font-bold bitcoin-gold mb-2">Humberpuff</h3>
                <p className="text-sm text-yellow-300">Line 4</p>
                <div className="text-sm text-medium-contrast mt-2 h-10 flex items-center justify-center">
                  <div className="text-center">
                    <div>RadFi Masters &</div>
                    <div>Yield Optimization</div>
                  </div>
                </div>
                <div className="mt-6 h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent rounded-full"></div>
              </CardContent>
            </Card>

            {/* Line 8 to Ravencourt (Ordinals) */}
            <Card className="bg-black/30 backdrop-blur-sm border border-blue-600/50 hover:border-blue-400/70 transition-all duration-300 hover:scale-105 shadow-2xl group">
              <CardContent className="p-8 text-center">
                <div className="text-5xl mb-4 group-hover:animate-bounce">🦅</div>
                <h3 className="text-2xl font-bold bitcoin-gold mb-2">Ravencourt</h3>
                <p className="text-sm text-blue-300">Line 8</p>
                <div className="text-sm text-medium-contrast mt-2 h-10 flex items-center justify-center">
                  <div className="text-center">
                    <div>Ordinal Collectors &</div>
                    <div>Ancient Wisdom</div>
                  </div>
                </div>
                <div className="mt-6 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent rounded-full"></div>
              </CardContent>
            </Card>

            {/* Line 1 to Gryvenmoor (Grynvault) */}
            <Card className="bg-black/30 backdrop-blur-sm border border-red-600/50 hover:border-red-400/70 transition-all duration-300 hover:scale-105 shadow-2xl group">
              <CardContent className="p-8 text-center">
                <div className="text-5xl mb-4 group-hover:animate-bounce">🏰</div>
                <h3 className="text-2xl font-bold bitcoin-gold mb-2">Gryvenmoor</h3>
                <p className="text-sm text-red-300">Line 1</p>
                <div className="text-sm text-medium-contrast mt-2 h-10 flex items-center justify-center">
                  <div className="text-center">
                    <div>Grynvault Masters &</div>
                    <div>Product Innovation</div>
                  </div>
                </div>
                <div className="mt-6 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent rounded-full"></div>
              </CardContent>
            </Card>
          </div>

          {/* Connection Section - Wallet & Social */}
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-8 border border-rose-500/30 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-4xl mb-4">🚂</div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Ready to Begin Your Journey?
              </h3>
              <p className="text-medium-contrast mb-6">
                Connect your wallet to board the Bitcoin Express and discover which guild awaits you.
              </p>
              {!isConnected ? (
                <p className="text-sm text-rose-300 mb-6">
                  ↑ Use the Connect Wallet button in the navigation above
                </p>
              ) : (
                <div className="text-emerald-400 mb-6">
                  ✓ Welcome aboard! Your journey has begun.
                </div>
              )}
              
              {/* Twitter Connection */}
              <div className="pt-6 border-t border-rose-500/30">
                <div className="text-2xl mb-2">𝕏</div>
                <h4 className="text-lg font-semibold text-white mb-3">
                  Connect to the Social Express
                </h4>
                <p className="text-sm text-medium-contrast mb-4">
                  Link your X account for bonus mana and exclusive conductor privileges.
                </p>
                <TwitterConnect />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}