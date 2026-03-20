'use client'

import { useState, useMemo, useCallback, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, Share2, Brain } from 'lucide-react'
import { SimulationBar } from '@/components/SimulationBar'
import { AnalysisCard } from '@/components/AnalysisCard'
import { LegCard } from '@/components/LegCard'
import { SuggestionPanel } from '@/components/SuggestionPanel'
import { Button } from '@/components/ui/button'
import { analyzeBet, allActiveVersion, toggleLeg } from '@/lib/analysis'
import type { ParsedBet } from '@/lib/types'

function AnalyzePage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [parsedBet, setParsedBet] = useState<ParsedBet | null>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const data = searchParams.get('data')
    let decoded: { parsedBet: ParsedBet; suggestions: string[] } | null = null
    let decodeError: string | null = null

    if (!data) {
      decodeError = 'No analysis data found.'
    } else {
      try {
        decoded = JSON.parse(decodeURIComponent(escape(atob(
          data.replace(/-/g, '+').replace(/_/g, '/')
        ))))
      } catch {
        decodeError = 'Could not decode analysis data.'
      }
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (decoded) { setParsedBet(decoded.parsedBet); setSuggestions(decoded.suggestions ?? []) }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (decodeError) setError(decodeError)
  }, [searchParams])

  const analysis = useMemo(() => {
    if (!parsedBet) return null
    return analyzeBet(parsedBet, suggestions)
  }, [parsedBet, suggestions])

  const originalAnalysis = useMemo(() => {
    if (!parsedBet) return null
    return analyzeBet(allActiveVersion(parsedBet), suggestions)
  }, [parsedBet, suggestions])

  const handleToggle = useCallback((id: string) => {
    setParsedBet(prev => prev ? toggleLeg(prev, id) : prev)
  }, [])

  function handleShare() {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied to clipboard!')
  }

  if (error) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4 bg-[#0a0a0f]">
        <p className="text-white/50 text-sm mb-4">{error}</p>
        <Button variant="secondary" onClick={() => router.push('/')}>
          <ArrowLeft size={14} /> Go Back
        </Button>
      </main>
    )
  }

  if (!analysis || !originalAnalysis || !parsedBet) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#00ff88] flex items-center justify-center animate-pulse">
            <Brain size={20} className="text-white" />
          </div>
          <p className="text-white/40 text-sm">Loading analysis...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-[#7c3aed]/6 blur-[120px]" />
      </div>

      {/* Simulation bar */}
      <SimulationBar analysis={analysis} originalAnalysis={originalAnalysis} />

      <div className="relative z-10 flex flex-col gap-4 px-4 py-6 max-w-xl mx-auto w-full">
        {/* Nav */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-1.5 text-sm text-white/50 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} />
            New Analysis
          </button>
          <Button variant="ghost" size="sm" onClick={handleShare}>
            <Share2 size={13} />
            Share
          </Button>
        </div>

        {/* Analysis overview */}
        <AnalysisCard analysis={analysis} />

        {/* Legs */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider px-1">
            Bet Legs — toggle to simulate
          </h3>
          {parsedBet.legs.map((leg, i) => (
            <LegCard
              key={leg.id}
              leg={leg}
              isWeakest={analysis.weakestLegId === leg.id}
              index={i}
              onToggle={handleToggle}
            />
          ))}
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: parsedBet.legs.length * 0.07 + 0.2 }}
          >
            <SuggestionPanel suggestions={suggestions} />
          </motion.div>
        )}
      </div>
    </main>
  )
}

export default function AnalyzePageWrapper() {
  return (
    <Suspense>
      <AnalyzePage />
    </Suspense>
  )
}
