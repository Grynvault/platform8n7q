'use client'

import { useEffect, ReactNode } from 'react'
import { useWalletStore } from '@/lib/wallet-store'
import { auraApi, guildsApi } from '@/lib/api'

interface WalletProviderProps {
  children: ReactNode
}

export function WalletProvider({ children }: WalletProviderProps) {
  const { isConnected, address, isHydrated, updateAura, linkTwitter } = useWalletStore()

  useEffect(() => {
    // Auto-fetch user data when wallet is connected and hydrated
    if (isHydrated && isConnected && address) {
      const fetchUserData = async () => {
        try {
          console.log('🔄 Auto-fetching user data for:', address)
          
          // Fetch aura score, guild assignment, and social links
          const [auraData, guildData] = await Promise.all([
            auraApi.getScore(address).catch(() => ({ scaledScore: 0, guild: null })),
            guildsApi.getAssignment(address).catch(() => ({ guild: null, guildName: null }))
          ])
          
          // Update store with fresh data
          updateAura(auraData.scaledScore || 0, guildData.guild || guildData.guildName)
          
          // Check if Twitter is linked (you can expand this)
          // For now, we'll assume it's linked if they have social data
          const hasTwitter = !!guildData.verified // Or some other indicator
          linkTwitter(hasTwitter)
          
          console.log('✅ User data updated:', { 
            aura: auraData.scaledScore, 
            guild: guildData.guild || guildData.guildName 
          })
          
        } catch (error) {
          console.warn('⚠️ Could not auto-fetch user data:', error)
        }
      }
      
      fetchUserData()
    }
  }, [isHydrated, isConnected, address, updateAura, linkTwitter])

  return <>{children}</>
}