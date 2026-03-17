'use client'

import * as TabsPrimitive from '@radix-ui/react-tabs'
import { cn } from '@/lib/utils'

export const Tabs = TabsPrimitive.Root

export function TabsList({ className, ...props }: TabsPrimitive.TabsListProps) {
  return (
    <TabsPrimitive.List
      className={cn(
        'flex gap-1 p-1 bg-[#111118] border border-white/6 rounded-xl',
        className
      )}
      {...props}
    />
  )
}

export function TabsTrigger({ className, ...props }: TabsPrimitive.TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200',
        'text-white/50 hover:text-white/80',
        'data-[state=active]:bg-[#1a1a24] data-[state=active]:text-white data-[state=active]:shadow-sm',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] cursor-pointer',
        className
      )}
      {...props}
    />
  )
}

export function TabsContent({ className, ...props }: TabsPrimitive.TabsContentProps) {
  return (
    <TabsPrimitive.Content
      className={cn('focus-visible:outline-none mt-4', className)}
      {...props}
    />
  )
}
