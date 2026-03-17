import type { BetLeg, ParsedBet, BetAnalysis } from './types'

export function impliedProbability(odds: number): number {
  return 1 / odds
}

export function stdDev(values: number[]): number {
  if (values.length === 0) return 0
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length
  return Math.sqrt(variance)
}

export function computeRiskScore(legs: BetLeg[]): number {
  if (legs.length === 0) return 0
  const n = legs.length
  const odds = legs.map(l => l.odds)
  const avgOdds = odds.reduce((a, b) => a + b, 0) / odds.length
  const sd = stdDev(odds)
  const raw = n * 5 + (avgOdds - 1) * 12 + sd * 15
  return Math.min(100, Math.max(0, Math.round(raw)))
}

export function riskLevel(score: number): BetAnalysis['riskLevel'] {
  if (score < 25) return 'low'
  if (score < 50) return 'medium'
  if (score < 75) return 'high'
  return 'extreme'
}

export function computeTotalProbability(legs: BetLeg[]): number {
  if (legs.length === 0) return 0
  return legs.reduce((prod, leg) => prod * leg.impliedProbability, 1)
}

export function findWeakestLeg(legs: BetLeg[]): string | null {
  if (legs.length === 0) return null
  return legs.reduce((weakest, leg) =>
    leg.impliedProbability < weakest.impliedProbability ? leg : weakest
  ).id
}

export function computeAdjustedOdds(legs: BetLeg[]): number {
  if (legs.length === 0) return 1
  return legs.reduce((prod, leg) => prod * leg.odds, 1)
}

export function toggleLeg(parsedBet: ParsedBet, id: string): ParsedBet {
  return {
    ...parsedBet,
    legs: parsedBet.legs.map(leg =>
      leg.id === id ? { ...leg, isActive: !leg.isActive } : leg
    ),
  }
}

export function analyzeBet(parsedBet: ParsedBet, suggestions: string[]): BetAnalysis {
  const activeLegs = parsedBet.legs.filter(l => l.isActive)
  const totalProb = computeTotalProbability(activeLegs)
  const riskScore = computeRiskScore(activeLegs)
  const adjustedOdds = computeAdjustedOdds(activeLegs)
  const adjustedPayout =
    parsedBet.totalStake != null ? parsedBet.totalStake * adjustedOdds : null

  return {
    parsedBet,
    totalProbability: totalProb,
    totalProbabilityPercent: parseFloat((totalProb * 100).toFixed(2)),
    riskScore,
    riskLevel: riskLevel(riskScore),
    weakestLegId: findWeakestLeg(activeLegs),
    adjustedOdds: parseFloat(adjustedOdds.toFixed(2)),
    adjustedPayout: adjustedPayout != null ? parseFloat(adjustedPayout.toFixed(2)) : null,
    suggestions,
  }
}

export function allActiveVersion(parsedBet: ParsedBet): ParsedBet {
  return {
    ...parsedBet,
    legs: parsedBet.legs.map(leg => ({ ...leg, isActive: true })),
  }
}
