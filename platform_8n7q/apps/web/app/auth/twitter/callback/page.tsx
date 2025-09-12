'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { socialApi } from '@/lib/api'
import { useWalletStore } from '@/lib/wallet-store'

type CallbackState = 
  | { type: 'loading'; phase: 'initial' | 'processing' | 'retrying' }
  | { type: 'success'; username: string }
  | { type: 'error'; message: string }

function TwitterCallbackContent() {
  const [state, setState] = useState<CallbackState>({ type: 'loading', phase: 'initial' })
  const router = useRouter()
  const searchParams = useSearchParams()
  const { linkTwitter } = useWalletStore()

  useEffect(() => {
    const handleCallback = async () => {
      // Initial loading state
      await new Promise(resolve => setTimeout(resolve, 500))

      const code = searchParams.get('code')
      const state = searchParams.get('state') 
      const error = searchParams.get('error')

      // Handle definite failures immediately
      if (error) {
        setState({ type: 'error', message: 'Twitter authentication was cancelled or failed.' })
        setTimeout(() => router.push('/'), 3000)
        return
      }

      if (!code || !state) {
        setState({ type: 'error', message: 'Invalid callback parameters.' })
        setTimeout(() => router.push('/'), 3000)
        return
      }

      // Start processing
      setState({ type: 'loading', phase: 'processing' })

      // Track start time for 20-second minimum wait
      const startTime = Date.now()
      const MIN_WAIT_TIME = 20000 // 20 seconds

      try {
        const result = await socialApi.linkTwitter(code, state)
        
        if (result.success) {
          linkTwitter(true)
          setState({ type: 'success', username: result.profile.username })
          setTimeout(() => router.push('/'), 3000)
          return
        }

        // API returned error response - wait minimum time before showing failure
        const elapsed = Date.now() - startTime
        const remainingWait = Math.max(0, MIN_WAIT_TIME - elapsed)
        
        if (remainingWait > 0) {
          setState({ type: 'loading', phase: 'retrying' })
          await new Promise(resolve => setTimeout(resolve, remainingWait))
        }
        
        setState({ type: 'error', message: result.error || 'Twitter linking failed' })
        setTimeout(() => router.push('/'), 3000)

      } catch (networkError: any) {
        console.error('Network error, attempting retry:', networkError)
        
        // Show retry state and attempt once more
        setState({ type: 'loading', phase: 'retrying' })
        await new Promise(resolve => setTimeout(resolve, 3000))

        try {
          const retryResult = await socialApi.linkTwitter(code, state)
          
          if (retryResult.success) {
            linkTwitter(true)
            setState({ type: 'success', username: retryResult.profile.username })
            setTimeout(() => router.push('/'), 3000)
            return
          }
          
          // Ensure we've waited at least 20 seconds total before showing error
          const elapsed = Date.now() - startTime
          const remainingWait = Math.max(0, MIN_WAIT_TIME - elapsed)
          
          if (remainingWait > 0) {
            await new Promise(resolve => setTimeout(resolve, remainingWait))
          }
          
          setState({ type: 'error', message: 'Connection failed after retry.' })
          setTimeout(() => router.push('/'), 3000)
        } catch (retryError) {
          console.error('Retry also failed:', retryError)
          
          // Ensure we've waited at least 20 seconds total before showing error
          const elapsed = Date.now() - startTime
          const remainingWait = Math.max(0, MIN_WAIT_TIME - elapsed)
          
          if (remainingWait > 0) {
            await new Promise(resolve => setTimeout(resolve, remainingWait))
          }
          
          setState({ type: 'error', message: 'Connection failed after retry.' })
          setTimeout(() => router.push('/'), 3000)
        }
      }
    }

    handleCallback()
  }, [searchParams, router, linkTwitter])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center px-4">
      <Card className="w-full max-w-md bg-slate-800 border-slate-700">
        <CardContent className="p-8 text-center">
          <div className="mb-6">
            {state.type === 'loading' && (
              <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
            )}
            {state.type === 'success' && (
              <div className="text-4xl text-green-500 mb-2">✅</div>
            )}
            {state.type === 'error' && (
              <div className="text-4xl text-red-500 mb-2">❌</div>
            )}
          </div>
          
          <h1 className="text-xl font-bold text-white mb-4">
            {state.type === 'loading' && state.phase === 'initial' && 'Connecting to Twitter...'}
            {state.type === 'loading' && state.phase === 'processing' && 'Processing Connection...'}
            {state.type === 'loading' && state.phase === 'retrying' && 'Retrying Connection...'}
            {state.type === 'success' && 'Twitter Connected!'}
            {state.type === 'error' && 'Connection Failed'}
          </h1>
          
          <p className="text-slate-300 mb-6">
            {state.type === 'loading' && state.phase === 'initial' && 'Setting up your Twitter connection...'}
            {state.type === 'loading' && state.phase === 'processing' && 'Creating your profile...'}
            {state.type === 'loading' && state.phase === 'retrying' && 'Connection issue detected, trying again...'}
            {state.type === 'success' && `Successfully linked Twitter account: @${state.username}`}
            {state.type === 'error' && state.message}
          </p>
          
          <div className="text-sm text-slate-400">
            {state.type !== 'error' && 'Redirecting you back to the main page...'}
            {state.type === 'error' && 'Redirecting back in a moment...'}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function TwitterCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center px-4">
        <Card className="w-full max-w-md bg-slate-800 border-slate-700">
          <CardContent className="p-8 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <h1 className="text-xl font-bold text-white">Loading...</h1>
          </CardContent>
        </Card>
      </div>
    }>
      <TwitterCallbackContent />
    </Suspense>
  )
}