'use client'

import { motion } from 'framer-motion'
import { DollarSign, Hash, Layers } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ProbabilityGauge } from '@/components/ProbabilityGauge'
import { RiskBadge } from '@/components/RiskBadge'
import type { BetAnalysis } from '@/lib/types'

interface AnalysisCardProps {
  analysis: BetAnalysis
}

export function AnalysisCard({ analysis }: AnalysisCardProps) {
  const { parsedBet, totalProbability, riskScore, riskLevel, adjustedOdds, adjustedPayout } = analysis

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <Card className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-bold text-white">Bet Analysis</h2>
            {parsedBet.bookmaker && (
              <div className="flex items-center gap-1.5 mt-1">
                <Badge variant="purple">{parsedBet.bookmaker}</Badge>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {parsedBet.totalStake != null && (
              <div className="flex items-center gap-1.5 text-sm text-white/60">
                <DollarSign size={13} />
                <span>Stake: <span className="text-white font-semibold">{parsedBet.currency} {parsedBet.totalStake}</span></span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-sm text-white/60">
              <Layers size={13} />
              <span><span className="text-white font-semibold">{parsedBet.legs.length}</span> legs</span>
            </div>
          </div>
        </div>

        {/* Gauge + Risk */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-around">
          <ProbabilityGauge probability={totalProbability} />
          <RiskBadge riskLevel={riskLevel} riskScore={riskScore} />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3">
          <StatItem
            label="Combined Odds"
            value={adjustedOdds.toFixed(2)}
            icon={<Hash size={13} />}
          />
          {adjustedPayout != null && (
            <StatItem
              label="Potential Payout"
              value={`${parsedBet.currency} ${adjustedPayout.toFixed(2)}`}
              icon={<DollarSign size={13} />}
            />
          )}
        </div>
      </Card>
    </motion.div>
  )
}

function StatItem({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
      <div className="flex items-center gap-1 text-[11px] text-white/40 uppercase tracking-wider">
        {icon}
        {label}
      </div>
      <span className="text-base font-bold text-white font-mono">{value}</span>
    </div>
  )
}
