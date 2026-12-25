import prisma from '@/lib/db'
import { SerperProvider, SerpApiProvider, BraveProvider, type ResearchProvider, type SearchResult } from '@/lib/research/providers'
import { getUsableKeys } from '@/lib/research/api-keys'

/**
 * Price sources per country and category: the websites Google shows first for "phone prices in <country>".
 * The list is kept in the settings table (one row per category + country). The list is permanent: a sync only adds
 * websites that are new, and sites you removed stay excluded. Prices must come from these real shops/price sites, specs can come from anywhere.
 */
export const COUNTRIES: { name: string; code: string; currency: string }[] = [
  { name: 'Pakistan', code: 'pk', currency: 'PKR' }, { name: 'United States', code: 'us', currency: 'USD' },
  { name: 'United Kingdom', code: 'gb', currency: 'GBP' }, { name: 'India', code: 'in', currency: 'INR' },
  { name: 'United Arab Emirates', code: 'ae', currency: 'AED' }, { name: 'Saudi Arabia', code: 'sa', currency: 'SAR' },
  { name: 'Canada', code: 'ca', currency: 'CAD' }, { name: 'Australia', code: 'au', currency: 'AUD' },
  { name: 'Bangladesh', code: 'bd', currency: 'BDT' }, { name: 'Germany', code: 'de', currency: 'EUR' },
  { name: 'France', code: 'fr', currency: 'EUR' }, { name: 'Italy', code: 'it', currency: 'EUR' },
  { name: 'Spain', code: 'es', currency: 'EUR' }, { name: 'Netherlands', code: 'nl', currency: 'EUR' },
  { name: 'Turkey', code: 'tr', currency: 'TRY' }, { name: 'Egypt', code: 'eg', currency: 'EGP' },
  { name: 'Nigeria', code: 'ng', currency: 'NGN' }, { name: 'South Africa', code: 'za', currency: 'ZAR' },
  { name: 'Kenya', code: 'ke', currency: 'KES' }, { name: 'Malaysia', code: 'my', currency: 'MYR' },
  { name: 'Indonesia', code: 'id', currency: 'IDR' }, { name: 'Philippines', code: 'ph', currency: 'PHP' },
  { name: 'Singapore', code: 'sg', currency: 'SGD' }, { name: 'Thailand', code: 'th', currency: 'THB' },
  { name: 'Vietnam', code: 'vn', currency: 'VND' }, { name: 'Sri Lanka', code: 'lk', currency: 'LKR' },
  { name: 'Nepal', code: 'np', currency: 'NPR' }, { name: 'Qatar', code: 'qa', currency: 'QAR' },
  { name: 'Kuwait', code: 'kw', currency: 'KWD' }, { name: 'Oman', code: 'om', currency: 'OMR' },
  { name: 'Brazil', code: 'br', currency: 'BRL' }, { name: 'Mexico', code: 'mx', currency: 'MXN' },
  { name: 'Japan', code: 'jp', currency: 'JPY' }, { name: 'South Korea', code: 'kr', currency: 'KRW' },
  { name: 'Russia', code: 'ru', currency: 'RUB' }, { name: 'Poland', code: 'pl', currency: 'PLN' },
]

/**
 * Categories whose shop prices can be updated.
 * scope 'world'    = searched in almost every country (phones, laptops, cars ...)
 * scope 'regional' = only in the listed countries (generators, UPS, solar: places with power problems)
 * scope 'pk'       = Pakistan only
 * Change a category's scope/countries here when your plan changes.
 */
