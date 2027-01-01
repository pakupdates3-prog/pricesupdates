import { Prisma } from '@prisma/client'
import prisma from '@/lib/db'
import { GLOBAL_MARKETS } from '@/lib/price/global-prices'
import { getShopPrices, setCountryShops } from './store'
import { searchShopping, searchWeb, creditsLeft, isSamePhone, isSameItem, pickPrices, OutOfCredits, type Listing } from './shopping'

/**
 * "Fix all prices": for every product without a fresh shop price it asks Google Shopping, country by country, which shops
 * sell it and for how much, and saves those prices. Runs in the server, so the page may be closed. The progress is kept in
 * the settings table; when the server restarts, the job continues as soon as the admin page is opened again.
 */
export interface PriceJob {
  running: boolean
  countries: string[]
  category: string
  drafts: boolean
  oldPhones: boolean
  maxCredits: number
  used: number
  saved: number
  none: number
  skipped: number
  done: number
  total: number
  status: string
  log: string[]
  beat: number
}
interface Item { id: string; title: string; slug: string; brand: string; year: number; phone: boolean; hasPk: boolean }

const KEY = 'price_job'
const MISS = (cc: string) => `price_misses:${cc.toUpperCase()}`
const DAY = 24 * 3600e3
/** a price read within this time is not asked again */
const FRESH = 7 * DAY
/** a product no shop of a country sells is asked again after this time */
const MISS_FRESH = 30 * DAY
/** most that one product in one country can cost: 1 credit for the results, 2 more when those are not enough */
const COST = 3
const g = globalThis as unknown as { __priceJob?: { active: boolean; stop: boolean } }

/** rough value of 1 USD, only to notice nonsense prices; never used to make a price */
const RATES: Record<string, number> = { NGN: 1500, KES: 129, ZAR: 18, EGP: 49, PHP: 58, THB: 34, VND: 25500, LKR: 300, TRY: 42, BRL: 5.6, MXN: 18.5, ARS: 1400 }
export const usdRate = (cur: string) => GLOBAL_MARKETS.find((m) => m.code === cur)?.rate || RATES[cur] || 1

/** most searched countries first, so that the credits go where they help most */
const ORDER = ['PK', 'IN', 'AE', 'SA', 'BD', 'GB', 'US', 'CA', 'AU', 'DE', 'NG', 'KE', 'ZA', 'EG', 'MY', 'ID', 'PH', 'LK', 'SG', 'TR', 'FR', 'IT', 'ES', 'NL', 'PT', 'TH', 'VN', 'BR', 'MX', 'AR']
const rank = (c: string) => { const i = ORDER.indexOf(c); return i < 0 ? 99 : i }

async function read<T>(key: string, fallback: T): Promise<T> {
  const row = await prisma.setting.findUnique({ where: { key }, select: { value: true } })
  try { return row ? (JSON.parse(row.value) as T) : fallback } catch { return fallback }
}
async function write(key: string, v: unknown) {
  const value = JSON.stringify(v)
  await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value, group: 'price-job', description: 'Automatic price update' } })
}

export const getPriceJob = () => read<PriceJob | null>(KEY, null)
const isAlive = (j: PriceJob | null) => !!j?.running && Date.now() - j.beat < 120_000

export async function activeCountries(): Promise<{ code: string; name: string; currency: string }[]> {
  const rows = await prisma.country.findMany({ where: { isActive: true }, include: { currency: true } })
  return rows.map((c) => ({ code: c.code.toUpperCase(), name: c.name, currency: c.currency.code.toUpperCase() })).sort((a, b) => rank(a.code) - rank(b.code) || a.name.localeCompare(b.name))
}

