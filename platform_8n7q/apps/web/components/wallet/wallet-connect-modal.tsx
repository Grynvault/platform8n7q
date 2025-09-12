'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { connectWallet, wallets } from '@/lib/wallets'
import { useWalletStore } from '@/lib/wallet-store'
import { auraApi, guildsApi } from '@/lib/api'

interface WalletConnectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WalletConnectModal({ open, onOpenChange }: WalletConnectModalProps) {
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const { connect } = useWalletStore()
  
  // Handle escape key to close modal
  useEffect(() => {
    if (!open) return
    
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onOpenChange(false)
      }
    }
    
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [open, onOpenChange])
  
  // Ensure we're mounted before rendering portal
  useEffect(() => {
    setMounted(true)
  }, [])
  
  if (!open || !mounted) return null;

  const handleConnect = async (walletId: string) => {
    setConnecting(true);
    setError(null);
    
    try {
      console.log(`Connecting to ${walletId}...`);
      
      // Connect wallet and verify signature
      const connectionResult = await connectWallet(walletId);
      
      // Store connection in state
      connect(connectionResult);
      
      // Fetch initial guild power and guild assignment
      try {
        const [auraData, guildData] = await Promise.all([
          auraApi.getScore(connectionResult.address),
          guildsApi.getAssignment(connectionResult.address)
        ]);
        
        useWalletStore.getState().updateAura(auraData.totalScore, guildData.guild);
      } catch (fetchError) {
        console.warn('Could not fetch initial guild power/guild data:', fetchError);
      }
      
      onOpenChange(false);
      console.log(`✅ Successfully connected to ${wallets.find(w => w.id === walletId)?.name}!`);
      
    } catch (error: any) {
      console.error('Connection failed:', error);
      setError(error.message || 'Connection failed. Please try again.');
    } finally {
      setConnecting(false);
    }
  };

  const modalContent = (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
      onClick={() => onOpenChange(false)}
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100vw', 
        height: '100vh',
        zIndex: 9999 
      }}
    >
      <Card 
        className="w-full max-w-md bg-readable-dark border-rose-600/30 shadow-2xl animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-high-contrast">Connect Wallet</h2>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-slate-400 hover:text-white hover:bg-slate-700 rounded-full w-8 h-8 p-0"
            >
              ✕
            </Button>
          </div>
          
          <p className="text-medium-contrast mb-6">
            Choose your preferred Bitcoin wallet to connect and discover your Guild Power.
          </p>
          
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}
          
          <div className="space-y-3">
            {wallets.map((wallet) => {
              const isInstalled = typeof window !== 'undefined' ? wallet.isInstalled() : false;
              return (
                <Button
                  key={wallet.id}
                  variant="outline"
                  className={`w-full p-4 h-auto border-slate-600 text-left ${
                    isInstalled 
                      ? 'bg-slate-700/50 hover:bg-slate-600' 
                      : 'bg-slate-800/50 opacity-50 cursor-not-allowed'
                  }`}
                  onClick={() => handleConnect(wallet.id)}
                  disabled={connecting || !isInstalled}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{wallet.icon}</span>
                    <div>
                      <div className="font-semibold text-white">{wallet.name}</div>
                      <div className="text-sm text-slate-400">
                        {connecting 
                          ? 'Connecting...' 
                          : !isInstalled 
                            ? 'Not installed' 
                            : 'Click to connect'
                        }
                      </div>
                    </div>
                  </div>
                </Button>
              )
            })}
          </div>
          
          <div className="mt-6 text-center text-sm text-slate-400">
            <p>By connecting, you agree to sign a message to verify wallet ownership.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return createPortal(modalContent, document.body);
}