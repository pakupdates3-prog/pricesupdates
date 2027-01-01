import { unstable_cache } from 'next/cache'
import prisma from '@/lib/db'

/**
 * Landing pages for searches such as "mobile price in pakistan 15000 to 20000" (/pk/mobile-prices/15000-to-20000).
 * Only published phones with a rupee price READ FROM A SHOP (Admin > Price Updates) are listed. Prices written in the
 * article texts are not used: many are estimates, and some repeat one sample amount on many different phones.
 */
export const BASE = '/pk/mobile-prices'
/** a page with fewer phones than this stays out of Google and out of the sitemap */
export const MIN_PHONES = 3

export const RANGES: Array<[number, number]> = [
  [10000, 15000], [15000, 20000], [20000, 30000], [25000, 30000], [30000, 40000], [40000, 60000], [60000, 100000],
]
export const BRANDS = [
  { slug: 'samsung', name: 'Samsung', match: /^samsung\b/i },
  { slug: 'vivo', name: 'Vivo', match: /^vivo\b/i },
  { slug: 'google-pixel', name: 'Google Pixel', match: /^(google\s+)?pixel\b/i },
  { slug: 'sego', name: 'Sego', match: /^sego\b/i },
  { slug: 'vgo-tel', name: 'VGO TEL', match: /^vgo\s*tel\b/i },
]

export interface PricedPhone { id: string; slug: string; title: string; price: number; image: string | null; updatedAt: string }
export interface PricePage { slug: string; label: string; keyword: string; phones: PricedPhone[]; indexable: boolean }

const num = (n: number) => n.toLocaleString('en-US')

async function load(): Promise<PricedPhone[]> {
  const shop = new Map<string, number>()
  const settings = await prisma.setting.findMany({ where: { key: { startsWith: 'shop_prices:' } }, select: { key: true, value: true } })
  for (const s of settings) {
    try {
      const pk = JSON.parse(s.value)?.countries?.PK
      if (pk?.currency === 'PKR' && pk.amount > 0) shop.set(s.key.slice('shop_prices:'.length), pk.amount)
    } catch { /* unreadable row: ignore */ }
  }
  if (!shop.size) return []
  const posts = await prisma.post.findMany({
    where: { id: { in: [...shop.keys()] }, status: 'PUBLISHED', categories: { some: { category: { slug: 'mobile-phones' } } } },
    select: { id: true, slug: true, title: true, updatedAt: true, featuredImage: { select: { url: true } } },
  })
  return posts
    .map((p) => ({ id: p.id, slug: p.slug, title: p.title, image: p.featuredImage?.url || null, updatedAt: p.updatedAt.toISOString(), price: shop.get(p.id)! }))
    .sort((x, y) => x.price - y.price)
}

const pricedPhones = unstable_cache(load, ['pk-priced-phones-v3'], { revalidate: 3600 })

export async function getPricePages(): Promise<{ all: PricedPhone[]; ranges: PricePage[]; brands: PricePage[] }> {
  const all = await pricedPhones()
  const page = (slug: string, label: string, keyword: string, phones: PricedPhone[]): PricePage =>
    ({ slug, label, keyword, phones, indexable: phones.length >= MIN_PHONES })
  return {
    all,
    ranges: RANGES.map(([min, max]) => page(
      `${min}-to-${max}`, `Rs ${num(min)} to ${num(max)}`, `Mobile Price in Pakistan ${min} to ${max}`,
      all.filter((p) => p.price >= min && p.price <= max)
    )),
    brands: BRANDS.map((b) => page(b.slug, b.name, `${b.name} Mobile Price in Pakistan`, all.filter((p) => b.match.test(p.title)))),
  }
}