/** products that can get a price: the newest first; phones of 7+ years ago are left out unless asked for (shops no longer sell them) */
async function loadItems(category: string, drafts: boolean, oldPhones: boolean): Promise<Item[]> {
  // the list first, then the articles in small parts: one big query over all articles takes minutes
  const list = await prisma.post.findMany({
    where: {
      status: drafts ? { in: ['PUBLISHED', 'DRAFT'] } : 'PUBLISHED',
      ...(category === 'all' ? {} : { categories: { some: { category: { slug: category } } } }),
    },
    select: { id: true, title: true, slug: true, categories: { select: { category: { select: { slug: true } } } } },
  })
  const facts = new Map<string, { y: string | null; pk: unknown; cmp: unknown }>()
  for (let n = 0; n < list.length; n += 200) {
    const part = await prisma.$queryRaw<{ id: string; y: string | null; pk: unknown; cmp: unknown }[]>`
      select id, regexp_substr(content, '(Announced|Launch Year)[^0-9]{1,90}(19|20)[0-9]{2}') y,
        (locate('Reported local price', content) > 0 or content regexp 'in Pakistan is <strong>PKR [0-9]') pk,
        (left(content, 8) = '<!--cmp:') cmp
      from posts where id in (${Prisma.join(list.slice(n, n + 200).map((p) => p.id))})`
    for (const r of part) facts.set(r.id, r)
  }
  const rows = list
    .filter((p) => facts.has(p.id) && !Number(facts.get(p.id)!.cmp))
    .map((p) => ({ id: p.id, title: p.title, slug: p.slug, y: facts.get(p.id)!.y, pk: facts.get(p.id)!.pk, phone: p.categories.some((c) => c.category.slug === 'mobile-phones') ? 1 : 0 }))
  const newest = new Date().getFullYear() - 7
  return rows
    .map((r) => ({
      id: r.id, title: r.title, slug: r.slug, phone: Number(r.phone) === 1, hasPk: Number(r.pk) === 1,
      brand: r.title.trim().split(/\s+/)[0].toLowerCase(), year: Number((r.y || '').slice(-4)) || 0,
    }))
    .filter((i) => !i.phone || oldPhones || !i.year || i.year >= newest) // no year in the article: not known to be old
    .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title))
}

/** phones are priced in every country, other products only in Pakistan (their models are sold there), when the shop price is missing */
const wanted = (i: Item, cc: string) => (i.phone ? true : cc === 'PK' && !i.hasPk)

/** what still has to be asked, per country (everything is read once, not once per country) */
async function pendingAll(items: Item[], countries: string[]): Promise<Map<string, Item[]>> {
  const rows = await prisma.setting.findMany({
    where: { OR: [{ key: { startsWith: 'shop_prices:' } }, { key: { startsWith: 'price_misses:' } }] },
    select: { key: true, value: true },
  })
  const recent = new Set<string>()
  for (const r of rows) {
    try {
      const v = JSON.parse(r.value)
      if (r.key.startsWith('price_misses:')) {
        const cc = r.key.slice('price_misses:'.length)
        for (const [id, at] of Object.entries(v as Record<string, number>)) if (Date.now() - at < MISS_FRESH) recent.add(cc + id)
      } else {
        const id = r.key.slice('shop_prices:'.length)
        for (const [cc, p] of Object.entries((v.countries || {}) as Record<string, { updatedAt: string }>)) if (Date.now() - Date.parse(p.updatedAt) < FRESH) recent.add(cc + id)
      }
    } catch { /* skip */ }
  }
  return new Map(countries.map((cc) => [cc, items.filter((i) => wanted(i, cc) && !recent.has(cc + i.id))]))
}

export async function planPrices(opts: { countries: string[]; category: string; drafts: boolean; oldPhones: boolean }) {
  const items = await loadItems(opts.category, opts.drafts, opts.oldPhones)
  let searches = 0
  for (const q of (await pendingAll(items, opts.countries)).values()) searches += q.length
  return { products: items.length, searches, credits: searches * COST, left: await creditsLeft() }
}

export async function startPriceJob(opts: { countries: string[]; category: string; drafts: boolean; oldPhones: boolean; maxCredits: number }): Promise<{ ok: boolean; error?: string }> {
  if (g.__priceJob?.active || isAlive(await getPriceJob())) return { ok: false, error: 'The price update is already running.' }
  if (!opts.countries.length) return { ok: false, error: 'Choose at least one country.' }
  await write(KEY, { running: true, ...opts, used: 0, saved: 0, none: 0, skipped: 0, done: 0, total: 0, status: 'Starting...', log: [], beat: Date.now() } satisfies PriceJob)
  void run()
  return { ok: true }
}

export async function stopPriceJob() {
  if (g.__priceJob) g.__priceJob.stop = true
  const j = await getPriceJob()
  if (j) await write(KEY, { ...j, running: false, status: 'Stopped. Press the button to continue.' })
}

/** the server restarted in the middle: go on from where it was (finished products are fresh, so they are not asked again) */
export async function resumePriceJob() {
  const j = await getPriceJob()
  if (j?.running && !isAlive(j) && !g.__priceJob?.active) void run()
}

