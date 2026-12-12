import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import { checkIsDuplicate } from '@/lib/content/duplicate-detector'

export async function GET(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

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
