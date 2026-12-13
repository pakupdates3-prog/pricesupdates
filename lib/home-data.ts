import { unstable_cache } from 'next/cache'
import prisma from '@/lib/db'

export interface HomePost {
  id: string
  slug: string
  title: string
  excerpt: string | null
  status: string
  date: string
  imageUrl: string | null
  imageAlt: string | null
  category: string | null
}

export interface HomeSection {
  slug: string
  label: string
  icon: string
  total: number
  posts: HomePost[]
}

/** Category sections shown on the home page (a section with no posts is simply not shown). */
const SECTIONS: Array<{ slug: string; label: string; icon: string }> = [
  { slug: 'mobile-phones', label: 'Mobile Phones', icon: '📱' },
  { slug: 'laptops', label: 'Laptops', icon: '💻' },
  { slug: 'cars', label: 'Cars', icon: '🚗' },
  { slug: 'bikes', label: 'Bikes', icon: '🏍️' },
  { slug: 'solar-power', label: 'Solar Power', icon: '⚡' },
  { slug: 'batteries', label: 'Batteries & UPS', icon: '🔋' },
  { slug: 'water-pumps', label: 'Water Pumps', icon: '💧' },
  { slug: 'restaurants', label: 'Restaurants', icon: '🍽️' },
  { slug: 'hotels', label: 'Hotels', icon: '🏨' },
  { slug: 'celebrities', label: 'Net Worth', icon: '⭐' },
  { slug: 'names', label: 'Names & Meanings', icon: '📛' },
]

const select = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  status: true,
  publishedAt: true,
  createdAt: true,
  featuredImage: { select: { url: true, altText: true } },
  categories: { select: { category: { select: { name: true } } }, take: 1 },
} as const

function shape(p: any): HomePost {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    status: p.status,
    date: new Date(p.publishedAt || p.createdAt).toISOString(),
    imageUrl: p.featuredImage?.url || null,
    imageAlt: p.featuredImage?.altText || null,
    category: p.categories?.[0]?.category?.name || null,
  }
}

async function load(): Promise<{ latest: HomePost[]; sections: HomeSection[] }> {
  const published = await prisma.post.count({ where: { status: 'PUBLISHED' } })
  // Until the first post is published, drafts are shown so the page is never empty during setup
  const base = published > 0 ? { status: 'PUBLISHED' as const } : {}

  const latest = await prisma.post.findMany({ where: base, take: 5, orderBy: { createdAt: 'desc' }, select })
  const sections: HomeSection[] = []
  for (const s of SECTIONS) {
    const where = { ...base, categories: { some: { category: { slug: s.slug } } } }
    const [total, posts] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({ where, take: 4, orderBy: { createdAt: 'desc' }, select }),
    ])
    if (posts.length) sections.push({ ...s, total, posts: posts.map(shape) })
  }
  return { latest: latest.map(shape), sections }
}

/** Cached for 5 minutes: the home page costs (almost) no database work per visit. */
export const getHomeData = unstable_cache(load, ['home-data-v1'], { revalidate: 300, tags: ['home'] })