async function run() {
  if (g.__priceJob?.active) return
  const ctl: { active: boolean; stop: boolean } = { active: true, stop: false }
  g.__priceJob = ctl
  const j = (await getPriceJob()) as PriceJob
  const log = (m: string) => { j.log = [m, ...j.log].slice(0, 200) }
  const save = async () => {
    j.beat = Date.now()
    // "Stop" may have been pressed on another server process
    const now = await getPriceJob()
    if (now && !now.running) ctl.stop = true
    if (!ctl.stop) await write(KEY, j)
  }
  let end = 'Finished.'
  try {
    const all = await activeCountries()
    const countries = all.filter((c) => j.countries.includes(c.code))
    const items = await loadItems(j.category, j.drafts, j.oldPhones)
    const has5g = new Set(items.filter((i) => i.phone && / 5g$/i.test(i.title)).map((i) => i.title.toLowerCase().replace(/ 5g$/, '')))
    const titles = new Map(items.map((i) => [i.id, i]))
    const queues = await pendingAll(items, countries.map((c) => c.code))
    j.total = j.done + [...queues.values()].reduce((n, q) => n + q.length, 0)
    await save()

    for (const c of countries) {
      const queue = queues.get(c.code)!
      if (!queue.length || ctl.stop) continue
      const rate = usdRate(c.currency)
      const floor = 20 * rate
      const miss = await read<Record<string, number>>(MISS(c.code), {})
      const finished = new Set<string>()
      // a brand that no shop of this country sells is left after 6 products in a row, to save credits (not in Pakistan, the main country)
      const dry = new Map<string, number>()
      let inCountry = 0
      for (const it of queue) {
        if (ctl.stop) break
        if (finished.has(it.id)) { j.done++; continue }
        if (c.code !== 'PK' && (dry.get(it.brand) || 0) >= 6) { j.skipped++; j.done++; continue }
        if (j.used + COST > j.maxCredits) { end = `Your limit of ${j.maxCredits} credits for this run is used. Press the button to continue.`; ctl.stop = true; break }
        j.status = `${c.name}: ${it.title}`
        let listings: Listing[] = []
        const offers = (item: Item) => pickPrices(listings, item.title, (t) => (item.phone ? isSamePhone(item.title, t, has5g.has(item.title.toLowerCase())) : isSameItem(item.title, t)), c.code, c.currency, floor)
        try {
          const q = `${it.title} price in ${c.name}`
          const web = await searchWeb(q, c.code, c.currency)
          j.used += 1
          listings = web.listings
          if (offers(it).length < 2) { const more = await searchShopping(q, c.code); j.used += 2; listings = [...listings, ...more] }
          if (!web.found && !listings.length) throw new Error('Google gave no answer, it will be asked again next time')
        } catch (e: any) {
          if (e instanceof OutOfCredits) { end = e.message; ctl.stop = true; break }
          log(`✗ ${c.name}: ${it.title}: ${e?.message || 'search failed'}`)
          j.done++
          continue
        }
        const at = new Date().toISOString()
        // the answer often holds neighbouring models too: use them for the other products of this country
        for (const other of [it, ...queue.filter((q) => q !== it && q.brand === it.brand && !finished.has(q.id))]) {
          const shops = offers(other)
          if (!shops.length || (other !== it && shops.length < 2)) continue
          const stored = await getShopPrices(other.id)
          // far from what the shops of other countries ask: a wrong listing, not a cheap shop
          const abroad = Object.entries(stored?.countries || {}).filter(([cc]) => cc !== c.code).map(([, p]) => p.amount / usdRate(p.currency)).sort((a, b) => a - b)
          const ref = abroad[Math.floor((abroad.length - 1) / 2)]
          const usd = shops[Math.floor((shops.length - 1) / 2)].amount / rate
          if (ref && (usd < ref * 0.5 || usd > ref * 2)) continue
          const amount = await setCountryShops(other.id, c.code, c.currency, shops.map((s) => ({ ...s, at })), stored)
          finished.add(other.id)
          delete miss[other.id]
          j.saved++; inCountry++
          log(`✓ ${c.name}: ${titles.get(other.id)?.title} = ${c.currency} ${amount.toLocaleString('en-US')} (${shops.slice(0, 3).map((s) => s.host).join(', ')})`)
        }
        if (finished.has(it.id)) dry.set(it.brand, 0)
        else { j.none++; miss[it.id] = Date.now(); dry.set(it.brand, (dry.get(it.brand) || 0) + 1) }
        j.done++
        if (j.done % 5 === 0) { await save(); await write(MISS(c.code), miss) }
        await new Promise((r) => setTimeout(r, 250))
      }
      await write(MISS(c.code), miss)
      log(`■ ${c.name}: ${inCountry} prices saved`)
      await save()
    }
  } catch (e: any) {
    end = `Stopped by an error: ${e?.message || 'unknown'}`
  }
  const stopped = (await getPriceJob())?.running === false
  if (stopped) end = 'Stopped. Press the button to continue.'
  await write(KEY, { ...j, running: false, status: end, beat: Date.now() }).catch(() => undefined)
  g.__priceJob = { active: false, stop: false }
}
