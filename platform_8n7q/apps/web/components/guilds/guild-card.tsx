'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface GuildCardProps {
  guild: string;
  name: string;
  description: string;
  traits: string[];
  color: string;
}

export function GuildCard({ guild, name, description, traits, color }: GuildCardProps) {
  const getGuildGradient = (guild: string) => {
    switch (guild) {
      case 'gryvenmoor': return 'guild-gryvenmoor'
      case 'humberpuff': return 'guild-humberpuff'
      case 'slythermere': return 'guild-slythermere'
      case 'ravencourt': return 'guild-ravencourt'
      default: return 'bg-slate-700'
    }
  }

  const getGuildIcon = (guild: string) => {
    switch (guild) {
      case 'gryvenmoor': return '🏰'
      case 'humberpuff': return '🍯'
      case 'slythermere': return '🐍'
      case 'ravencourt': return '🦅'
      default: return '🧙‍♂️'
    }
  }

  return (
    <Card className="bg-readable-dark border-rose-600/30 hover:bg-rose-950/40 transition-all duration-300 hover:scale-105 shadow-lg">
      <CardHeader className="text-center">
        {/* Guild Crest */}
        <div className={`w-16 h-16 rounded-full ${getGuildGradient(guild)} flex items-center justify-center mx-auto mb-3`}>
          <span className="text-3xl">{getGuildIcon(guild)}</span>
        </div>
        
        <CardTitle className="text-xl font-bold text-white">{name}</CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-slate-300 text-center">{description}</p>
        
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-medium-contrast uppercase tracking-wide">
            Guild Specializations
          </h4>
          <ul className="space-y-1">
            {traits.map((trait, index) => (
              <li key={index} className="text-sm text-medium-contrast flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
                {trait}
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-2 border-t border-rose-700/30">
          <div className="text-center text-sm text-medium-contrast">
            SUNFLOWER•SEEDS contracts available
          </div>
        </div>
      </CardContent>
    </Card>
  )
}