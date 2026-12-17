import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/require-admin'
import { hasLegacyFabrication } from '@/lib/specs/merge'

export const dynamic = 'force-dynamic'

/** Lists posts that still carry the old generator's placeholder data (invented specs/prices, demo leftovers). */
export async function GET() {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  const rows = await prisma.post.findMany({
    where: { categories: { some: { category: { slug: 'mobile-phones' } } } },
    select: { id: true, title: true, slug: true, status: true, featuredImageId: true, content: true },
    orderBy: { createdAt: 'asc' },
  })
  const items = rows
    .map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      status: r.status,
      hasImage: !!r.featuredImageId,
      legacy: hasLegacyFabrication(r.content) || !r.content.includes('id="editorial"'),
    }))
  return NextResponse.json({
    total: items.length,
    legacy: items.filter((i) => i.legacy).length,
    noImage: items.filter((i) => !i.hasImage).length,
    items: items.filter((i) => i.legacy || !i.hasImage).map(({ id, title, slug, status, legacy, hasImage }) => ({ id, title, slug, status, legacy, hasImage })),
  })
}
