import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import prisma from '@/lib/db'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, ChevronRight, BookOpen, Sparkles } from 'lucide-react'
import { estimateReadingTime, formatDate } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Blog & Market Updates | Pricesupdates Global Price Intelligence',
  description: 'Stay updated with the latest smartphone price updates, global market analysis, price drop alerts, and comprehensive tech buying guides.',
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: '/blog',
  },
  openGraph: {
    title: 'Pricesupdates Blog & Tech Intelligence',
    description: 'Latest price analyses, market movements, and tech guides from around the world.',
    type: 'website',
  },
}

export const dynamic = 'force-dynamic' // render at request time (DB not reachable during build)

export default async function BlogIndexPage() {
  // Fetch posts either in a category named 'Blog' or all recent posts for general updates
  const posts = await prisma.post.findMany({
    where: {
      status: 'PUBLISHED',
    },
    orderBy: {
      publishedAt: 'desc',
    },
    take: 30,
    include: {
      author: { select: { name: true } },
      categories: { include: { category: true } },
      featuredImage: true,
    },
  })

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <FrontendHeader />

      <main className="flex-1 container mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Breadcrumb */}
        <nav className="flex items-center text-xs text-muted-foreground mb-6 space-x-1.5">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Blog & Market Updates</span>
        </nav>

        {/* Page Hero */}
        <div className="mb-10 text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Pricesupdates Editorial & Market Insights</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Latest Tech News & Price Trends
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            Real-time market evaluations, currency fluctuation analyses, smartphone specifications, and deep-dive buyer recommendations verified across worldwide retailers.
          </p>
        </div>

        {/* Post Grid */}
        {posts.length === 0 ? (
          <div className="text-center py-20 border rounded-2xl bg-muted/20">
            <Sparkles className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
            <h3 className="text-base font-semibold">No published articles yet</h3>
            <p className="text-xs text-muted-foreground mt-1">
              New market updates and phone reviews are actively being compiled.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => {
              const readingTime = estimateReadingTime(post.content)
              const categoryName = post.categories[0]?.category.name || 'Mobile Updates'

              return (
                <article key={post.id} className="group">
                  <Card className="h-full flex flex-col overflow-hidden border border-border/60 hover:border-border transition-all duration-200 hover:shadow-lg bg-card">
                    {/* Thumbnail */}
                    <div className="relative aspect-[16/9] w-full bg-slate-50 dark:bg-slate-900 border-b overflow-hidden">
                      {post.featuredImage?.url ? (
                        <Image
                          src={post.featuredImage.url}
                          alt={post.featuredImage.altText || post.title}
                          fill
                          className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-muted-foreground/40 font-mono text-xs">
                          Pricesupdates Editorial
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <Badge variant="secondary" className="bg-background/90 backdrop-blur font-medium text-[11px] shadow-sm">
                          {categoryName}
                        </Badge>
                      </div>
                    </div>

                    {/* Content */}
                    <CardHeader className="p-5 pb-2 space-y-2 flex-1">
                      <div className="flex items-center text-[11px] text-muted-foreground space-x-3">
                        <span className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3" />
                          <span>{post.publishedAt ? formatDate(post.publishedAt) : formatDate(post.createdAt)}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{readingTime} min read</span>
                        </span>
                      </div>
                      <h2 className="text-lg font-bold tracking-tight text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        <Link href={`/blog/${post.slug}`}>
                          {post.title}
                        </Link>
                      </h2>
                      <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                        {post.excerpt || post.content.replace(/<[^>]*>/g, '').slice(0, 140) + '...'}
                      </p>
                    </CardHeader>

                    <CardFooter className="p-5 pt-0">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center text-xs font-semibold text-primary hover:underline space-x-1 group-hover:translate-x-0.5 transition-transform"
                      >
                        <span>Read Full Guide</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </CardFooter>
                  </Card>
                </article>
              )
            })}
          </div>
        )}
      </main>

      <FrontendFooter />
    </div>
  )
}
