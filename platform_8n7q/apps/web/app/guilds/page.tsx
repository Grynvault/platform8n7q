'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Navigation } from '@/components/layout/navigation'
import { GuildCard } from '@/components/guilds/guild-card'
import { guildsApi } from '@/lib/api'

interface GuildSummary {
  guild: string
  name: string
  specialization: string
  totalPower: number
  participantCount: number
  contractMembers: number
  averagePower: number
  monthlyBtcRewards: number
  verifiedCount: number
  powerDistribution: number[]
}

export default function GuildsPage() {
  const [guildsSummary, setGuildsSummary] = useState<GuildSummary[]>([])
  const [loading, setLoading] = useState(true)

  const guildsData = [
    {
      guild: 'gryvenmoor',
      name: 'Gryvenmoor',
      description: 'Grynvault masters and product innovation specialists. Bonus: +50% Grynvault product usage rewards',
      traits: [
        'Grynvault Power Users',
        'Product Feature Masters',
        'Ecosystem Integration Experts', 
        'Innovation Adopters',
        'Platform Evangelists'
      ],
      color: 'text-red-400',
      philosophy: 'The crimson towers house the greatest masters of Grynvault products. Gryvenmoor mages understand that true power lies in deeply integrating with every tool and feature the ecosystem provides.',
      founder: 'The Innovation Sage',
      element: 'Crimson Fire 🏰',
      bonus: 'Grynvault Products +50%'
    },
    {
      guild: 'humberpuff',
      name: 'Humberpuff',
      description: 'RadFi masters and yield optimization specialists. Bonus: +50% radFi protocol usage rewards',
      traits: [
        'radFi Protocol Masters',
        'Yield Optimization Experts',
        'DeFi Strategy Architects',
        'Liquidity Provision Leaders',
        'Financial Innovation Pioneers'
      ],
      color: 'text-pink-400',
      philosophy: 'The rose gardens bloom with financial wisdom. Humberpuff mages understand that true abundance comes from mastering radFi protocols, optimizing yields, and nurturing the growth of decentralized finance.',
      founder: 'The Yield Gardener',
      element: 'Rose Harmony 🍯',
      bonus: 'radFi Usage +50%'
    },
    {
      guild: 'slythermere',
      name: 'Slythermere',
      description: 'Social evangelists and community growth specialists. Bonus: +50% social activity rewards',
      traits: [
        'Social Media Evangelists',
        'Community Growth Leaders',
        'Content Creation Masters',
        'Engagement Specialists',
        'Network Effects Builders'
      ],
      color: 'text-purple-400',
      philosophy: 'In the purple depths of social influence, Slythermere mages understand that true power flows through authentic connections, viral content, and the serpentine networks of community engagement.',
      founder: 'The Network Serpent',
      element: 'Purple Lightning 🐍',
      bonus: 'Social Activity +50%'
    },
    {
      guild: 'ravencourt',
      name: 'Ravencourt',
      description: 'Ordinal collectors and ancient wisdom keepers. Bonus: +50% Ordinal activity rewards',
      traits: [
        'Ordinal Collection Masters',
        'Ancient Artifact Curators',
        'Historical Wisdom Keepers',
        'Digital Archaeology Experts',
        'Cultural Preservation Leaders'
      ],
      color: 'text-violet-400',
      philosophy: 'From the violet spires of ancient wisdom, Ravencourt mages guard the sacred knowledge of Ordinals, understanding that true power lies in preserving and collecting the digital artifacts of Bitcoin history.',
      founder: 'The Archive Keeper',
      element: 'Violet Storm 🦅',
      bonus: 'Ordinal Activity +50%'
    }
  ]

  useEffect(() => {
    const fetchGuildsSummary = async () => {
      setLoading(true)
      try {
        const data = await guildsApi.getSummary()
        setGuildsSummary(data.guilds || [])
      } catch (error) {
        console.error('Failed to fetch guilds summary:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchGuildsSummary()
  }, [])

  const getGuildSummary = (guildId: string) => {
    return guildsSummary.find(g => g.guild === guildId)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-rose-950 to-purple-950">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="text-4xl mb-4">🚂</div>
          <h1 className="text-5xl font-bold text-high-contrast mb-4">The Four GRYN Guilds</h1>
          <p className="text-medium-contrast text-xl max-w-4xl mx-auto mb-8">
            Each mage in the GRYN Network is assigned to a guild based on their on-chain activity patterns. 
            Guilds represent different specializations and approaches to mastering the Bitcoin ecosystem.
          </p>
          <div className="text-sm text-medium-contrast bg-readable-accent rounded-lg p-4 max-w-3xl mx-auto border border-rose-600/30">
            <strong>🔮 Guild Assignment:</strong> Guild memberships are determined by your Runes holdings, Ordinal collections, 
            radFi usage patterns, social activity, and Grynvault product engagement. Our algorithm analyzes your on-chain signature to find your natural guild.
          </div>
        </div>

        {/* Guilds Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {guildsData.map((guild) => {
            const summary = getGuildSummary(guild.guild)
            return (
              <div key={guild.guild} className="space-y-6">
                <GuildCard 
                  guild={guild.guild}
                  name={guild.name}
                  description={guild.description}
                  traits={guild.traits}
                  color={guild.color}
                />
                
                {/* Extended Guild Info */}
                <Card className="bg-readable-dark border-rose-600/30">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-lg font-semibold text-high-contrast mb-2">Guild Philosophy</h4>
                        <p className="text-medium-contrast italic">&ldquo;{guild.philosophy}&rdquo;</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-sm text-medium-contrast block">Founded By</span>
                          <span className="text-high-contrast font-semibold">{guild.founder}</span>
                        </div>
                        <div>
                          <span className="text-sm text-medium-contrast block">Element</span>
                          <span className="text-high-contrast font-semibold">{guild.element}</span>
                        </div>
                      </div>

                      {/* Guild Stats */}
                      {summary && !loading && (
                        <div className="pt-4 border-t border-rose-600/30">
                          <h5 className="text-md font-semibold text-high-contrast mb-3">Current Members</h5>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-medium-contrast block">Members</span>
                              <span className="text-high-contrast font-semibold">{(summary.participantCount || 0).toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-medium-contrast block">Total Power</span>
                              <span className="text-high-contrast font-semibold">{(summary.totalPower || 0).toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-medium-contrast block">Average Power</span>
                              <span className="text-high-contrast font-semibold">{(summary.averagePower || 0).toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-medium-contrast block">Verified</span>
                              <span className="text-high-contrast font-semibold">{(summary.verifiedCount || 0).toLocaleString()}</span>
                            </div>
                          </div>
                          
                          {/* Power Distribution */}
                          <div className="mt-4">
                            <span className="text-amber-300 block mb-2">Power Distribution</span>
                            <div className="flex gap-1">
                              {summary.powerDistribution.map((count, index) => (
                                <div key={index} className="text-center">
                                  <div className="text-xs text-amber-400 mb-1">⚡{index + 1}</div>
                                  <div className="text-amber-100 font-semibold text-sm">{count}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )
          })}
        </div>

        {/* Guild Competition */}
        <Card className="bg-readable-dark border-rose-600/30 max-w-4xl mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-high-contrast text-center">🏆 Inter-Guild Power Rankings</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-medium-contrast">Loading guild standings...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {guildsSummary
                  .sort((a, b) => b.totalPower - a.totalPower)
                  .map((guild, index) => {
                    const guildData = guildsData.find(g => g.guild === guild.guild)
                    return (
                      <div key={guild.guild} className="flex items-center justify-between p-4 bg-rose-950/20 rounded-lg border border-rose-600/20">
                        <div className="flex items-center gap-4">
                          <span className="text-2xl font-bold text-high-contrast">#{index + 1}</span>
                          <div>
                            <div className={`text-lg font-semibold ${guildData?.color}`}>
                              {guild.name}
                            </div>
                            <div className="text-sm text-medium-contrast">
                              {(guild.participantCount || 0).toLocaleString()} members
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold text-high-contrast">
                            {(guild.totalPower || 0).toLocaleString()}
                          </div>
                          <div className="text-sm text-medium-contrast">Total Power</div>
                        </div>
                      </div>
                    )
                  })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}