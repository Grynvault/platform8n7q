'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/layout/navigation'
import { leaderboardApi } from '@/lib/api'
import { formatAddress, getGuildColor } from '@/lib/utils'

interface LeaderboardMage {
  rank: number
  mage: {
    id: string
    handle: string
    guild: string
    power: number
    address: string
    twitterHandle?: string
    verified: boolean
  }
  auraScore: number
  window: string
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardMage[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedWindow, setSelectedWindow] = useState('all')
  const [selectedGuild, setSelectedGuild] = useState<string | null>(null)

  const windows = [
    { value: '24h', label: '24 Hours' },
    { value: '48h', label: '48 Hours' },
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: 'all', label: 'All Time' }
  ]

  const guilds = [
    { value: 'gryvenmoor', label: 'Gryvenmoor' },
    { value: 'humberpuff', label: 'Humberpuff' },
    { value: 'slythermere', label: 'Slythermere' },
    { value: 'ravencourt', label: 'Ravencourt' }
  ]

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true)
      try {
        const data = await leaderboardApi.getTop(selectedWindow, 50)
        setLeaderboard(data.mages || [])
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchLeaderboard()
  }, [selectedWindow, selectedGuild])

  const filteredLeaderboard = selectedGuild 
    ? leaderboard.filter(entry => entry.mage.guild === selectedGuild)
    : leaderboard

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-rose-950 to-purple-950">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bitcoin-gold mb-4">Guild Power Leaderboard</h1>
          <p className="text-medium-contrast text-lg max-w-3xl mx-auto">
            Top mages ranked by their Guild Power across different time windows and guild specializations.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-wrap gap-4 justify-center">
          <div className="flex gap-2">
            <span className="text-medium-contrast font-semibold py-2">Time:</span>
            {windows.map(window => (
              <Button
                key={window.value}
                variant={selectedWindow === window.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedWindow(window.value)}
                className={selectedWindow === window.value 
                  ? "bg-rose-600 text-white shadow-md" 
                  : "border-rose-600/50 text-medium-contrast hover:bg-rose-950/40"
                }
              >
                {window.label}
              </Button>
            ))}
          </div>
          
          <div className="flex gap-2">
            <span className="text-medium-contrast font-semibold py-2">Guild:</span>
            <Button
              variant={selectedGuild === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedGuild(null)}
              className={selectedGuild === null 
                ? "bg-rose-600 text-white shadow-md" 
                : "border-rose-600/50 text-medium-contrast hover:bg-rose-950/40"
              }
            >
              All
            </Button>
            {guilds.map(guild => (
              <Button
                key={guild.value}
                variant={selectedGuild === guild.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedGuild(guild.value)}
                className={selectedGuild === guild.value 
                  ? "bg-rose-600 text-white shadow-md" 
                  : "border-rose-600/50 text-medium-contrast hover:bg-rose-950/40"
                }
              >
                {guild.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Leaderboard */}
        <Card className="bg-readable-dark border-rose-600/30 max-w-6xl mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-high-contrast">
              Top Mages - {windows.find(w => w.value === selectedWindow)?.label}
              {selectedGuild && ` - ${guilds.find(g => g.value === selectedGuild)?.label}`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-medium-contrast">Loading leaderboard...</p>
              </div>
            ) : filteredLeaderboard.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-medium-contrast">No mages found for the selected filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-3 px-4 text-medium-contrast font-semibold">Rank</th>
                      <th className="text-left py-3 px-4 text-medium-contrast font-semibold">Mage</th>
                      <th className="text-left py-3 px-4 text-medium-contrast font-semibold">Guild</th>
                      <th className="text-left py-3 px-4 text-medium-contrast font-semibold">Mana</th>
                      <th className="text-left py-3 px-4 text-medium-contrast font-semibold">Power</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeaderboard.map((entry, index) => (
                      <tr key={entry.mage.id} className="border-b border-rose-800/30 hover:bg-rose-950/20">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-high-contrast">#{entry.rank}</span>
                            {index === 0 && <span className="text-yellow-400">👑</span>}
                            {index === 1 && <span className="text-gray-400">🥈</span>}
                            {index === 2 && <span className="text-amber-600">🥉</span>}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-600 rounded-full flex items-center justify-center">
                              <span className="text-sm">🧙‍♂️</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-high-contrast">{entry.mage.handle}</span>
                                {entry.mage.verified && <span className="text-blue-400">✓</span>}
                              </div>
                              <div className="text-sm text-medium-contrast">
                                {formatAddress(entry.mage.address)}
                              </div>
                              {entry.mage.twitterHandle && (
                                <div className="text-sm text-blue-300">
                                  @{entry.mage.twitterHandle}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-semibold text-high-contrast">
                            {entry.mage.guild}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-lg font-bold text-high-contrast">
                            {(entry.auraScore || 0).toLocaleString()}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1">
                            {Array.from({ length: entry.mage.power || 0 }, (_, i) => (
                              <span key={i} className="text-yellow-400">⚡</span>
                            ))}
                            {Array.from({ length: 5 - (entry.mage.power || 0) }, (_, i) => (
                              <span key={i} className="text-slate-600">⚡</span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}