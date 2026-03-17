'use client'

import { cn } from '@/lib/utils'
import type { BetAnalysis } from '@/lib/types'

interface RiskBadgeProps {
  riskLevel: BetAnalysis['riskLevel']
  riskScore: number
  className?: string
}

const config = {
  low: { label: 'Low Risk', color: 'text-[#00ff88]', bg: 'bg-[#00ff88]/10', border: 'border-[#00ff88]/30', dot: 'bg-[#00ff88]' },
  medium: { label: 'Medium Risk', color: 'text-[#f59e0b]', bg: 'bg-[#f59e0b]/10', border: 'border-[#f59e0b]/30', dot: 'bg-[#f59e0b]' },
  high: { label: 'High Risk', color: 'text-[#ef4444]', bg: 'bg-[#ef4444]/10', border: 'border-[#ef4444]/30', dot: 'bg-[#ef4444]' },
  extreme: { label: 'Extreme Risk', color: 'text-[#ef4444]', bg: 'bg-[#ef4444]/10', border: 'border-[#ef4444]/30', dot: 'bg-[#ef4444]' },
}

export function RiskBadge({ riskLevel, riskScore, className }: RiskBadgeProps) {
  const c = config[riskLevel]
  const isPulsing = riskLevel === 'extreme'

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <div className={cn(
        'relative flex items-center gap-2 px-4 py-2 rounded-full border font-semibold text-sm',
        c.bg, c.border, c.color
      )}>
        <span className={cn(
          'relative w-2 h-2 rounded-full flex-shrink-0',
          c.dot,
          isPulsing && 'pulse-ring'
        )} />
        {c.label}
      </div>
      <span className="text-xs text-white/40 font-mono">Risk Score: {riskScore}/100</span>
    </div>
  )
}
