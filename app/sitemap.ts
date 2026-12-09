import { MetadataRoute } from 'next'
import prisma from '@/lib/db'
import { COUNTRIES_LIST } from '@/lib/localization/country-context'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  let posts: any[] = []
  let categories: any[] = []
  let pages: any[] = []

  try {
    const [pList, cList, pgList] = await Promise.all([
      prisma.post.findMany({
        where: { status: 'PUBLISHED' },
        select: { slug: true, updatedAt: true },
      }),
      prisma.category.findMany({
        select: { slug: true, updatedAt: true },
      }),
      prisma.page.findMany({
        where: { status: 'PUBLISHED' },
        select: { slug: true, updatedAt: true },
      }),
    ])
    posts = pList
    categories = cList
    pages = pgList
  } catch (err) {
    console.warn('[Sitemap] Database fallback:', err)
  }

  // 1. All 65+ Country Landing Pages (/at, /fr, /gb, /us, etc.) for Google International SEO
  const countryUrls = COUNTRIES_LIST.map((country) => ({
    url: `${baseUrl}/${country.code.toLowerCase()}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }))

  const postUrls = posts.map((post) => ({
    url: `${baseUrl}/posts/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }))

  const categoryUrls = categories.map((cat) => ({
    url: `${baseUrl}/categories/${cat.slug}`,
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
    ...categoryUrls,
    ...postUrls,
    ...pageUrls,
  ]
}
