import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatAddress(address: string): string {
  if (!address) return ''
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function formatNumber(num: number): string {
  if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B'
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M'  
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K'
  return num.toString()
}

export function formatAuraScore(score: number): string {
  return score.toLocaleString()
}

export function getGuildColor(guild: string): string {
  switch (guild) {
    case 'gryvenmoor': return 'text-red-400'
    case 'humberpuff': return 'text-pink-400'  
    case 'slythermere': return 'text-purple-400'
    case 'ravencourt': return 'text-violet-400'
    default: return 'text-gray-500'
  }
}

export function getGuildBg(guild: string): string {
  switch (guild) {
    case 'gryvenmoor': return 'guild-gryvenmoor'
    case 'humberpuff': return 'guild-humberpuff'
    case 'slythermere': return 'guild-slythermere' 
    case 'ravencourt': return 'guild-ravencourt'
    default: return 'bg-gray-500'
  }
}

export function getPowerStars(power: number): string {
  return '⚡'.repeat(Math.max(0, Math.min(5, power)))
}

export function getTimeWindowLabel(window: string): string {
  switch (window) {
    case '24h': return '24 Hours'
    case '48h': return '48 Hours' 
    case '7d': return '7 Days'
    case '30d': return '30 Days'
    case 'all': return 'All Time'
    default: return window
  }
}