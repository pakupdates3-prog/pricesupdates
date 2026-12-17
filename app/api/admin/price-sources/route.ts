import { NextResponse } from 'next/server'
import { requireAdmin, requireStaff } from '@/lib/require-admin'
import { COUNTRIES, CATEGORIES, loadList, syncSources, removeSource, restoreExcluded, summary } from '@/lib/price-sources/store'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  const url = new URL(req.url)
  const category = url.searchParams.get('category') || 'mobile-phones'
  const code = url.searchParams.get('country') || ''
  try {
    const base = { countries: COUNTRIES, categories: CATEGORIES.map((c) => ({ id: c.id, label: c.label, ready: c.ready })) }
    if (!code) return NextResponse.json({ ...base, synced: await summary() })
    return NextResponse.json({ ...base, list: await loadList(category, code) })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'failed' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  let body: any
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }) }
  const category = String(body.category || 'mobile-phones')
  const code = String(body.country || '').toLowerCase()
  try {
    if (body.action === 'sync') return NextResponse.json({ ok: true, list: await syncSources(category, code, Math.min(50, Math.max(5, Number(body.max) || 30))) })
    if (body.action === 'remove') return NextResponse.json({ ok: true, list: await removeSource(category, code, String(body.host || '')) })
    if (body.action === 'restore') return NextResponse.json({ ok: true, list: await restoreExcluded(category, code) })
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'failed' }, { status: 422 })
  }
}
