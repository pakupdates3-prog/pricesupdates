import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/require-admin'
import { listKeys, addKey, removeKey, updateKey } from '@/lib/research/api-keys'
import { verifySerperKey } from '@/lib/research/providers'

export const dynamic = 'force-dynamic'

// Keys are never sent back to the browser: only the last 4 characters.
export async function GET() {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  return NextResponse.json(await listKeys())
}

export async function POST(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  const body = await req.json().catch(() => ({}))
  const key = String(body.key || '').trim()
  if (key.length < 16 || key.length > 200 || /\s/.test(key)) {
    return NextResponse.json({ error: 'That does not look like a Serper API key. / Ye Serper ki key nahi lagti.' }, { status: 400 })
  }
  const check = await verifySerperKey(key)
  if (!check.ok) {
    return NextResponse.json({ error: (check.reason || 'The key could not be verified.') + ' / Key verify nahi ho saki.' }, { status: 400 })
  }
  await addKey(String(body.label || ''), key)
  return NextResponse.json({ success: true, ...(await listKeys()) })
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  const { id, action } = await req.json().catch(() => ({}))
  if (!id || !['enable', 'disable', 'reset'].includes(action)) {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  }
  if (action === 'disable') await updateKey(id, { disabled: true })
  if (action === 'enable') await updateKey(id, { disabled: false })
  if (action === 'reset') await updateKey(id, { exhaustedAt: null, exhaustedReason: null, disabled: false })
  return NextResponse.json({ success: true, ...(await listKeys()) })
}

export async function DELETE(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
  await removeKey(id)
  return NextResponse.json({ success: true, ...(await listKeys()) })
}
