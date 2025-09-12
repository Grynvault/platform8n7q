import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WalletState {
  isConnected: boolean
  address: string | null
  publicKey: string | null
  walletType: string | null
  token: string | null
  auraScore: number
  guild: string | null
  twitterLinked: boolean
  isHydrated: boolean
  
  // Actions
  connect: (connectionData: {
    address: string
    publicKey?: string
    wallet: string
    token: string
    verified: boolean
  }) => void
  
  disconnect: () => void
  
  updateAura: (score: number, guild?: string) => void
  
  linkTwitter: (linked: boolean) => void
  
  setHydrated: () => void
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set, get) => ({
      isConnected: false,
      address: null,
      publicKey: null,
      walletType: null,
      token: null,
      auraScore: 0,
      guild: null,
      twitterLinked: false,
      isHydrated: false,
      
      connect: (connectionData) => {
        set({
          isConnected: true,
          address: connectionData.address,
          publicKey: connectionData.publicKey || null,
          walletType: connectionData.wallet,
          token: connectionData.token,
        })
      },
      
      disconnect: () => {
        set({
          isConnected: false,
          address: null,
          publicKey: null,
          walletType: null,
          token: null,
          auraScore: 0,
          guild: null,
          twitterLinked: false,
        })
      },
      
      updateAura: (score, guild) => {
        set({
          auraScore: score,
          guild: guild || get().guild,
        })
      },
      
      linkTwitter: (linked) => {
        set({
          twitterLinked: linked,
        })
      },
      
      setHydrated: () => {
        set({ isHydrated: true })
      },
    }),
    {
      name: 'wallet-store',
      // Ensure consistent storage key regardless of hostname
      getStorage: () => {
        if (typeof window !== 'undefined') {
          return {
            getItem: (key: string) => {
              // Try both possible storage keys for cross-hostname compatibility
              const value = localStorage.getItem(key) || 
                           localStorage.getItem(`localhost-${key}`) ||
                           localStorage.getItem(`127.0.0.1-${key}`)
              return value
            },
            setItem: (key: string, value: string) => {
              localStorage.setItem(key, value)
              // Also store with hostname prefix for future compatibility
              const hostname = window.location.hostname
              localStorage.setItem(`${hostname}-${key}`, value)
            },
            removeItem: (key: string) => {
              localStorage.removeItem(key)
              localStorage.removeItem(`localhost-${key}`)
              localStorage.removeItem(`127.0.0.1-${key}`)
            },
          }
        }
        return undefined
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated()
        }
      },
    }
  )
)