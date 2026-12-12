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

    // Extract video ID from various YouTube URL formats
    let videoId = ''
    try {
      const parsed = new URL(url)
      if (parsed.hostname.includes('youtu.be')) {
        videoId = parsed.pathname.slice(1)
      } else if (parsed.pathname.includes('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || ''
      } else {
        videoId = parsed.searchParams.get('v') || ''
      }
    } catch {
      return NextResponse.json(
        { success: false, message: 'Invalid URL format.' },
        { status: 400 }
      )
    }

    if (!videoId) {
      return NextResponse.json(
        { success: false, message: 'Could not extract video ID from URL.' },
        { status: 400 }
      )
    }

    // TODO: Implement actual YouTube transcript extraction
    // Options:
    // 1. YouTube Data API v3 + captions.download
    // 2. youtube-transcript npm package
    // 3. AI Whisper fallback for uncaptioned videos

    // Placeholder response with sample data
    const sampleTranscript = [
      { timestamp: '00:00:00', text: '[Transcript extraction is not yet implemented]', startSeconds: 0 },
      { timestamp: '00:00:05', text: `[Video ID: ${videoId}]`, startSeconds: 5 },
      { timestamp: '00:00:10', text: '[This is a placeholder response. Full implementation coming soon.]', startSeconds: 10 },
    ]

    return NextResponse.json({
      success: true,
      transcript: sampleTranscript,
      rawText: sampleTranscript.map((l) => l.text).join('\n'),
      title: `YouTube Video (${videoId})`,
      videoId,
      videoUrl: url,
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Internal server error.' },
      { status: 500 }
    )
  }
}
