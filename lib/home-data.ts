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

/** grid = 8 cards, six = 2 rows of 3, row = 4 cards, lines = compact list */
export type HomeLayout = 'grid' | 'six' | 'row' | 'lines'

export interface HomeSection {
  slug: string
  label: string
  heading: string
  icon: string
  layout: HomeLayout
  posts: HomePost[]
  /** false = there is no category page to link to */
  link: boolean
}

const COUNT: Record<HomeLayout, number> = { grid: 8, six: 6, row: 4, lines: 8 }

/** Category sections on the home page, most searched first (a section with no posts is not shown). */
const SECTIONS: Array<{ slug: string; also?: string[]; label: string; heading?: string; icon: string; layout: HomeLayout; upcoming?: boolean }> = [
  { slug: 'mobile-phones', label: 'Mobile Phones', heading: 'Latest Mobile Phones', icon: '📱', layout: 'grid' },
  { slug: 'upcoming-mobile-phones', also: ['mobile-phones'], label: 'Upcoming Mobile Phones', icon: '🔜', layout: 'row', upcoming: true },
  { slug: 'mobile-comparison', label: 'Mobile Comparisons', icon: '🆚', layout: 'lines' },
  { slug: 'laptops', label: 'Laptops', heading: 'Latest Laptops', icon: '💻', layout: 'grid' },
  { slug: 'air-conditioner', label: 'Air Conditioners', icon: '❄️', layout: 'six' },
  { slug: 'refrigerator', label: 'Refrigerators', icon: '🧊', layout: 'row' },
  { slug: 'tvs', label: 'LED TVs', icon: '📺', layout: 'row' },
  { slug: 'washing-machine', label: 'Washing Machines', icon: '🧺', layout: 'row' },
  { slug: 'motorcycles', also: ['bikes'], label: 'Bikes', icon: '🏍️', layout: 'six' },
  { slug: 'solar-panel', also: ['inverter', 'solar-power'], label: 'Solar Panels & Inverters', icon: '⚡', layout: 'row' },
  { slug: 'generator', label: 'Generators', icon: '🔌', layout: 'row' },
  { slug: 'smartwatches', label: 'Smartwatches', icon: '⌚', layout: 'row' },
  { slug: 'earbuds', also: ['headphones'], label: 'Earbuds & Headphones', icon: '🎧', layout: 'row' },
  { slug: 'laptop-comparison', label: 'Laptop Comparisons', icon: '🆚', layout: 'lines' },
  { slug: 'microwave', label: 'Microwave Ovens', icon: '🍲', layout: 'row' },
  { slug: 'cars', label: 'Cars', icon: '🚗', layout: 'row' },
  { slug: 'restaurants', label: 'Restaurants', icon: '🍽️', layout: 'row' },
  { slug: 'hotels', label: 'Hotels', icon: '🏨', layout: 'row' },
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

async function load(withDrafts = false): Promise<{ sections: HomeSection[] }> {
  // Only published posts are ever shown to visitors; drafts stay private until you publish them
  const base = withDrafts ? {} : { status: 'PUBLISHED' as const }

  const sections: HomeSection[] = []
  // a phone is upcoming while its specifications give an expected release in this year or the next
  const year = new Date().getFullYear()
  const expected = [year, year + 1].map((y) => ({ content: { contains: `Exp. release ${y}` } }))
  // one after another, so the home page never asks the database for many connections at once
  for (const s of SECTIONS) {
    const posts = await prisma.post.findMany({
      where: { ...base, ...(s.upcoming ? { OR: expected } : {}), categories: { some: { category: { slug: { in: [s.slug, ...(s.also || [])] } } } } },
      take: COUNT[s.layout],
      orderBy: { createdAt: 'desc' },
      select,
    })
    if (posts.length) {
      sections.push({ slug: s.slug, label: s.label, heading: s.heading || s.label, icon: s.icon, layout: s.layout, posts: posts.map(shape), link: !s.upcoming })
    }
  }
  return { sections }
}

/** Cached for 5 minutes: the home page costs (almost) no database work per visit. */
export const getHomeData = unstable_cache(() => load(), ['home-data-v4'], { revalidate: 300, tags: ['home'] })

/** For looking at the layout on the developer's own computer before publishing. */
export const getHomePreview = () => load(true)
