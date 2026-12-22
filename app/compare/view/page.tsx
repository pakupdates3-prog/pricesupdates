import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import prisma from '@/lib/db'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { kindByKey, KINDS, pairSlug } from '@/lib/compare/kinds'
import { buildComparison, Device } from '@/lib/compare/build'
import { parseSpecGroups } from '@/lib/compare/specs'
import { themeComparison } from '@/lib/compare/theme'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Compare | Pricesupdates', robots: { index: false, follow: true } }

async function load(slug: string): Promise<Device | null> {
  const p = await prisma.post.findFirst({
    where: { slug, status: 'PUBLISHED' },
    select: { id: true, title: true, slug: true, status: true, content: true, featuredImage: { select: { url: true } } },
  })
  return p ? { id: p.id, title: p.title, slug: p.slug, status: p.status, imageUrl: p.featuredImage?.url || null, groups: parseSpecGroups(p.content) } : null
}

/** Any two published articles: opens the saved comparison if there is one, otherwise builds it on the spot. */
export default async function CompareViewPage({ searchParams }: { searchParams: { a?: string; b?: string; kind?: string } }) {
  const sa = String(searchParams.a || '')
  const sb = String(searchParams.b || '')
  if (!sa || !sb || sa === sb) redirect('/compare')

  const stored = await prisma.post.findFirst({ where: { slug: pairSlug({ slug: sa }, { slug: sb }), status: 'PUBLISHED' }, select: { slug: true } })
  if (stored) redirect(`/posts/${stored.slug}`)

  const [a, b] = await Promise.all([load(sa), load(sb)])
  const kind = kindByKey(String(searchParams.kind || '')) || KINDS[0]
  const rows = (d: Device | null) => d?.groups.reduce((n, g) => n + g.rows.length, 0) || 0
  const ok = a && b && rows(a) >= 4 && rows(b) >= 4
  const built = ok ? buildComparison(kind, a!, b!) : null

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <FrontendHeader />
      <main className="flex-1 py-8 sm:py-12">
        <div className="container mx-auto max-w-5xl px-4">
          {built ? (
            <>
              <h1 className="mb-4 text-2xl font-bold sm:text-3xl">{a!.title} vs {b!.title}</h1>
              <div dangerouslySetInnerHTML={{ __html: themeComparison(built.html) }} />
            </>
          ) : (
            <p className="py-20 text-center text-muted-foreground">These two models cannot be compared yet because their specifications are not complete.</p>
          )}
        </div>
      </main>
      <FrontendFooter />
    </div>
  )
}
