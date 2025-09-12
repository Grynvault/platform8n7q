import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001'

// Debug logging
console.log('🔧 API Base URL:', API_BASE_URL)

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Auth endpoints
export const authApi = {
  getChallenge: async (address: string) => {
    const response = await api.get(`/api/auth/challenge?address=${address}`)
    return response.data
  },
  
  verify: async (address: string, signature: string, message: string, nonce: string) => {
    const response = await api.post('/api/auth/verify', {
      address,
      signature,
      message,
      nonce
    })
    return response.data
  }
}

// Aura endpoints
export const auraApi = {
  getScore: async (address: string) => {
    const response = await api.get(`/api/aura/score/${address}`)
    return response.data
  },
  
  getHistory: async (address: string, window: string = 'all') => {
    const response = await api.get(`/api/aura/history/${address}?window=${window}`)
    return response.data
  }
}

// Guilds endpoints
export const guildsApi = {
  getSummary: async () => {
    const response = await api.get('/api/guilds/summary')
    return response.data
  },
  
  getAssignment: async (address: string) => {
    const response = await api.get(`/api/guilds/assignment/${address}`)
    return response.data
  },
  
  createContract: async (address: string, guildId: string, duration: number = 30) => {
    const response = await api.post(`/api/guilds/contract/${address}`, { guildId, duration })
    return response.data
  }
}

// SUNFLOWER•SEEDS endpoints
export const sunflowerSeedsApi = {
  getBalance: async (address: string) => {
    const response = await api.get(`/api/sunflower-seeds/balance/${address}`)
    return response.data
  }
}

// Leaderboard endpoints
export const leaderboardApi = {
  getTop: async (window: string = 'all', limit: number = 50) => {
    const response = await api.get(`/api/leaderboard?window=${window}&limit=${limit}`)
    return response.data
  }
}

// Social endpoints
export const socialApi = {
  getTwitterAuth: async (address?: string) => {
    const url = address ? `/api/social/twitter/auth?address=${address}` : '/api/social/twitter/auth'
    const response = await api.get(url)
    return response.data
  },
  
  linkTwitter: async (code: string, state: string) => {
    const response = await api.post('/api/social/twitter/callback', { code, state })
    return response.data
  }
}

export default api