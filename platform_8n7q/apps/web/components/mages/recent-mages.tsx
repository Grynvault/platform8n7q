'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function RecentMages() {
  const recentMages = [
    { 
      handle: 'mage_abc123', 
      house: 'gryvenmoor', 
      aura: 8500, 
      address: 'bc1p...abc123',
      joinedAgo: '2h ago'
    },
    { 
      handle: 'rune_master', 
      house: 'humberpuff', 
      aura: 6200, 
      address: 'bc1p...def456',
      joinedAgo: '4h ago'
    },
    { 
      handle: 'ordinal_collector', 
      house: 'slythermere', 
      aura: 9100, 
      address: 'bc1p...ghi789',
      joinedAgo: '6h ago'
    },
    { 
      handle: 'btc_mage', 
      house: 'ravencourt', 
      aura: 4300, 
      address: 'bc1p...jkl012',
      joinedAgo: '8h ago'
    },
  ]

  const getHouseColor = (house: string) => {
    switch (house) {
      case 'gryvenmoor': return 'text-red-400'
      case 'humberpuff': return 'text-yellow-400'
      case 'slythermere': return 'text-green-400'
      case 'ravencourt': return 'text-blue-400'
      default: return 'text-slate-400'
    }
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700 max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-white">Recent Mages</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recentMages.map((mage, index) => (
            <div key={index} className="flex items-center gap-4 p-3 bg-slate-700/30 rounded-lg">
              <div className="w-10 h-10 bg-slate-600 rounded-full flex items-center justify-center">
                <span className="text-sm">🧙‍♂️</span>
              </div>
              <div className="flex-1">
                <div className="font-semibold text-white">{mage.handle}</div>
                <div className="text-sm text-slate-400">{mage.address}</div>
                <div className="flex items-center gap-2 text-xs">
                  <span className={getHouseColor(mage.house)}>{mage.house}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-400">{(mage.aura || 0).toLocaleString()} mana</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-400">{mage.joinedAgo}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}