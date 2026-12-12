import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/require-admin'
import { RECOMMENDED_PAGES, STUB_MAX_LENGTH, type PageContext } from '@/lib/recommended-pages'

export const dynamic = 'force-dynamic'

type Status = 'missing' | 'placeholder' | 'draft' | 'published'

export async function GET() {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  const existing = await prisma.page.findMany({
    where: { slug: { in: RECOMMENDED_PAGES.map((p) => p.slug) } },
    select: { slug: true, status: true, content: true },
  })
  const bySlug = new Map(existing.map((p) => [p.slug, p]))

  const pages = RECOMMENDED_PAGES.map((p) => {
    const row = bySlug.get(p.slug)
    let status: Status = 'missing'
    if (row) {
      if (row.content.length <= STUB_MAX_LENGTH) status = 'placeholder'
      else status = row.status === 'PUBLISHED' ? 'published' : 'draft'
    }
    return {
      slug: p.slug,
      title: p.title,
      group: p.group,
      regions: p.regions,
      description: p.description,
      needsAddress: !!p.needsAddress,
      status,
    }
  })

  return NextResponse.json({ pages })
}

export async function POST(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  const body = await req.json().catch(() => ({}))
  const slugs: string[] = Array.isArray(body.slugs) ? body.slugs.map(String) : []
  const email = String(body.email || '').trim()
  const siteName = String(body.siteName || 'Pricesupdates').trim().slice(0, 80)
  const legalName = String(body.legalName || '').trim().slice(0, 160)
  const address = String(body.address || '').trim().slice(0, 400)
  const country = String(body.country || '').trim().slice(0, 80)

  if (!slugs.length) return NextResponse.json({ error: 'Select at least one page.' }, { status: 400 })
  if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(email)) {
    return NextResponse.json({ error: 'Enter a valid public contact email.' }, { status: 400 })
  }

  const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin).replace(/\/$/, '')
  // Escape user-supplied values that end up inside HTML
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const ctx: PageContext = {
    siteName: esc(siteName),
    siteUrl,
    email: esc(email),
    legalName: esc(legalName),
    address: esc(address),
    country: esc(country),
    updated: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
  }

  const results: { slug: string; result: 'created' | 'updated' | 'skipped'; reason?: string }[] = []

  for (const slug of slugs) {
    const def = RECOMMENDED_PAGES.find((p) => p.slug === slug)
    if (!def) {
      results.push({ slug, result: 'skipped', reason: 'Unknown page' })
      continue
    }
    if (def.needsAddress && !address) {
      results.push({ slug, result: 'skipped', reason: 'Postal address is required for this page' })
      continue
    }

    const content = def.build(ctx).trim()
    const existing = await prisma.page.findUnique({ where: { slug } })

    if (!existing) {
      await prisma.page.create({
        data: {
          title: def.title,
          slug,
          content,
          excerpt: def.description,
          status: 'PUBLISHED',
          authorId: auth.userId,
          publishedAt: new Date(),
        },
      })
      results.push({ slug, result: 'created' })
    } else if (existing.content.length <= STUB_MAX_LENGTH || body.overwrite === true) {
      await prisma.page.update({
        where: { slug },
        data: { title: def.title, content, excerpt: def.description, status: 'PUBLISHED', publishedAt: existing.publishedAt ?? new Date() },
      })
      results.push({ slug, result: 'updated' })
    } else {
      results.push({ slug, result: 'skipped', reason: 'Page already has your own content (tick "Overwrite" to replace)' })
    }
  }

  return NextResponse.json({ success: true, results })
}
