import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireStaff } from '@/lib/require-admin'
import { normalizeTitleForComparison } from '@/lib/content/duplicate-detector'

const LEGACY_MARKERS = ['Copy mobile template code', 'Mobile price template demo', '8GB / 12GB LPDDR5X', 'Titanium Gray, Black, Green, Violet', 'Verified Official', 'Mall of the Emirates', '4.8 / 5.0 (Community Score)']

/**
 * Tells which scanned names are already on the site.
 *   existing: a real article is already there, nothing to import
 *   legacy:   an old article with placeholder data is there; importing again rebuilds it from real specs
 * One query for all names, so a 1000-item list costs the same as a 10-item list.
 */
export async function POST(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  try {
    const body = await req.json()
    const names: string[] = Array.isArray(body.names) ? body.names.slice(0, 3000).map((n: unknown) => String(n)) : []
    if (!names.length) return NextResponse.json({ existing: [], legacy: [] })

    const posts = await prisma.post.findMany({ select: { id: true, title: true } })
    const byKey = new Map<string, string>()
    for (const p of posts) {
      const k = normalizeTitleForComparison(p.title)
      if (k && !byKey.has(k)) byKey.set(k, p.id)
    }
    const legacyRows = await prisma.post.findMany({
      where: { OR: [...LEGACY_MARKERS.map((m) => ({ content: { contains: m } })), { content: { contains: 'src=""' } }] },
      select: { id: true },
    })
    const legacyIds = new Set(legacyRows.map((r) => r.id))

    const existing: string[] = []
    const legacy: string[] = []
    for (const name of names) {
      const id = byKey.get(normalizeTitleForComparison(name))
      if (!id) continue
      if (legacyIds.has(id)) legacy.push(name)
      else existing.push(name)
    }
    return NextResponse.json({ existing, legacy })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Failed' }, { status: 500 })
  }
}
