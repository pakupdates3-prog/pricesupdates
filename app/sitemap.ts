import { MetadataRoute } from 'next'
import prisma from '@/lib/db'
import { COUNTRIES_LIST } from '@/lib/localization/country-context'
import { postCanonicalPath } from '@/lib/seo/post-canonical'
import { BASE, MIN_PHONES, getPricePages } from '@/lib/price/pakistan-pages'

// Made when it is asked for. As a build-time file it kept the list of the build day, and a build without the database
// left every post out of Google's sight.
export const dynamic = 'force-dynamic'

/** one sitemap file may hold 50,000 addresses; the newest posts come first */
const MAX_POSTS = 45000
const HOUR = 3600e3
let saved: { at: number; list: MetadataRoute.Sitemap } | null = null

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (saved && Date.now() - saved.at < HOUR) return saved.list
  try {
    const list = await build()
    saved = { at: Date.now(), list }
    return list
  } catch (err) {
    console.warn('[Sitemap] database not available:', err)
    // an older full list is fine; an almost empty one is not, so without one this fails and Google asks again later
    if (saved) return saved.list
    throw err
  }
}

async function build(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  const posts = await prisma.$queryRaw<Array<{ slug: string; updatedAt: Date; single: number | bigint }>>`
    SELECT p.slug, p.updated_at AS updatedAt,
      (p.content LIKE '<!--cmp:%' OR EXISTS (SELECT 1 FROM post_categories pc JOIN categories c ON c.id = pc.category_id
        WHERE pc.post_id = p.id AND c.slug LIKE 'restaurant%')) AS single
    FROM posts p WHERE p.status = 'PUBLISHED' ORDER BY p.published_at DESC LIMIT ${MAX_POSTS}`
  // a category without any published post is an empty page, so it is not offered to Google
  const categories = await prisma.category.findMany({
    where: { OR: [{ posts: { some: { post: { status: 'PUBLISHED' } } } }, { children: { some: { posts: { some: { post: { status: 'PUBLISHED' } } } } } }] },
    select: { slug: true, updatedAt: true },
  })
  const pages = await prisma.page.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } })
  const price = await getPricePages()
  const pricePaths = [
    ...(price.all.length >= MIN_PHONES ? [BASE] : []),
    ...[...price.ranges, ...price.brands].filter((p) => p.indexable).map((p) => `${BASE}/${p.slug}`),
  ]

  // 1. All 65+ Country Landing Pages (/at, /fr, /gb, /us, etc.) for Google International SEO
  const countryUrls = COUNTRIES_LIST.map((country) => ({
    url: `${baseUrl}/${country.code.toLowerCase()}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }))

  const postUrls = posts.map((post) => ({
    url: `${baseUrl}${postCanonicalPath(post.slug, Number(post.single) === 1)}`,
    lastModified: post.updatedAt,
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }))

  const categoryUrls = categories.map((cat) => ({
    url: `${baseUrl}/categories/${cat.slug}?country=pk`,
    lastModified: cat.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  const pageUrls = pages.map((page) => ({
    url: `${baseUrl}/${page.slug}`,
    lastModified: page.updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }))

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 1.0,
    },
    ...countryUrls,
    ...pricePaths.map((p) => ({ url: `${baseUrl}${p}`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.9 })),
    ...categoryUrls,
    ...postUrls,
    ...pageUrls,
  ]
}
