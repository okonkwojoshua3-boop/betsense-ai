'use client'

import { motion } from 'framer-motion'
import { Calendar, TrendingDown, TrendingUp } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { BetLeg } from '@/lib/types'

interface LegCardProps {
  leg: BetLeg
  isWeakest: boolean
  index: number
  onToggle: (id: string) => void
}

export function LegCard({ leg, isWeakest, index, onToggle }: LegCardProps) {
  const impliedPct = (leg.impliedProbability * 100).toFixed(1)
  const isGoodOdds = leg.impliedProbability >= 0.4

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35, ease: 'easeOut' }}
      className={cn(
        'glass-card p-4 transition-all duration-300',
        !leg.isActive && 'opacity-50',
        isWeakest && leg.isActive && 'ring-1 ring-[#ef4444]/40'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm font-semibold text-white truncate">{leg.match}</span>
            {isWeakest && leg.isActive && (
              <Badge variant="red" className="flex-shrink-0">
                <TrendingDown size={10} />
                Weakest
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="purple">{leg.market}</Badge>
            <span className="text-xs text-white/60">{leg.selection}</span>
          </div>
          {leg.eventDate && (
            <div className="flex items-center gap-1 mt-2 text-xs text-white/30">
              <Calendar size={10} />
              {leg.eventDate}
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <Switch
            checked={leg.isActive}
            onCheckedChange={() => onToggle(leg.id)}
            label={`Toggle ${leg.match}`}
          />
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-white font-mono">{leg.odds.toFixed(2)}</span>
            <span className={cn(
              'text-xs font-medium',
              isGoodOdds ? 'text-[#00ff88]' : 'text-[#ef4444]'
            )}>
              {impliedPct}%
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
