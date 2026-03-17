import { z } from 'zod'

export interface BetLeg {
  id: string
  match: string
  market: string
  selection: string
  odds: number
  eventDate?: string
  impliedProbability: number
  isActive: boolean
}

export interface ParsedBet {
  bookmaker: string | null
  totalStake: number | null
  potentialPayout: number | null
  currency: string
  legs: BetLeg[]
}

export interface BetAnalysis {
  parsedBet: ParsedBet
  totalProbability: number
  totalProbabilityPercent: number
  riskScore: number
  riskLevel: 'low' | 'medium' | 'high' | 'extreme'
  weakestLegId: string | null
  adjustedOdds: number
  adjustedPayout: number | null
  suggestions: string[]
}

// Zod schemas for Claude output validation
export const BetLegRawSchema = z.object({
  match: z.string(),
  market: z.string(),
  selection: z.string(),
  odds: z.number().positive(),
  eventDate: z.string().optional().nullable(),
})

export const ParsedBetRawSchema = z.object({
  bookmaker: z.string().nullable(),
  totalStake: z.number().nullable(),
  potentialPayout: z.number().nullable(),
  currency: z.string().default('USD'),
  legs: z.array(BetLegRawSchema).min(1),
})

export type ParsedBetRaw = z.infer<typeof ParsedBetRawSchema>

export const SuggestionsSchema = z.array(z.string()).min(1).max(10)

export interface AnalyzeCodeRequest {
  betCode: string
}

export interface AnalyzeUploadResponse {
  success: boolean
  parsedBet?: ParsedBet
  suggestions?: string[]
  error?: string
}
