import { NextRequest, NextResponse } from 'next/server'
import sharp from 'sharp'
import { parseBetImage, generateSuggestions } from '@/lib/claude'
import { checkRateLimit } from '@/lib/rateLimit'

const MAX_SIZE_BYTES = 6 * 1024 * 1024 // 6MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const
type AllowedType = typeof ALLOWED_TYPES[number]

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown'
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ success: false, error: 'Rate limit exceeded. Try again in a minute.' }, { status: 429 })
  }

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid form data.' }, { status: 400 })
  }

  const file = formData.get('image') as File | null
  if (!file) {
    return NextResponse.json({ success: false, error: 'No image provided.' }, { status: 400 })
  }

  const mimeType = file.type.toLowerCase()

  if (mimeType === 'image/heic' || mimeType === 'image/heif') {
    return NextResponse.json({
      success: false,
      error: 'HEIC/HEIF images are not supported. Please export your screenshot as JPEG or PNG first.',
    }, { status: 400 })
  }

  if (!ALLOWED_TYPES.includes(mimeType as AllowedType)) {
    return NextResponse.json({ success: false, error: 'Unsupported image type. Use JPEG, PNG, or WebP.' }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())

  if (buffer.byteLength > MAX_SIZE_BYTES) {
    return NextResponse.json({ success: false, error: 'Image too large. Max 6MB.' }, { status: 400 })
  }

  try {
    // Compress: auto-rotate (EXIF) → resize max 1200px → JPEG 85%
    const compressed = await sharp(buffer)
      .rotate() // auto-rotate based on EXIF
      .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer()

    const base64 = compressed.toString('base64')
    const parsedBet = await parseBetImage(base64, 'image/jpeg')
    const suggestions = await generateSuggestions(parsedBet)

    return NextResponse.json({ success: true, parsedBet, suggestions })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Image analysis failed.'
    console.error('[/api/analyze/upload] Full error:', err)
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
