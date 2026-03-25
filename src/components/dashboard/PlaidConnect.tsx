'use client'

import { useState, useCallback } from 'react'
import { Link2, CheckCircle, Loader2 } from 'lucide-react'

declare global {
  interface Window {
    Plaid: {
      create: (config: any) => { open: () => void; destroy: () => void }
    }
  }
}

export default function PlaidConnect() {
  const [loading, setLoading] = useState(false)
  const [connected, setConnected] = useState(false)

  const openPlaidLink = useCallback(async () => {
    setLoading(true)
    try {
      // Get link token
      const res = await fetch('/api/plaid/create-link-token', { method: 'POST' })
      const { link_token, error } = await res.json()

      if (error) {
        console.error('Failed to create link token:', error)
        alert('Failed to connect to Plaid. Check your API credentials.')
        return
      }

      // Load Plaid Link script if not already loaded
      if (!window.Plaid) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script')
          script.src = 'https://cdn.plaid.com/link/v2/stable/link-initialize.js'
          script.onload = () => resolve()
          script.onerror = () => reject(new Error('Failed to load Plaid script'))
          document.head.appendChild(script)
        })
      }

      const handler = window.Plaid.create({
        token: link_token,
        onSuccess: async (public_token: string, metadata: any) => {
          setLoading(true)
          const exchangeRes = await fetch('/api/plaid/exchange-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_token, metadata }),
          })
          const result = await exchangeRes.json()
          if (result.success) {
            setConnected(true)
            window.location.reload()
          }
          setLoading(false)
        },
        onExit: () => setLoading(false),
        onEvent: (eventName: string) => {
          console.log('Plaid event:', eventName)
        },
      })

      handler.open()
    } catch (err) {
      console.error('Plaid error:', err)
      setLoading(false)
    }
  }, [])

  if (connected) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
        style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--green)', border: '1px solid rgba(16,185,129,0.25)' }}>
        <CheckCircle size={14} />
        Connected
      </div>
    )
  }

  return (
    <button
      onClick={openPlaidLink}
      disabled={loading}
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-90 disabled:opacity-60"
      style={{ background: 'var(--accent)', color: 'white' }}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />}
      {loading ? 'Connecting…' : 'Connect Bank'}
    </button>
  )
}
