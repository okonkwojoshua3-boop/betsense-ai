'use client'

import { motion } from 'framer-motion'
import { Lightbulb } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'

interface SuggestionPanelProps {
  suggestions: string[]
}

export function SuggestionPanel({ suggestions }: SuggestionPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb size={16} className="text-[#f59e0b]" />
          AI Suggestions
        </CardTitle>
      </CardHeader>
      <div className="flex flex-col gap-3">
        {suggestions.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 + 0.2, duration: 0.3 }}
            className="flex gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]"
          >
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#7c3aed]/20 text-[#a78bfa] text-xs font-bold flex items-center justify-center mt-0.5">
              {i + 1}
            </span>
            <p className="text-sm text-white/80 leading-relaxed">{s}</p>
          </motion.div>
        ))}
      </div>
    </Card>
  )
}
