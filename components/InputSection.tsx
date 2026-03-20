'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { DropZone } from '@/components/DropZone'
import type { ParsedBet } from '@/lib/types'

const LOADING_PHASES = [
  'Reading your bet...',
  'Analysing odds...',
  'Generating insights...',
]

export function InputSection() {
  const router = useRouter()
  const [betCode, setBetCode] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingPhase, setLoadingPhase] = useState(0)

  useEffect(() => {
    if (!loading) { setLoadingPhase(0); return }
    const t1 = setTimeout(() => setLoadingPhase(1), 1500)
    const t2 = setTimeout(() => setLoadingPhase(2), 3500)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [loading])

  async function analyzeCode() {
    if (!betCode.trim()) { toast.error('Enter your bet code first.'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/analyze/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ betCode: betCode.trim() }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error ?? 'Analysis failed.')
      navigateToResults(data.parsedBet, data.suggestions)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function analyzeImage() {
    if (!imageFile) { toast.error('Upload a betting slip image first.'); return }
    setLoading(true)
    try {
      const form = new FormData()
      form.append('image', imageFile)
      const res = await fetch('/api/analyze/upload', { method: 'POST', body: form })
      const data = await res.json()
      if (!data.success) throw new Error(data.error ?? 'Image analysis failed.')
      navigateToResults(data.parsedBet, data.suggestions)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  function navigateToResults(parsedBet: ParsedBet, suggestions: string[]) {
    const json = JSON.stringify({ parsedBet, suggestions })
    const param = btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '')
    router.push(`/analyze?data=${param}`)
  }

  return (
    <div className="w-full max-w-lg mx-auto">
      <Tabs defaultValue="code">
        <TabsList className="w-full">
          <TabsTrigger value="code">Enter Bet Details</TabsTrigger>
          <TabsTrigger value="upload">Upload Slip</TabsTrigger>
        </TabsList>

        <TabsContent value="code">
          <div className="flex flex-col gap-3">
            <textarea
              value={betCode}
              onChange={e => setBetCode(e.target.value)}
              placeholder={`Paste your bet details here, e.g.\n\nMatch: Man City vs Arsenal\nMarket: Match Result\nSelection: Man City\nOdds: 2.10\n\nMatch: Liverpool vs Chelsea\nMarket: BTTS\nSelection: Yes\nOdds: 1.75\n\nStake: $20`}
              disabled={loading}
              rows={8}
              className="w-full bg-[#111118] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 focus:border-[#7c3aed]/50 transition-all resize-none leading-relaxed"
            />
            <Button
              size="lg"
              className="w-full"
              onClick={analyzeCode}
              loading={loading}
            >
              {!loading && <Zap size={16} />}
              {loading ? LOADING_PHASES[loadingPhase] : 'Analyse Bet'}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="upload">
          <div className="flex flex-col gap-3">
            <DropZone onFile={setImageFile} disabled={loading} />
            <Button
              size="lg"
              className="w-full"
              onClick={analyzeImage}
              loading={loading}
              disabled={!imageFile}
            >
              {!loading && <Zap size={16} />}
              {loading ? LOADING_PHASES[loadingPhase] : 'Analyse Slip'}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
