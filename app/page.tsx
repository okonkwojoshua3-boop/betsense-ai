'use client'

import { motion } from 'framer-motion'
import { Brain, Shield, Zap } from 'lucide-react'
import { InputSection } from '@/components/InputSection'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Background gradient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#7c3aed]/8 blur-[120px]" />
        <div className="absolute top-1/2 -left-20 w-[400px] h-[400px] rounded-full bg-[#00ff88]/5 blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center px-4 pt-20 pb-16">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 mb-8"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#00ff88] flex items-center justify-center shadow-lg">
            <Brain size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">BetSense AI</span>
        </motion.div>

        {/* Hero text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center mb-4"
        >
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3 tracking-tight leading-tight">
            Know your odds<br />
            <span className="bg-gradient-to-r from-[#00ff88] to-[#7c3aed] bg-clip-text text-transparent">
              before you bet.
            </span>
          </h1>
          <p className="text-white/50 text-base sm:text-lg max-w-sm mx-auto">
            AI-powered analysis of your betting slip — win probability, risk score, and smart suggestions in seconds.
          </p>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="flex flex-wrap justify-center gap-2 mb-10"
        >
          {[
            { icon: <Zap size={12} />, text: 'Win Probability' },
            { icon: <Shield size={12} />, text: 'Risk Score' },
            { icon: <Brain size={12} />, text: 'AI Suggestions' },
          ].map(({ icon, text }) => (
            <span key={text} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/8 text-xs text-white/60">
              <span className="text-[#00ff88]">{icon}</span>
              {text}
            </span>
          ))}
        </motion.div>

        {/* Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="w-full max-w-lg"
        >
          <InputSection />
        </motion.div>

        <p className="mt-8 text-xs text-white/20 text-center max-w-xs">
          For informational purposes only. No bets are placed. Gamble responsibly.
        </p>
      </div>
    </main>
  )
}
