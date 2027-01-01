import { notFound } from 'next/navigation'
import { jsonLd } from '@/lib/json-ld'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import prisma from '@/lib/db'
import { requireStaff } from '@/lib/require-admin'
import { detectProductCategory } from '@/lib/ai/specs-builder'
import { postCanonicalPath } from '@/lib/seo/post-canonical'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { AdBanner } from '@/components/frontend/ad-banner'
import { estimateReadingTime, sanitizeHtml, formatDate } from '@/lib/utils'
import { Calendar, User, Clock, ChevronRight, Share2, BookOpen } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { CommentsSection } from '@/components/frontend/comments-section'

interface BlogPageProps {
  params: { slug: string }
  searchParams?: { preview?: string }
}

export async function generateMetadata({ params, searchParams }: BlogPageProps): Promise<Metadata> {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug },
    include: { seo: true, featuredImage: true, categories: { include: { category: true } } },
  })

  if (!post) return { title: 'Article Not Found | Pricesupdates Blog' }

  const seo = post.seo
  const live = post.status === 'PUBLISHED'
  // the same post is also at /posts/...: that address is the one for search engines
  const single = post.content.startsWith('<!--cmp:') || detectProductCategory(post.title, post.categories[0]?.category?.slug) === 'restaurants'
  const title = seo?.seoTitle || post.title
  const description = seo?.metaDescription || post.excerpt || ''

  return {
    title: `${title} | Pricesupdates Blog`,
    description,
    keywords: [seo?.focusKeyword, ...((seo?.secondaryKeywords as string[] | null) || [])].filter(Boolean) as string[],
    robots: {
      index: live,
      follow: live,
    },
    alternates: {
      canonical: seo?.canonicalUrl || postCanonicalPath(post.slug, single),
    },
    openGraph: {
      title: seo?.ogTitle || title,
      description: seo?.ogDescription || description,
      type: 'article',
      publishedTime: post.publishedAt?.toISOString(),
      images: post.featuredImage?.url ? [post.featuredImage.url] : [],
    },
  }
}

export default async function SingleBlogPage({ params, searchParams }: BlogPageProps) {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug },
    include: {
      author: { select: { name: true } },
      categories: { include: { category: true } },
      seo: true,
      featuredImage: true,
    },
  })

  if (!post) {
    notFound()
  }

  // Drafts and other unpublished posts are private: only a signed-in admin/editor can open them (to preview)
  if (post.status !== 'PUBLISHED') {
    const staff = await requireStaff().catch(() => ({ ok: false as const }))
    if (!staff.ok) notFound()
  }

  const readingTime = estimateReadingTime(post.content)

  // Construct JSON-LD Schema
  const schemaData = {
    '@context': 'https://schema.org',
    '@type': post.seo?.schemaType || 'BlogPosting',
    headline: post.title,
    description: post.excerpt || post.seo?.metaDescription,
    datePublished: post.publishedAt?.toISOString() || post.createdAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      '@type': 'Organization',
      name: 'Prices Updates Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Pricesupdates',
      url: process.env.NEXT_PUBLIC_APP_URL || 'https://pricesupdates.com',
    },
    image: post.featuredImage?.url ? [post.featuredImage.url] : [],
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <FrontendHeader />

      {/* JSON-LD Script for Google & Search Crawlers */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(schemaData) }}
      />

      <main className="flex-1 container mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center text-xs text-muted-foreground mb-6 space-x-1.5 flex-wrap">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/blog" className="hover:text-foreground">Blog</Link>
          <ChevronRight className="h-3 w-3" />
          {post.categories[0] && (
            <>
              <Link href={`/categories/${post.categories[0].category.slug}`} className="hover:text-foreground">
                {post.categories[0].category.name}
              </Link>
              <ChevronRight className="h-3 w-3" />
            </>
          )}
          <span className="text-foreground font-medium truncate max-w-[200px] sm:max-w-xs">{post.title}</span>
        </nav>

        {/* Article Header */}
        <header className="mb-8 space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            {post.categories.map((cat) => (
              <Badge key={cat.categoryId} variant="secondary" className="text-xs">
                {cat.category.name}
              </Badge>
            ))}
            <Badge variant="outline" className="text-xs text-blue-600 dark:text-blue-400 border-blue-500/30">
              Verified Specs & Pricing
            </Badge>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground border-y py-3">
            <div className="flex items-center space-x-1.5">
              <User className="h-3.5 w-3.5" />
              <span>By Prices Updates Team</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>{post.publishedAt ? formatDate(post.publishedAt) : formatDate(post.createdAt)}</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>{readingTime} min read</span>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {post.featuredImage && (
          <div className="mb-8 rounded-xl overflow-hidden border bg-card aspect-[16/9] relative max-h-[440px] flex items-center justify-center p-4">
            <Image
              src={post.featuredImage.url}
              alt={post.featuredImage.altText || post.title}
              fill
              className="object-contain"
              priority
            />
          </div>
        )}

        {/* Top Ad */}
        <AdBanner placement="before-post-content" className="mb-8" />

        {/* Main Content Body */}
        <article className="prose prose-slate dark:prose-invert max-w-none prose-headings:scroll-mt-20 prose-headings:font-bold prose-h2:text-2xl prose-h3:text-xl prose-a:text-primary prose-table:border-collapse prose-table:w-full prose-th:bg-muted/50 prose-th:p-3 prose-td:p-3 prose-td:border-b prose-td:border-border">
          <div
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(post.content),
            }}
          />
        </article>

        {/* Bottom Ad */}
        <AdBanner placement="post-content-end" className="my-10" />

        {/* Comments Section */}
        <CommentsSection
          postId={post.id}
          postSlug={post.slug}
          postTitle={post.title}
        />
      </main>

      <FrontendFooter />
    </div>
  )
}
