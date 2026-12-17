import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { kindByKey } from '@/lib/compare/kinds'

export const dynamic = 'force-dynamic'

/** Public: published articles of one comparison kind (for the "pick two" boxes). */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const kind = kindByKey(url.searchParams.get('kind') || 'mobile')
  if (!kind) return NextResponse.json({ devices: [] })
  const q = (url.searchParams.get('q') || '').trim()
  const slugs = [...kind.sources, ...(kind.sourcesB || [])]
  const rows = await prisma.post.findMany({
    where: {
      status: 'PUBLISHED',
      categories: { some: { category: { slug: { in: slugs } } } },
      ...(q ? { title: { contains: q } } : {}),
    },
    orderBy: { title: 'asc' },
    take: 40,
    select: { title: true, slug: true },
  })
  const devices = kind.titleTest && !kind.sourcesB ? rows.filter((r) => kind.titleTest!(r.title)) : rows
  return NextResponse.json({ devices })
}
