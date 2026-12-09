import Link from 'next/link'
import type { Metadata } from 'next'
import prisma from '@/lib/db'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { AdBanner } from '@/components/frontend/ad-banner'
import { Search, ChevronRight, Clock, ArrowRight, Tag, BookOpen } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'All Price Guides & Market Reviews | PriceIQ',
  description: 'Browse verified prices, official specifications, menu rates, and market comparisons across all categories.',
}

interface PostsPageProps {
  searchParams?: {
    category?: string
    q?: string
    page?: string
  }
}

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const selectedCategory = searchParams?.category
  const searchQuery = searchParams?.q

  const whereCondition: any = {
    status: 'PUBLISHED',
  }

  if (selectedCategory) {
    whereCondition.categories = {
      some: {
        category: {
          slug: selectedCategory,
        },
      },
    }
  }

  if (searchQuery) {
    whereCondition.OR = [
      { title: { contains: searchQuery, mode: 'insensitive' } },
      { excerpt: { contains: searchQuery, mode: 'insensitive' } },
    ]
  }

  const [posts, categories, totalCount] = await Promise.all([
    prisma.post.findMany({
      where: whereCondition,
      take: 24,
      orderBy: { createdAt: 'desc' },
      include: {
        categories: { include: { category: true } },
        author: { select: { name: true } },
        featuredImage: true,
      },
    }),
    prisma.category.findMany({
      where: { parentId: null },
      orderBy: { name: 'asc' },
      include: { _count: { select: { posts: true } } },
    }),
    prisma.post.count({ where: whereCondition }),
  ])

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <FrontendHeader />

      <main className="flex-1 py-8 sm:py-12">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
          {/* Breadcrumbs */}
          <nav className="flex items-center space-x-2 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-semibold">Price Guides</span>
            {selectedCategory && (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-primary font-bold capitalize">
                  {selectedCategory.replace(/-/g, ' ')}
                </span>
              </>
            )}
          </nav>

          {/* Page Header */}
          <div className="border-b pb-6 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                  Official Price Guides &amp; Market Intelligence
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Verified retail rates, specifications, restaurant menus, and technical dossiers.
                </p>
              </div>
              <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary/10 text-primary w-fit">
                {totalCount} Verified Guides
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-4 overflow-x-auto pb-1">
              <Link
                href="/posts"
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition ${
                  !selectedCategory
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'bg-muted hover:bg-muted/80 text-foreground'
                }`}
              >
                All Categories
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/posts?category=${cat.slug}`}
                  className={`text-xs px-3 py-1.5 rounded-full font-medium transition ${
                    selectedCategory === cat.slug
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'bg-muted hover:bg-muted/80 text-foreground'
                  }`}
                >
                  {cat.name}
                  {cat._count.posts > 0 && (
                    <span className="ml-1.5 opacity-60 text-[10px]">({cat._count.posts})</span>
                  )}
                </Link>
              ))}
            </div>
          </div>

          <AdBanner placement="before-post-content" />

          {/* Posts Grid */}
          {posts.length === 0 ? (
            <div className="text-center py-16 px-4 border rounded-2xl bg-card">
              <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-60" />
              <h3 className="text-base font-bold text-foreground">No Price Guides Found</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                No guides currently match your selected filters. Try choosing &quot;All Categories&quot;
                or searching for another model.
              </p>
              <Link
                href="/posts"
                className="mt-4 inline-flex items-center text-xs font-semibold text-primary hover:underline"
              >
                View All Price Guides →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => {
                const primaryCat = post.categories[0]?.category
                return (
                  <Link
                    key={post.id}
                    href={`/posts/${post.slug}`}
                    className="group flex flex-col rounded-2xl border bg-card hover:border-primary/50 transition-all duration-200 overflow-hidden shadow-2xs hover:shadow-md"
                  >
                    <div className="aspect-[16/10] bg-muted/40 relative overflow-hidden flex items-center justify-center">
                      {post.featuredImage?.url ? (
                        <img
                          src={post.featuredImage.url}
                          alt={post.featuredImage.altText || post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-muted-foreground p-4 text-center">
                          <Tag className="h-8 w-8 mb-1.5 opacity-40 text-primary" />
                          <span className="text-[11px] font-semibold">{primaryCat?.name || 'Guide'}</span>
                        </div>
                      )}
                      {primaryCat && (
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-background/90 backdrop-blur-xs text-foreground shadow-xs">
                          {primaryCat.name}
                        </span>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <h2 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                          {post.title}
                        </h2>
                        {post.excerpt && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-1.5 leading-relaxed">
                            {post.excerpt}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t flex items-center justify-between text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                        <span className="font-bold text-primary inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                          View Guide <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}

          <AdBanner placement="post-content-end" />
        </div>
      </main>

      <FrontendFooter />
    </div>
  )
}
