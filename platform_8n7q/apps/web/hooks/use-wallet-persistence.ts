'use client'

import { useEffect } from 'react'
import { useWalletStore } from '@/lib/wallet-store'

/**
 * Hook to handle wallet persistence and hydration
 * Ensures wallet state is properly restored from localStorage
 */
export function useWalletPersistence() {
  const { isHydrated, isConnected, address, setHydrated } = useWalletStore()

  useEffect(() => {
    // Ensure hydration is marked complete
    if (!isHydrated) {
      setHydrated()
    }
  }, [isHydrated, setHydrated])

  useEffect(() => {
    // Log wallet state changes for debugging
    if (isHydrated) {
      console.log('🔗 Wallet state:', { isConnected, address })
    }
  }, [isHydrated, isConnected, address])

  return {
    isHydrated,
    isConnected,
    address,
    isLoading: !isHydrated
  }
}