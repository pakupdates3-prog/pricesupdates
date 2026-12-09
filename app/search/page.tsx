import Link from 'next/link'
import prisma from '@/lib/db'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { AdBanner } from '@/components/frontend/ad-banner'
import { Search, ArrowRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface SearchPageProps {
  searchParams: { q?: string }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q || ''
  let results: any[] = []

  if (query.trim()) {
    try {
      results = await prisma.post.findMany({
        where: {
          status: 'PUBLISHED',
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { content: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: {
          categories: { include: { category: true } },
        },
        take: 20,
      })
    } catch (err) {
      console.warn('[SearchPage] Query error:', err)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <FrontendHeader />

      <main className="flex-1 py-12">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Price Search Results</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {query ? `Showing results for "${query}"` : 'Enter a product or category to search prices.'}
            </p>
          </div>

          {/* Search Bar Form */}
          <form action="/search" method="GET" className="max-w-xl">
            <div className="relative flex items-center rounded-xl border border-input bg-card shadow-sm p-1">
              <Search className="ml-3 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="Search products, brands, or models…"
                className="w-full bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold"
              >
                Search
              </button>
            </div>
          </form>

          {/* Search Results Ad Placement */}
          <AdBanner placement="search-results-ad" />

          {/* Results List */}
          {query && results.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground border rounded-xl p-8">
              No matching price guides found for &quot;{query}&quot;. Try searching with brand name or general
              category.
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((post) => (
                <Card key={post.id} className="p-6 hover:border-primary/40 transition">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-xs">
                      {post.categories?.[0]?.category?.name && (
                        <Badge variant="outline" className="text-[10px]">
                          {post.categories[0].category.name}
                        </Badge>
                      )}
                      <span className="text-muted-foreground">
                        {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold hover:text-primary transition">
                      <Link href={`/posts/${post.slug}`}>{post.title}</Link>
                    </h3>

                    <p className="text-xs text-muted-foreground line-clamp-2">{post.excerpt}</p>

                    <div className="pt-2">
                      <Link
                        href={`/posts/${post.slug}`}
                        className="text-xs text-primary font-medium hover:underline inline-flex items-center"
                      >
                        Read Price Guide <ArrowRight className="h-3 w-3 ml-1" />
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <FrontendFooter />
    </div>
  )
}
