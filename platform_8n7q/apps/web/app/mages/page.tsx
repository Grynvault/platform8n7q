'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/layout/navigation'
import { RecentMages } from '@/components/mages/recent-mages'
import { leaderboardApi, auraApi } from '@/lib/api'
import { useWalletStore } from '@/lib/wallet-store'
import { formatAddress, getGuildColor } from '@/lib/utils'

interface MageProfile {
  address: string
  handle: string
  guild: string
  auraScore: number
  alkanesCount: number
  joinedAt: string
  lastActive: string
  twitterHandle?: string
  verified: boolean
  stats: {
    runesHoldings: number
    ordinalHoldings: number
    totalTransactions: number
    uniqueCounterparties: number
    accountAge: number
  }
}

export default function MagesPage() {
  const [featuredMages, setFeaturedMages] = useState<any[]>([])
  const [myProfile, setMyProfile] = useState<MageProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const { address, isConnected } = useWalletStore()

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        // Fetch top mages for featured section
        const leaderboardData = await leaderboardApi.getTop('all', 10)
        setFeaturedMages(leaderboardData.mages || [])

        // If user is connected, fetch their profile
        if (isConnected && address) {
          try {
            const auraData = await auraApi.getScore(address)
            // Mock profile data - in real app this would come from API
            setMyProfile({
              address: address,
              handle: `mage_${address.slice(-4)}`,
              guild: auraData.guild || 'humberpuff',
              auraScore: auraData.totalScore || 0,
              alkanesCount: Math.floor(Math.random() * 25) + 5, // 5-30 alkanes
              joinedAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
              lastActive: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
              verified: true,
              stats: {
                runesHoldings: Math.floor(Math.random() * 50) + 10,
                ordinalHoldings: Math.floor(Math.random() * 200) + 50,
                totalTransactions: Math.floor(Math.random() * 1000) + 100,
                uniqueCounterparties: Math.floor(Math.random() * 100) + 20,
                accountAge: Math.floor(Math.random() * 365) + 30
              }
            })
          } catch (error) {
            console.warn('Could not fetch user profile:', error)
          }
        }
      } catch (error) {
        console.error('Failed to fetch mages data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [isConnected, address])

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-rose-950 to-purple-950">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-high-contrast mb-4">Mage Profiles</h1>
          <p className="text-medium-contrast text-xl max-w-4xl mx-auto">
            Meet the mages of the GRYN Guild Network. Each mage has a unique on-chain signature 
            that determines their guild, power level, and specialization bonuses.
          </p>
        </div>

        {/* My Profile Section */}
        {isConnected && myProfile && (
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-high-contrast mb-8 text-center">Your Mage Profile</h2>
            <Card className="bg-readable-dark border-rose-600/30 max-w-4xl mx-auto shadow-lg">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row gap-8">
                  {/* Profile Avatar & Basic Info */}
                  <div className="flex flex-col items-center md:items-start">
                    <div className="w-24 h-24 bg-slate-600 rounded-full flex items-center justify-center mb-4">
                      <span className="text-4xl">🧙‍♂️</span>
                    </div>
                    <div className="text-center md:text-left">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-2xl font-bold text-high-contrast">{myProfile.handle}</h3>
                        {myProfile.verified && <span className="text-blue-400">✓</span>}
                      </div>
                      <div className="text-medium-contrast mb-2">{formatAddress(myProfile.address)}</div>
                      <div className={`font-semibold ${getGuildColor(myProfile.guild)} mb-2`}>
                        Guild {myProfile.guild.charAt(0).toUpperCase() + myProfile.guild.slice(1)}
                      </div>
                      {myProfile.twitterHandle && (
                        <div className="text-blue-400">@{myProfile.twitterHandle}</div>
                      )}
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white mb-1">
                        {myProfile.auraScore.toLocaleString()}
                      </div>
                      <div className="text-sm text-slate-400">Total Mana</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white mb-1">
                        {myProfile.alkanesCount}
                      </div>
                      <div className="text-sm text-slate-400">Alkanes</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white mb-1">
                        {myProfile.stats.runesHoldings}
                      </div>
                      <div className="text-sm text-slate-400">Runes</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white mb-1">
                        {myProfile.stats.ordinalHoldings}
                      </div>
                      <div className="text-sm text-slate-400">Ordinals</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white mb-1">
                        {myProfile.stats.totalTransactions}
                      </div>
                      <div className="text-sm text-slate-400">Transactions</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white mb-1">
                        {myProfile.stats.accountAge}
                      </div>
                      <div className="text-sm text-slate-400">Days Active</div>
                    </div>
                  </div>
                </div>

                {/* Additional Details */}
                <div className="mt-8 pt-6 border-t border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                  <div>
                    <span className="text-slate-400 block">Joined</span>
                    <span className="text-white">{new Date(myProfile.joinedAt).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Last Active</span>
                    <span className="text-white">{new Date(myProfile.lastActive).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Unique Counterparties</span>
                    <span className="text-white">{myProfile.stats.uniqueCounterparties}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Connect Wallet CTA */}
        {!isConnected && (
          <section className="mb-16">
            <Card className="bg-readable-dark border-rose-600/30 max-w-2xl mx-auto shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="text-4xl mb-4">🔮</div>
                <h3 className="text-2xl font-bold text-high-contrast mb-4">Discover Your Mage Profile</h3>
                <p className="text-medium-contrast mb-6">
                  Connect your Bitcoin wallet to see your unique mage profile, guild power score, 
                  guild assignment, and SUNFLOWER•SEEDS contract options.
                </p>
                <Button className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3">
                  Connect Wallet to Begin
                </Button>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Featured Mages */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-high-contrast mb-8 text-center">Featured Mages</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              Array.from({ length: 6 }, (_, i) => (
                <Card key={i} className="bg-readable-dark border-rose-600/30 shadow-md">
                  <CardContent className="p-6 animate-pulse">
                    <div className="w-16 h-16 bg-slate-600 rounded-full mx-auto mb-4"></div>
                    <div className="h-4 bg-slate-600 rounded mb-2"></div>
                    <div className="h-3 bg-slate-700 rounded"></div>
                  </CardContent>
                </Card>
              ))
            ) : (
              featuredMages.slice(0, 6).map((mage, index) => (
                <Card key={mage.mage.id} className="bg-readable-dark border-rose-600/30 hover:bg-rose-950/40 transition-colors shadow-md">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-slate-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🧙‍♂️</span>
                    </div>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-high-contrast">{mage.mage.handle}</h3>
                      {index < 3 && <span className="text-yellow-400">⭐</span>}
                    </div>
                    <div className="text-sm text-medium-contrast mb-2">
                      {formatAddress(mage.mage.address)}
                    </div>
                    <div className={`font-semibold mb-3 ${getGuildColor(mage.mage.guild)}`}>
                      {mage.mage.guild}
                    </div>
                    <div className="space-y-2">
                      <div>
                        <span className="text-xl font-bold text-high-contrast">
                          {(mage.auraScore || 0).toLocaleString()}
                        </span>
                        <span className="text-medium-contrast text-sm block">Guild Power</span>
                      </div>
                      <div>
                        <span className="text-lg font-bold text-high-contrast">
                          {Math.floor(Math.random() * 25) + 5}
                        </span>
                        <span className="text-medium-contrast text-sm block">Alkanes</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* Recent Mages */}
        <section>
          <h2 className="text-3xl font-bold text-high-contrast mb-8 text-center">Recent Mages</h2>
          <RecentMages />
        </section>
      </div>
    </div>
  )
}