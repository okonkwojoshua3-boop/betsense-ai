import Anthropic from '@anthropic-ai/sdk'
import { ParsedBetRawSchema, SuggestionsSchema, type ParsedBet, type ParsedBetRaw } from './types'
import { impliedProbability } from './analysis'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const MODEL = 'claude-haiku-4-5'

function friendlyError(err: unknown): Error {
  console.error('[Claude API error]', err)
  if (err instanceof Anthropic.RateLimitError) {
    return new Error('Claude API rate limit exceeded. Please wait a moment and try again.')
  }
  if (err instanceof Anthropic.AuthenticationError) {
    return new Error('Invalid Claude API key. Check your ANTHROPIC_API_KEY in .env.local.')
  }
  if (err instanceof Anthropic.BadRequestError) {
    const msg = err instanceof Error ? err.message : ''
    if (msg.includes('credit balance')) {
      return new Error('Anthropic API credit balance is too low. Please add credits at console.anthropic.com.')
    }
    return new Error('Invalid request. If uploading an image, try a clearer JPEG or PNG screenshot.')
  }
  return new Error('AI analysis failed. Please try again.')
}

const EXTRACTION_PROMPT = `You are a sports betting slip parser. Extract all information from the provided bet and return STRICT JSON only — no markdown, no code fences, no explanation.

Return this exact structure:
{
  "bookmaker": string or null,
  "totalStake": number or null,
  "potentialPayout": number or null,
  "currency": string (default "USD"),
  "legs": [
    {
      "match": string,
      "market": string,
      "selection": string,
      "odds": number (always decimal format, convert from American/fractional if needed),
      "eventDate": string or null
    }
  ]
}

Rules:
- Convert American odds: +200 → 3.0, -150 → 1.667
- Convert fractional odds: 5/1 → 6.0, 1/2 → 1.5
- Always use decimal odds
- If a field is unknown, use null
- legs array must have at least 1 item`

const SUGGESTIONS_PROMPT = `You are a sharp sports betting analyst with a Gen Z tone. Given a parsed bet, return a JSON array of 3–5 short, actionable suggestions. Be data-informed, direct, and slightly edgy — no fluff.

Return STRICT JSON only — a plain array of strings, no markdown, no code fences.

Example: ["Drop the BTTS leg — it's killing your odds for minimal value.", "Man City at 1.80 is fair value, keep it.", "Consider splitting into 2 separate bets to reduce risk."]`

function stripCodeFences(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim()
}

function validateAndParse<T>(
  raw: string,
  schema: { safeParse: (v: unknown) => { success: boolean; data?: T; error?: unknown } }
): T {
  const stripped = stripCodeFences(raw)
  let parsed: unknown
  try {
    parsed = JSON.parse(stripped)
  } catch {
    throw new Error(`Claude returned invalid JSON: ${stripped.slice(0, 200)}`)
  }
  const result = schema.safeParse(parsed)
  if (!result.success) {
    throw new Error(`Schema validation failed: ${JSON.stringify(result.error)}`)
  }
  return result.data as T
}

function getTextContent(response: Anthropic.Message): string {
  const block = response.content.find(b => b.type === 'text')
  if (!block || block.type !== 'text') throw new Error('No text content in response')
  return block.text
}

function enrichLegs(raw: ParsedBetRaw): ParsedBet {
  return {
    ...raw,
    currency: raw.currency ?? 'USD',
    legs: raw.legs.map((leg, i) => ({
      ...leg,
      id: `leg-${i}`,
      impliedProbability: impliedProbability(leg.odds),
      isActive: true,
      eventDate: leg.eventDate ?? undefined,
    })),
  }
}

export async function parseBetCode(text: string): Promise<ParsedBet> {
  let response: Anthropic.Message
  try {
    response = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: EXTRACTION_PROMPT,
      messages: [{ role: 'user', content: `Parse this bet:\n\n${text}` }],
    })
  } catch (err) {
    throw friendlyError(err)
  }

  const raw = validateAndParse<ParsedBetRaw>(getTextContent(response), ParsedBetRawSchema)
  return enrichLegs(raw)
}

export async function parseBetImage(
  base64: string,
  mediaType: 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp'
): Promise<ParsedBet> {
  let response: Anthropic.Message
  try {
    response = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: EXTRACTION_PROMPT,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
          { type: 'text', text: 'Parse this betting slip image.' },
        ],
      }],
    })
  } catch (err) {
    throw friendlyError(err)
  }

  const raw = validateAndParse<ParsedBetRaw>(getTextContent(response), ParsedBetRawSchema)
  return enrichLegs(raw)
}

export async function generateSuggestions(parsedBet: ParsedBet): Promise<string[]> {
  const summary = {
    bookmaker: parsedBet.bookmaker,
    totalStake: parsedBet.totalStake,
    potentialPayout: parsedBet.potentialPayout,
    legs: parsedBet.legs.map(l => ({
      match: l.match,
      market: l.market,
      selection: l.selection,
      odds: l.odds,
      impliedProbability: l.impliedProbability,
    })),
  }

  let response: Anthropic.Message
  try {
    response = await client.messages.create({
      model: MODEL,
      max_tokens: 512,
      system: SUGGESTIONS_PROMPT,
      messages: [{
        role: 'user',
        content: `Analyse this bet and give suggestions:\n\n${JSON.stringify(summary, null, 2)}`,
      }],
    })
  } catch (err) {
    throw friendlyError(err)
  }

  return validateAndParse<string[]>(getTextContent(response), SuggestionsSchema)
}
