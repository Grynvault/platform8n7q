import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { WalletProvider } from '@/components/wallet/wallet-provider'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter'
})

export const metadata: Metadata = {
  title: 'Platform 8¾ - Bitcoin Express Guild Tracker',
  description: 'All aboard the Bitcoin Express! Travel to guilds, pickup contracts, slay your demons, and unleash your mana to earn Bitcoin based on your Runes + Ordinals + radFi on-chain activity.',
  keywords: ['Bitcoin', 'Runes', 'Ordinals', 'radFi', 'Guilds', 'Express', 'Travel', 'Contracts', 'Mana', 'Grynvault'],
  authors: [{ name: 'Platform 8 & 7/4' }],
  openGraph: {
    title: 'Platform 8¾ - Bitcoin Express Guild Tracker',
    description: 'All aboard the Bitcoin Express! Travel to guilds, pickup contracts, slay your demons, and unleash your mana to earn Bitcoin based on your Runes + Ordinals + radFi on-chain activity.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Platform 8¾ - Bitcoin Express Guild Tracker',
    description: 'All aboard the Bitcoin Express! Travel to guilds, pickup contracts, slay your demons, and unleash your mana to earn Bitcoin.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-background font-sans antialiased">
        <WalletProvider>
          <div id="root">
            {children}
          </div>
        </WalletProvider>
      </body>
    </html>
  )
}