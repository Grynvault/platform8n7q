'use client'

import { Card, CardContent } from '@/components/ui/card'

export function StatsOverview() {
  const stats = [
    { label: 'Total Wizards', value: '1,454', icon: '🧙‍♂️' },
    { label: 'Total Mana', value: '3.2M', icon: '⚡' },
    { label: 'Houses Active', value: '4', icon: '🏰' },
    { label: 'Runes Tracked', value: '127', icon: '🪙' },
    { label: 'Ordinals', value: '8.9K', icon: '🖼️' },
    { label: 'Daily Active', value: '347', icon: '📊' },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-4xl mx-auto">
      {stats.map((stat, index) => (
        <Card key={index} className="bg-black/40 border-slate-700">
          <CardContent className="p-4 text-center">
            <div className="text-2xl mb-2">{stat.icon}</div>
            <div className="text-lg font-bold text-white">{stat.value}</div>
            <div className="text-xs text-slate-400">{stat.label}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}