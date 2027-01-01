import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireStaff } from '@/lib/require-admin'
import { KINDS, kindByKey } from '@/lib/compare/kinds'
import { devicesOf, existingSlugs, generatePair, planPairs, publishReady, StatusMode } from '@/lib/compare/generate'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

/**
 * GET                      stats for every comparison kind
 * GET ?kind=&q=&page=      the comparisons of one kind
 * GET ?devices=kind&q=     articles of a kind (for the "pick two" boxes)
 */
export async function GET(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  const url = new URL(req.url)
  const q = (url.searchParams.get('q') || '').trim()

  const devKind = url.searchParams.get('devices')
  if (devKind) {
    const kind = kindByKey(devKind)
    if (!kind) return NextResponse.json({ error: 'Unknown kind' }, { status: 400 })
    const d = await devicesOf(kind)
    const all = [...d.a, ...(d.b || [])]
    const f = q ? all.filter((x) => x.title.toLowerCase().includes(q.toLowerCase())) : all
    return NextResponse.json({ devices: f.slice(0, 30) })
  }

  const kindKey = url.searchParams.get('kind')
  if (kindKey) {
    const kind = kindByKey(kindKey)
    if (!kind) return NextResponse.json({ error: 'Unknown kind' }, { status: 400 })
    const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
    const where: any = { categories: { some: { category: { slug: kind.categorySlug } } } }
    if (q) where.title = { contains: q }
    const status = url.searchParams.get('status')
    if (status === 'DRAFT' || status === 'PUBLISHED') where.status = status
    const [total, rows] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * 25, take: 25, select: { id: true, title: true, slug: true, status: true } }),
    ])
    return NextResponse.json({ total, pages: Math.max(1, Math.ceil(total / 25)), items: rows })
  }

  const stats = []
  for (const kind of KINDS) {
    const dev = await devicesOf(kind, true)
    const count = dev.a.length + (dev.b?.length || 0)
    const [draft, pub] = await Promise.all([
      prisma.post.count({ where: { status: 'DRAFT', categories: { some: { category: { slug: kind.categorySlug } } } } }),
      prisma.post.count({ where: { status: 'PUBLISHED', categories: { some: { category: { slug: kind.categorySlug } } } } }),
    ])
    const ready = kind.sourcesB ? dev.a.length > 0 && (dev.b?.length || 0) > 0 : dev.a.length >= 2
    stats.push({
      key: kind.key,
      label: kind.label,
      devices: count,
      devicesPublished: [...dev.a, ...(dev.b || [])].filter((d) => d.status === 'PUBLISHED').length,
      draft,
      published: pub,
      ready,
    })
  }
  return NextResponse.json({ kinds: stats })
}

/**
 * POST { action:'plan', kind, perDevice }          pairs that do not exist yet (nothing is saved)
 * POST { action:'generate', kind, pairs:[{aId,bId}], mode }   create up to 10 comparisons
 * POST { action:'pair', kind, aId, bId, mode }     one hand-picked pair
 * POST { action:'publish-ready', kind? }           publish drafts whose two articles are published
 * POST { action:'delete', id }                     remove one comparison
 */
export async function POST(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  const body = await req.json().catch(() => ({}))
  const mode: StatusMode = body?.mode === 'published' || body?.mode === 'draft' ? body.mode : 'auto'

  if (body?.action === 'plan') {
    const kind = kindByKey(String(body.kind))
    if (!kind) return NextResponse.json({ error: 'Unknown kind' }, { status: 400 })
    const per = Math.min(12, Math.max(1, Number(body.perDevice) || 6))
    const [dev, skip] = await Promise.all([devicesOf(kind), existingSlugs(kind)])
    const pairs = planPairs(kind, dev, per, skip)
    return NextResponse.json({ ok: true, devices: dev.a.length + (dev.b?.length || 0), total: pairs.length, pairs: pairs.slice(0, 6000) })
  }

  if (body?.action === 'generate' && Array.isArray(body.pairs)) {
    const kind = kindByKey(String(body.kind))
    if (!kind) return NextResponse.json({ error: 'Unknown kind' }, { status: 400 })
    const results = []
    for (const p of body.pairs.slice(0, 10)) results.push(await generatePair(kind, String(p.aId), String(p.bId), mode, auth.userId))
    return NextResponse.json({ ok: true, results, created: results.filter((r) => r.created).length })
  }

  if (body?.action === 'pair') {
    const kind = kindByKey(String(body.kind))
    if (!kind) return NextResponse.json({ error: 'Unknown kind' }, { status: 400 })
    const r = await generatePair(kind, String(body.aId || ''), String(body.bId || ''), mode, auth.userId)
    return NextResponse.json(r, { status: r.ok ? 200 : 422 })
  }

  if (body?.action === 'publish-ready') {
    const kind = body.kind ? kindByKey(String(body.kind)) : undefined
    return NextResponse.json({ ok: true, ...(await publishReady(kind)) })
  }

  if (body?.action === 'delete' && body?.id) {
    const p = await prisma.post.findUnique({ where: { id: String(body.id) }, select: { id: true, content: true } })
    if (!p || !p.content.startsWith('<!--cmp:')) return NextResponse.json({ error: 'Not a generated comparison' }, { status: 400 })
    await prisma.post.delete({ where: { id: p.id } })
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
