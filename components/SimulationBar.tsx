'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Activity } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { BetAnalysis } from '@/lib/types'

interface SimulationBarProps {
  analysis: BetAnalysis
  originalAnalysis: BetAnalysis
}

export function SimulationBar({ analysis, originalAnalysis }: SimulationBarProps) {
  const activeCount = analysis.parsedBet.legs.filter(l => l.isActive).length
  const totalCount = analysis.parsedBet.legs.length
  const hasChanges = activeCount < totalCount

  const probDelta = analysis.totalProbabilityPercent - originalAnalysis.totalProbabilityPercent
  const riskDelta = analysis.riskScore - originalAnalysis.riskScore

  return (
    <div className="sticky top-0 z-30 py-3 px-4 bg-[#111118]/80 backdrop-blur-md border-b border-white/[0.06]">
      <div className="max-w-xl mx-auto flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-[#7c3aed]" />
          <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">Live Simulation</span>
          <span className={cn(
            'text-xs font-bold px-2 py-0.5 rounded-full',
            hasChanges ? 'bg-[#f59e0b]/15 text-[#f59e0b]' : 'bg-white/5 text-white/30'
          )}>
            {activeCount}/{totalCount} legs
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Stat
            label="Win Prob"
            value={`${analysis.totalProbabilityPercent}%`}
            delta={hasChanges ? probDelta : undefined}
            deltaPositive
          />
          <Stat
            label="Risk Score"
            value={`${analysis.riskScore}`}
            delta={hasChanges ? riskDelta : undefined}
            deltaPositive={false}
          />
          {analysis.adjustedPayout != null && (
            <Stat
              label="Payout"
              value={`${analysis.parsedBet.currency} ${analysis.adjustedPayout.toFixed(2)}`}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  delta,
  deltaPositive,
}: {
  label: string
  value: string
  delta?: number
  deltaPositive?: boolean
}) {
  const isGood = deltaPositive ? (delta ?? 0) > 0 : (delta ?? 0) < 0
  const deltaStr = delta != null ? `${delta > 0 ? '+' : ''}${delta.toFixed(1)}` : null

  return (
    <div className="flex flex-col items-end">
      <span className="text-[10px] text-white/30 uppercase tracking-wider">{label}</span>
      <div className="flex items-center gap-1">
        <span className="text-sm font-bold text-white tabular-nums">{value}</span>
        <AnimatePresence>
          {deltaStr && (
            <motion.span
              key={deltaStr}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(
                'text-[10px] font-semibold',
                isGood ? 'text-[#00ff88]' : 'text-[#ef4444]'
              )}
            >
              {deltaStr}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
