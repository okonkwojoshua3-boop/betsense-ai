'use client'

import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

interface ProbabilityGaugeProps {
  probability: number // 0–1
  className?: string
}

function getProbabilityColor(p: number): string {
  if (p >= 0.3) return '#00ff88'
  if (p >= 0.15) return '#f59e0b'
  return '#ef4444'
}

export function ProbabilityGauge({ probability, className }: ProbabilityGaugeProps) {
  const size = 180
  const strokeWidth = 14
  const radius = (size - strokeWidth) / 2
  const circumference = Math.PI * radius // half circle

  // clamp
  const p = Math.min(1, Math.max(0, probability))
  const targetOffset = circumference * (1 - p)

  const dashOffset = useMotionValue(circumference)
  const springOffset = useSpring(dashOffset, { stiffness: 80, damping: 20 })

  useEffect(() => {
    dashOffset.set(targetOffset)
  }, [targetOffset, dashOffset])

  const color = getProbabilityColor(p)
  const percent = (p * 100).toFixed(1)

  const cx = size / 2
  const cy = size / 2

  return (
    <div className={`flex flex-col items-center gap-3 ${className ?? ''}`}>
      <div className="relative" style={{ width: size, height: size / 2 + strokeWidth / 2 }}>
        <svg
          width={size}
          height={size / 2 + strokeWidth}
          viewBox={`0 0 ${size} ${size / 2 + strokeWidth}`}
          className="overflow-visible"
        >
          {/* Background arc */}
          <path
            d={`M ${strokeWidth / 2} ${cy} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${cy}`}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Animated foreground arc */}
          <motion.path
            d={`M ${strokeWidth / 2} ${cy} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${cy}`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            style={{ strokeDashoffset: springOffset }}
            filter="url(#glow)"
          />
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>

        {/* Center label */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
          <motion.span
            className="text-3xl font-bold tabular-nums"
            style={{ color }}
            key={percent}
          >
            {percent}%
          </motion.span>
          <span className="text-xs text-white/40 mt-0.5">Win Probability</span>
        </div>
      </div>
    </div>
  )
}