export type Scope = 'world' | 'regional' | 'pk'
export interface PriceCategory { id: string; label: string; ready: boolean; scope: Scope; countries?: string[]; brands: string[]; queries: (country: string) => string[] }
const POWER = ['pk', 'in', 'bd', 'ng', 'za', 'eg', 'ph', 'ke', 'lk', 'np']
const q = (word: string) => (c: string) => [`${word} prices in ${c}`, `buy ${word} online price list ${c}`]
export const CATEGORIES: PriceCategory[] = [
  { id: 'mobile-phones', label: 'Mobile Phones', ready: true, scope: 'world', brands: [], queries: (c) => [`mobile phone prices in ${c}`, `latest smartphones price list ${c} buy online`] },
  { id: 'laptops', label: 'Laptops', ready: true, scope: 'world', brands: ['dell', 'hp', 'lenovo', 'asus', 'acer', 'apple', 'msi', 'microsoft', 'samsung', 'huawei'], queries: q('laptop') },
  { id: 'cars', label: 'Cars', ready: true, scope: 'world', brands: ['toyota', 'honda', 'suzuki', 'kia', 'hyundai', 'changan', 'mg', 'bmw', 'mercedes', 'audi', 'ford', 'nissan'], queries: (c) => [`new car prices in ${c}`, `car price list ${c}`] },
  { id: 'generator', label: 'Generators', ready: true, scope: 'regional', countries: POWER, brands: [], queries: q('generator') },
  { id: 'ups', label: 'UPS', ready: true, scope: 'regional', countries: POWER, brands: [], queries: q('UPS') },
  { id: 'inverter', label: 'Inverters', ready: true, scope: 'regional', countries: POWER, brands: [], queries: q('solar inverter') },
  { id: 'solar-panel', label: 'Solar Panels', ready: true, scope: 'regional', countries: POWER, brands: [], queries: q('solar panel') },
  { id: 'air-cooler', label: 'Air Coolers', ready: true, scope: 'pk', brands: [], queries: q('air cooler') },
  { id: 'water-dispenser', label: 'Water Dispensers', ready: true, scope: 'pk', brands: [], queries: q('water dispenser') },
]

/** countries a category may be updated for; null = all countries */
export function allowedCountries(cat: PriceCategory): string[] | null {
  return cat.scope === 'pk' ? ['pk'] : cat.scope === 'regional' ? cat.countries || ['pk'] : null
}

// not price sources: social networks, video, wikis, forums, search engines
const SKIP_HOST = /(^|\.)(wikipedia|wikimedia|youtube|youtu|facebook|instagram|twitter|x|reddit|quora|pinterest|tiktok|linkedin|medium|blogspot|wordpress|google|bing|yahoo|duckduckgo|apple\.stackexchange|github|play\.google)\.(com|org|be|net)$/i

export interface PriceSource { host: string; url: string; title: string; position: number }
export interface PriceSourceList { category: string; country: string; code: string; syncedAt: string; query: string; items: PriceSource[]; excluded: string[] }

const keyOf = (category: string, code: string) => `price_sources:${category}:${code}`

export async function loadList(category: string, code: string): Promise<PriceSourceList | null> {
  const row = await prisma.setting.findUnique({ where: { key: keyOf(category, code) } })
  if (!row) return null
  try { return JSON.parse(row.value) as PriceSourceList } catch { return null }
}

async function saveList(l: PriceSourceList) {
  const value = JSON.stringify(l)
  await prisma.setting.upsert({
    where: { key: keyOf(l.category, l.code) },
    update: { value },
    create: { key: keyOf(l.category, l.code), value, group: 'price-sources', description: `Price source websites: ${l.category} / ${l.country}` },
  })
}

/** keeps the first result of every website, drops social/video/wiki sites and the ones you removed */
export function pickSources(results: SearchResult[], excluded: string[], max: number, have: PriceSource[] = []): PriceSource[] {
  const seen = new Set(have.map((h) => h.host))
  const out = [...have]
  for (const r of results) {
    if (out.length >= max) break
    const host = r.domain.replace(/^www\./, '').toLowerCase()
    if (!host || seen.has(host) || excluded.includes(host) || SKIP_HOST.test(host)) continue
    seen.add(host)
    out.push({ host, url: r.url, title: r.title.slice(0, 140), position: out.length + 1 })
  }
  return out
}

