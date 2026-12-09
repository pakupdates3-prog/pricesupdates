import { NextResponse } from 'next/server'
import { checkIsDuplicate } from '@/lib/content/duplicate-detector'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const name = searchParams.get('name') || ''

    if (!name.trim()) {
      return NextResponse.json({ isDuplicate: false, similarity: 0 })
    }

    const result = await checkIsDuplicate(name.trim())
    return NextResponse.json(result)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
