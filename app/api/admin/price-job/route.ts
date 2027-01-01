import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/require-admin'
import { activeCountries, getPriceJob, planPrices, resumePriceJob, startPriceJob, stopPriceJob } from '@/lib/shop-prices/auto'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  await resumePriceJob()
  const job = await getPriceJob()
  return NextResponse.json({ job, ...(new URL(req.url).searchParams.get('meta') ? { countries: await activeCountries() } : {}) })
}

export async function POST(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  const b = await req.json().catch(() => ({}))
  try {
    if (b.action === 'stop') { await stopPriceJob(); return NextResponse.json({ ok: true, job: await getPriceJob() }) }
    const opts = {
      countries: (Array.isArray(b.countries) ? b.countries : []).map((c: unknown) => String(c).toUpperCase()).filter((c: string) => /^[A-Z]{2}$/.test(c)),
      category: /^[a-z0-9-]{1,80}$/.test(String(b.category || '')) ? String(b.category) : 'all',
      drafts: b.drafts === true,
      oldPhones: b.oldPhones === true,
    }
    if (b.action === 'plan') return NextResponse.json({ ok: true, ...(await planPrices(opts)) })
    if (b.action === 'start') {
      const r = await startPriceJob({ ...opts, maxCredits: Math.max(2, Math.min(100000, Number(b.maxCredits) || 500)) })
      return NextResponse.json({ ...r, job: await getPriceJob() }, { status: r.ok ? 200 : 409 })
    }
    return NextResponse.json({ ok: false, error: 'Unknown action' }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'failed' }, { status: 500 })
  }
}
