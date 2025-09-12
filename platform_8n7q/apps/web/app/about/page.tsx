'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Navigation } from '@/components/layout/navigation'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-rose-950 to-purple-950">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-high-contrast mb-4">
            Platform <span className="bitcoin-gold">8<span className="vfrac" aria-label="seven fourths">7&#x2044;4</span></span>
          </h1>
          <p className="text-2xl text-medium-contrast mb-8">
            Bitcoin Express & Guild System
          </p>
          <div className="text-medium-contrast text-lg">
            Discover your Bitcoin ecosystem mastery through transparent on-chain analysis and guild specialization
          </div>
        </div>

        <div className="max-w-6xl mx-auto space-y-12">
          {/* What is Platform 8 & 7/4 */}
          <Card className="bg-readable-dark border-rose-600/30 shadow-lg">
            <CardHeader>
              <CardTitle className="text-high-contrast text-2xl">What is the Bitcoin Express?</CardTitle>
            </CardHeader>
            <CardContent className="text-medium-contrast space-y-4">
              <p>
                The Bitcoin Express is a comprehensive guild system that analyzes your on-chain activity across 
                Runes, Ordinals, radFi protocols, and Bitcoin ecosystem engagement to calculate Mana scores and assign 
                you to one of four specialized guilds based on your activity patterns.
              </p>
              <p>
                Unlike arbitrary point systems, your Mana is calculated from real on-chain data and Bitcoin 
                ecosystem engagement, making it a true measure of your expertise. The system tracks holdings, 
                trading activity, community engagement, and collection patterns to create your guild profile.
              </p>
            </CardContent>
          </Card>

          {/* How Mana Scoring Works */}
          <Card className="bg-readable-dark border-rose-600/30 shadow-lg">
            <CardHeader>
              <CardTitle className="text-high-contrast text-2xl">How Mana Scoring Works</CardTitle>
            </CardHeader>
            <CardContent className="text-medium-contrast">
              <div className="mb-6">
                <div className="text-xl font-semibold text-high-contrast mb-4">
                  Total Mana = 0.35×RHS + 0.15×RAS + 0.35×OHS + 0.10×OAS + 0.03×AGE + 0.02×VER
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-lg font-semibold text-high-contrast mb-2">🪙 Runes Holdings Score (35%)</h4>
                    <p className="text-sm">Your Runes token balances weighted by rarity, market significance, and collection importance.</p>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-high-contrast mb-2">🖼️ Ordinal Holdings Score (35%)</h4>
                    <p className="text-sm">Collection holdings multiplied by rarity scores, floor prices, and historical significance.</p>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-high-contrast mb-2">⚡ Runes Activity Score (15%)</h4>
                    <p className="text-sm">Minting frequency, trading volume, and unique counterparty interactions for Runes.</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-lg font-semibold text-high-contrast mb-2">🎯 Ordinal Activity Score (10%)</h4>
                    <p className="text-sm">Inscription activity, transfers, and marketplace interactions with ordinals.</p>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-high-contrast mb-2">⏰ Age Bonus (3%)</h4>
                    <p className="text-sm">Tenure bonus based on the age of your first inscription or rune activity.</p>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-high-contrast mb-2">✅ Verification Bonus (2%)</h4>
                    <p className="text-sm">Wallet signature verification and optional Twitter account linking.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Guild System */}
          <Card className="bg-readable-dark border-rose-600/30 shadow-lg">
            <CardHeader>
              <CardTitle className="text-high-contrast text-2xl">The Four Bitcoin Express Guilds</CardTitle>
            </CardHeader>
            <CardContent className="text-medium-contrast space-y-6">
              <p>
                Every traveler on the Bitcoin Express is assigned to a guild based on their unique on-chain behavior patterns. 
                This assignment happens automatically and reflects your natural approach to the Bitcoin ecosystem.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <h4 className="text-lg font-semibold text-red-300 mb-2">🏰 Gryvenmoor (Line 1)</h4>
                    <p className="text-sm">Grynvault masters and product innovation specialists. Focus on strategic protocol usage and product development.</p>
                  </div>
                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <h4 className="text-lg font-semibold text-yellow-300 mb-2">🍯 Humberpuff (Line 4)</h4>
                    <p className="text-sm">RadFi masters and yield optimization specialists. Expert DeFi users and liquidity providers across protocols.</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                    <h4 className="text-lg font-semibold text-emerald-300 mb-2">🐍 Slythermere (Line 0)</h4>
                    <p className="text-sm">Social evangelists and community growth specialists. Leaders in social media presence and community building.</p>
                  </div>
                  <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <h4 className="text-lg font-semibold text-blue-300 mb-2">🦅 Ravencourt (Line 8)</h4>
                    <p className="text-sm">Ordinal collectors and ancient wisdom keepers. Curators of rare digital artifacts and Bitcoin history.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Alkanes System */}
          <Card className="bg-readable-dark border-rose-600/30 shadow-lg">
            <CardHeader>
              <CardTitle className="text-high-contrast text-2xl">Understanding Alkanes</CardTitle>
            </CardHeader>
            <CardContent className="text-medium-contrast space-y-4">
              <p>
                Alkanes represent your collection diversity and expertise depth across different Bitcoin asset classes. 
                Unlike simple counts, alkanes measure the unique types and categories of assets you hold.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">🧪 What are Alkanes?</h4>
                  <ul className="text-sm space-y-2">
                    <li>• Unique Rune types in your portfolio</li>
                    <li>• Distinct Ordinal collection families</li>
                    <li>• Different inscription content types</li>
                    <li>• Rare satoshi categories held</li>
                    <li>• DeFi protocol interactions</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">📊 Why Alkanes Matter</h4>
                  <ul className="text-sm space-y-2">
                    <li>• Shows portfolio sophistication</li>
                    <li>• Indicates ecosystem knowledge</li>
                    <li>• Rewards diversification strategy</li>
                    <li>• Reflects collecting expertise</li>
                    <li>• Measures cultural participation</li>
                  </ul>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                <h4 className="text-lg font-semibold text-purple-300 mb-2">🎯 Alkane Calculation</h4>
                <p className="text-sm">
                  Your alkane count is calculated by identifying unique asset categories across your holdings. 
                  For example: holding Bitcoin Punks (1), Node Monkes (1), and Quantum Cats (1) gives you 3 ordinal alkanes, 
                  while holding multiple items from the same collection still counts as 1 alkane.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Technical Architecture */}
          <Card className="bg-readable-dark border-rose-600/30 shadow-lg">
            <CardHeader>
              <CardTitle className="text-high-contrast text-2xl">Technical Architecture</CardTitle>
            </CardHeader>
            <CardContent className="text-medium-contrast space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">🔗 Data Sources</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Hiro API (Ordinals)</li>
                    <li>• UniSat API (Bitcoin data)</li>
                    <li>• Ordinals.com API</li>
                    <li>• Custom indexers</li>
                    <li>• Real-time mempool data</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">⚙️ Infrastructure</h4>
                  <ul className="text-sm space-y-1">
                    <li>• PostgreSQL + TimescaleDB</li>
                    <li>• Redis caching layer</li>
                    <li>• NestJS API backend</li>
                    <li>• Next.js frontend</li>
                    <li>• Docker deployment</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">🔐 Security</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Wallet signature verification</li>
                    <li>• Rate limiting</li>
                    <li>• Anti-gaming measures</li>
                    <li>• Privacy protection</li>
                    <li>• Open source scoring</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mode B Social Ingest */}
          <Card className="bg-readable-dark border-rose-600/30 shadow-lg">
            <CardHeader>
              <CardTitle className="text-high-contrast text-2xl">Mode B: Organic Social Ingest</CardTitle>
            </CardHeader>
            <CardContent className="text-medium-contrast space-y-4">
              <p>
                Mode B is our innovative social integration system that monitors organic Twitter mentions 
                and conversations about Bitcoin addresses, automatically attributing Mana boosts to 
                addresses that are discussed positively in the community.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">How it Works</h4>
                  <ul className="text-sm space-y-2">
                    <li>• Monitors Bitcoin-related Twitter conversations</li>
                    <li>• Detects mentions of Bitcoin addresses</li>
                    <li>• Analyzes sentiment and context</li>
                    <li>• Applies Mana boosts for positive mentions</li>
                    <li>• Prevents gaming through ML filtering</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">Benefits</h4>
                  <ul className="text-sm space-y-2">
                    <li>• Rewards community recognition</li>
                    <li>• Captures cultural significance</li>
                    <li>• Encourages positive participation</li>
                    <li>• Bridges on-chain and social activity</li>
                    <li>• Creates viral growth incentives</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Future Roadmap */}
          <Card className="bg-readable-dark border-rose-600/30 shadow-lg">
            <CardHeader>
              <CardTitle className="text-high-contrast text-2xl">Roadmap & Future Features</CardTitle>
            </CardHeader>
            <CardContent className="text-medium-contrast">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4">Phase 1: Foundation (Current)</h4>
                  <ul className="text-sm space-y-2">
                    <li>✅ Core Mana scoring algorithm</li>
                    <li>✅ Four academies assignment system</li>
                    <li>✅ Wallet connection & verification</li>
                    <li>✅ Twitter OAuth integration</li>
                    <li>✅ Real-time leaderboards</li>
                    <li>🚧 Data provider integration</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4">Phase 2: Social & Gaming</h4>
                  <ul className="text-sm space-y-2">
                    <li>⏳ Mode B social ingest system</li>
                    <li>⏳ Mana card NFT generation</li>
                    <li>⏳ Guild competitions & rewards</li>
                    <li>⏳ Community challenges</li>
                    <li>⏳ Advanced analytics dashboard</li>
                    <li>⏳ Mobile application</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact & Community */}
          <Card className="bg-readable-dark border-rose-600/30 shadow-lg">
            <CardHeader>
              <CardTitle className="text-white text-2xl text-center">Join the Community</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-slate-300 mb-6">
                Platform 8<span className="vfrac" aria-label="seven fourths">7&#x2044;4</span> is built by the community, for the community. 
                Join us in creating the definitive Bitcoin ecosystem participation tracker.
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-sm">
                <div className="px-4 py-2 bg-slate-700 rounded-lg">
                  🐦 Twitter: Coming Soon
                </div>
                <div className="px-4 py-2 bg-slate-700 rounded-lg">
                  📱 Discord: Coming Soon
                </div>
                <div className="px-4 py-2 bg-slate-700 rounded-lg">
                  📧 Updates: Coming Soon
                </div>
                <div className="px-4 py-2 bg-slate-700 rounded-lg">
                  💻 GitHub: Open Source
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}