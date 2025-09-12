import { authApi } from './api'

declare global {
  interface Window {
    unisat?: any
    BitcoinProvider?: any
    btc?: any
    LeatherProvider?: any
  }
}

export interface Wallet {
  id: string
  name: string
  icon: string
  isInstalled: () => boolean
  connect: () => Promise<{ address: string; publicKey?: string }>
  signMessage: (message: string) => Promise<string>
}

// Xverse Wallet (using Sats Connect)
export const xverseWallet: Wallet = {
  id: 'xverse',
  name: 'Xverse',
  icon: '🟠',
  isInstalled: () => typeof window !== 'undefined' && typeof window.BitcoinProvider !== 'undefined',
  
  connect: async () => {
    if (typeof window === 'undefined' || !window.BitcoinProvider) {
      throw new Error('Xverse wallet not installed')
    }

    try {
      const response = await window.BitcoinProvider.request('getAccounts', null)
      if (!response.result || response.result.length === 0) {
        throw new Error('No accounts found')
      }
      
      return {
        address: response.result[0].address,
        publicKey: response.result[0].publicKey
      }
    } catch (error) {
      throw new Error(`Failed to connect to Xverse: ${error}`)
    }
  },
  
  signMessage: async (message: string) => {
    if (typeof window === 'undefined' || !window.BitcoinProvider) {
      throw new Error('Xverse wallet not installed')
    }

    try {
      const response = await window.BitcoinProvider.request('signMessage', {
        message,
        address: (await xverseWallet.connect()).address
      })
      
      return response.result.signature
    } catch (error) {
      throw new Error(`Failed to sign message: ${error}`)
    }
  }
}

// UniSat Wallet
export const unisatWallet: Wallet = {
  id: 'unisat',
  name: 'UniSat',
  icon: '🟡',
  isInstalled: () => typeof window !== 'undefined' && typeof window.unisat !== 'undefined',
  
  connect: async () => {
    if (typeof window === 'undefined' || !window.unisat) {
      throw new Error('UniSat wallet not installed')
    }

    try {
      const accounts = await window.unisat.requestAccounts()
      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found')
      }
      
      const publicKey = await window.unisat.getPublicKey()
      
      return {
        address: accounts[0],
        publicKey: publicKey
      }
    } catch (error) {
      throw new Error(`Failed to connect to UniSat: ${error}`)
    }
  },
  
  signMessage: async (message: string) => {
    if (typeof window === 'undefined' || !window.unisat) {
      throw new Error('UniSat wallet not installed')
    }

    try {
      const signature = await window.unisat.signMessage(message)
      return signature
    } catch (error) {
      throw new Error(`Failed to sign message: ${error}`)
    }
  }
}

// Leather Wallet
export const leatherWallet: Wallet = {
  id: 'leather',
  name: 'Leather',
  icon: '🟤',
  isInstalled: () => typeof window !== 'undefined' && typeof window.LeatherProvider !== 'undefined',
  
  connect: async () => {
    if (typeof window === 'undefined' || !window.LeatherProvider) {
      throw new Error('Leather wallet not installed')
    }

    try {
      const response = await window.LeatherProvider.request('getAddresses')
      if (!response.result || response.result.addresses.length === 0) {
        throw new Error('No accounts found')
      }
      
      const btcAddress = response.result.addresses.find((addr: any) => addr.type === 'p2tr')
      
      return {
        address: btcAddress.address,
        publicKey: btcAddress.publicKey
      }
    } catch (error) {
      throw new Error(`Failed to connect to Leather: ${error}`)
    }
  },
  
  signMessage: async (message: string) => {
    if (typeof window === 'undefined' || !window.LeatherProvider) {
      throw new Error('Leather wallet not installed')
    }

    try {
      const address = (await leatherWallet.connect()).address
      const response = await window.LeatherProvider.request('signMessage', {
        message,
        paymentType: 'p2tr',
        address
      })
      
      return response.result.signature
    } catch (error) {
      throw new Error(`Failed to sign message: ${error}`)
    }
  }
}

// OYL Wallet (placeholder - limited info available)
export const oylWallet: Wallet = {
  id: 'oyl',
  name: 'OYL',
  icon: '⚫',
  isInstalled: () => typeof window !== 'undefined' && typeof window.btc !== 'undefined',
  
  connect: async () => {
    if (typeof window === 'undefined' || !window.btc) {
      throw new Error('OYL wallet not installed')
    }

    try {
      const response = await window.btc.request({ method: 'wallet_requestPermissions' })
      const accounts = await window.btc.request({ method: 'wallet_getAddresses' })
      
      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found')
      }
      
      return {
        address: accounts[0].address,
        publicKey: accounts[0].publicKey
      }
    } catch (error) {
      throw new Error(`Failed to connect to OYL: ${error}`)
    }
  },
  
  signMessage: async (message: string) => {
    if (typeof window === 'undefined' || !window.btc) {
      throw new Error('OYL wallet not installed')
    }

    try {
      const signature = await window.btc.request({
        method: 'wallet_signMessage',
        params: { message }
      })
      
      return signature
    } catch (error) {
      throw new Error(`Failed to sign message: ${error}`)
    }
  }
}

// Demo wallet for testing when no real wallets are installed
export const demoWallet: Wallet = {
  id: 'demo',
  name: 'Demo Wallet',
  icon: '🧪',
  isInstalled: () => true, // Always available
  
  connect: async () => {
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    return {
      address: 'bc1pzwmykyjpc6ujyha0t9nmt7nlr8eqsgkt22w687faqrhku7edna9s7g0eyv',
      publicKey: '02f6e1e4c00f8af0b9b13d5d4a00c8e0e4a7d8b9c3f6e1e4c00f8af0b9b13d5d'
    }
  },
  
  signMessage: async (message: string) => {
    // Simulate signing delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Return a fake signature for demo purposes
    return 'demo_signature_' + btoa(message).slice(0, 20)
  }
}

export const wallets = [xverseWallet, unisatWallet, leatherWallet, oylWallet, demoWallet]

export const getWallet = (walletId: string): Wallet | undefined => {
  return wallets.find(wallet => wallet.id === walletId)
}

// Wallet connection flow
export const connectWallet = async (walletId: string) => {
  const wallet = getWallet(walletId)
  if (!wallet) {
    throw new Error('Wallet not found')
  }

  if (!wallet.isInstalled()) {
    throw new Error(`${wallet.name} wallet not installed. Please install it first.`)
  }

  // Connect to wallet
  const { address, publicKey } = await wallet.connect()
  
  // Get authentication challenge
  const challenge = await authApi.getChallenge(address)
  
  // Sign the challenge message
  const signature = await wallet.signMessage(challenge.message)
  
  // Verify signature with backend
  const authResult = await authApi.verify(
    address,
    signature, 
    challenge.message,
    challenge.nonce
  )
  
  return {
    address,
    publicKey,
    wallet: wallet.id,
    token: authResult.token,
    verified: authResult.verified
  }
}