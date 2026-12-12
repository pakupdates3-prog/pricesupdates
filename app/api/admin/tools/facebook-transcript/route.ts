import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await request.json()
    const { url } = body

    if (!url) {
      return NextResponse.json(
        { success: false, message: 'URL is required.' },
        { status: 400 }
      )
    }

    // TODO: Implement actual Facebook video transcript extraction
    // This could use:
    // 1. Native caption extraction from Facebook's embed API
    // 2. AI Whisper fallback for audio-to-text
    // 3. Third-party transcript services

    // Placeholder response with sample data
    const sampleTranscript = [
      { timestamp: '00:00:00', text: '[Transcript extraction is not yet implemented]' },
      { timestamp: '00:00:05', text: `[Video URL received: ${url}]` },
      { timestamp: '00:00:10', text: '[This is a placeholder response. Full implementation coming soon.]' },
    ]

    return NextResponse.json({
      success: true,
      transcript: sampleTranscript,
      rawText: sampleTranscript.map((l) => `[${l.timestamp}] ${l.text}`).join('\n'),
      videoUrl: url,
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Internal server error.' },
      { status: 500 }
    )
  }
}