/** Always a real search provider (never the local test one): the Serper keys of the admin panel first, then SerpAPI / Brave from the environment. */
async function realProvider(): Promise<ResearchProvider> {
  if ((await getUsableKeys()).length > 0) return new SerperProvider()
  if (process.env.SERPAPI_KEY) return new SerpApiProvider()
  if (process.env.BRAVE_API_KEY) return new BraveProvider()
  throw new Error('No search key found. Add a Serper key in Admin > Search API Keys (serper.dev gives free credits). Without a real key Google results cannot be read. / Search API Keys mein Serper key add karein.')
}

export async function syncSources(categoryId: string, code: string, max = 30): Promise<PriceSourceList> {
  const cat = CATEGORIES.find((c) => c.id === categoryId)
  const country = COUNTRIES.find((c) => c.code === code)
  if (!cat || !country) throw new Error('Unknown category or country.')
  if (!cat.ready) throw new Error(`${cat.label}: price sources are not set up yet (mobile phones first).`)
  const provider = await realProvider()
  const old = await loadList(categoryId, code)
  const excluded = old?.excluded || []
  // every saved shop stays as it is; Google can only add new ones after them
  let items: PriceSource[] = old?.items || []
  const cap = Math.min(100, items.length + max)
  const queries = cat.queries(country.name)
  for (const q of queries) {
    const res = await provider.search(q, { country: code, maxResults: Math.min(40, max + 10) })
    items = pickSources(res, excluded, cap, items)
    if (items.length >= cap) break
  }
  if (items.length === 0) throw new Error('Google returned no usable websites for this country. Try again later.')
  const list: PriceSourceList = { category: categoryId, country: country.name, code, syncedAt: new Date().toISOString(), query: queries[0], items, excluded }
  await saveList(list)
  return list
}

export async function removeSource(categoryId: string, code: string, host: string): Promise<PriceSourceList | null> {
  const l = await loadList(categoryId, code)
  if (!l) return null
  l.items = l.items.filter((i) => i.host !== host).map((i, n) => ({ ...i, position: n + 1 }))
  if (!l.excluded.includes(host)) l.excluded.push(host)
  await saveList(l)
  return l
}

export async function restoreExcluded(categoryId: string, code: string): Promise<PriceSourceList | null> {
  const l = await loadList(categoryId, code)
  if (!l) return null
  l.excluded = []
  await saveList(l)
  return l
}

export async function summary(): Promise<{ category: string; code: string; country: string; count: number; syncedAt: string }[]> {
  const rows = await prisma.setting.findMany({ where: { group: 'price-sources' }, select: { value: true } })
  const out: { category: string; code: string; country: string; count: number; syncedAt: string }[] = []
  for (const r of rows) {
    try { const l = JSON.parse(r.value) as PriceSourceList; out.push({ category: l.category, code: l.code, country: l.country, count: l.items.length, syncedAt: l.syncedAt }) } catch { /* skip */ }
  }
  return out
}

/** a shop you add yourself to a country's list */
export async function addManualSource(categoryId: string, code: string, url: string): Promise<PriceSourceList> {
  const country = COUNTRIES.find((c) => c.code === code)
  let u: URL
  try { u = new URL(url.trim()) } catch { throw new Error('That is not a valid link. It must start with https://') }
  if (!/^https?:$/.test(u.protocol)) throw new Error('The link must start with https://')
  const host = u.hostname.replace(/^www\./, '').toLowerCase()
  const l = (await loadList(categoryId, code)) || { category: categoryId, country: country?.name || code.toUpperCase(), code, syncedAt: new Date().toISOString(), query: '', items: [], excluded: [] }
  if (l.items.some((i) => i.host === host)) {
    l.items = l.items.map((i) => (i.host === host ? { ...i, url: u.href } : i)) // same shop: use the new link
  } else {
    l.items.push({ host, url: u.href, title: 'Added by you', position: l.items.length + 1 })
  }
  l.excluded = l.excluded.filter((h) => h !== host)
  await saveList(l)
  return l
}
