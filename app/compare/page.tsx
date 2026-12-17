import Link from 'next/link'
import type { Metadata } from 'next'
import prisma from '@/lib/db'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { ComparePicker } from '@/components/frontend/compare-picker'
import { KINDS } from '@/lib/compare/kinds'
import { ArrowRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Compare Products Side by Side | Pricesupdates',
  description: 'Compare phones, laptops, graphics cards and more side by side, with real specifications.',
}

export default async function ComparePage() {
  const sections = await Promise.all(
    KINDS.map(async (k) => {
      const [items, total] = await Promise.all([
        prisma.post.findMany({
          where: { status: 'PUBLISHED', categories: { some: { category: { slug: k.categorySlug } } } },
          orderBy: { publishedAt: 'desc' },
          take: 8,
          select: { title: true, slug: true },
        }),
        prisma.post.count({ where: { status: 'PUBLISHED', categories: { some: { category: { slug: k.categorySlug } } } } }),
      ])
      return { kind: k, items, total }
    })
  )
  const live = sections.filter((s) => s.total > 0)

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <FrontendHeader />
      <main className="flex-1 py-8 sm:py-12">
        <div className="container mx-auto max-w-6xl space-y-10 px-4">
          <div className="space-y-3 text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Compare side by side</h1>
            <p className="text-muted-foreground">Pick any two models to see their specifications next to each other.</p>
          </div>

          <ComparePicker kinds={KINDS.map((k) => ({ key: k.key, label: k.label }))} />

          {live.length === 0 && <p className="text-center text-sm text-muted-foreground">Ready-made comparisons will appear here soon.</p>}

          {live.map(({ kind, items, total }) => (
            <section key={kind.key} className="space-y-3">
              <div className="flex items-end justify-between">
                <h2 className="text-xl font-semibold">{kind.label} comparisons</h2>
                <Link href={`/categories/${kind.categorySlug}`} className="flex items-center gap-1 text-sm text-primary">
                  View all {total} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((i) => (
                  <Link key={i.slug} href={`/posts/${i.slug}`} className="rounded-lg border p-3 text-sm font-medium hover:bg-muted/50">
                    {i.title}
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <FrontendFooter />
    </div>
  )
}
