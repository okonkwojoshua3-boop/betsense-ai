import * as React from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'green' | 'amber' | 'red' | 'purple' | 'muted'
}

export function Badge({ variant = 'muted', className, children, ...props }: BadgeProps) {
  const variants = {
    green: 'bg-[#00ff88]/15 text-[#00ff88] border-[#00ff88]/30',
    amber: 'bg-[#f59e0b]/15 text-[#f59e0b] border-[#f59e0b]/30',
    red: 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30',
    purple: 'bg-[#7c3aed]/15 text-[#a78bfa] border-[#7c3aed]/30',
    muted: 'bg-white/5 text-white/60 border-white/10',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
