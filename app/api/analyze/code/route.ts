import { NextRequest, NextResponse } from 'next/server'
import { parseBetCode, generateSuggestions } from '@/lib/claude'
import { checkRateLimit } from '@/lib/rateLimit'

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown'
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ success: false, error: 'Rate limit exceeded. Try again in a minute.' }, { status: 429 })
  }

  let body: { betCode?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request body.' }, { status: 400 })
  }

  const betCode = body.betCode?.trim()
  if (!betCode || betCode.length < 5) {
    return NextResponse.json({ success: false, error: 'Bet code is too short.' }, { status: 400 })
  }
  if (betCode.length > 5000) {
    return NextResponse.json({ success: false, error: 'Bet code is too long (max 5000 chars).' }, { status: 400 })
  }

  try {
    const parsedBet = await parseBetCode(betCode)
    const suggestions = await generateSuggestions(parsedBet)
    return NextResponse.json({ success: true, parsedBet, suggestions })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Analysis failed.'
    console.error('[/api/analyze/code]', message)
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
