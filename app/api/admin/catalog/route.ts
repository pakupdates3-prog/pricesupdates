import { NextResponse } from 'next/server'
import { requireStaff } from '@/lib/require-admin'
import { CATEGORIES, categoryBySlug } from '@/lib/catalog/categories'
import { catalogOverview, publicCatalogJob, startCatalogJob, stopCatalogJob } from '@/lib/catalog/job'
import prisma from '@/lib/db'

export async function GET() {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  return NextResponse.json({
    categories: CATEGORIES.map((c) => ({ slug: c.slug, label: c.label, group: c.group })),
    overview: catalogOverview(),
    job: publicCatalogJob(),
  })
}

export async function POST(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  const body = await req.json().catch(() => ({} as any))

  if (body.action === 'status') return NextResponse.json({ job: publicCatalogJob() })
  if (body.action === 'stop') { stopCatalogJob(); return NextResponse.json({ job: publicCatalogJob() }) }
  if (body.action === 'start') {
    const category = String(body.category || '')
    if (category && !categoryBySlug(category)) return NextResponse.json({ error: 'Unknown category' }, { status: 400 })
    const maxTotal = Math.max(1, Math.min(100000, Number(body.maxTotal) || 100))
    const user = await prisma.user.findFirst({ orderBy: { createdAt: 'asc' }, select: { id: true } })
    if (!user) return NextResponse.json({ error: 'No author account found.' }, { status: 500 })
    const r = startCatalogJob(category, maxTotal, user.id)
    return NextResponse.json({ ...r, job: publicCatalogJob() }, { status: r.ok ? 200 : 409 })
  }
  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
