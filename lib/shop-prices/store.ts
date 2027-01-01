import prisma from '@/lib/db'
import { GLOBAL_MARKETS, type CountryPriceItem } from '@/lib/price/global-prices'

/**
 * Real shop prices per post and country, kept in the settings table (one row per post: "shop_prices:<postId>").
 * The post page reads this row and, for the visitor's country, shows the stored shop price instead of the estimate.
 * Nothing here is converted between currencies: a country only gets a price read in its own currency.
 */
export interface ShopEntry { host: string; name: string; amount: number; url: string; at: string }
export interface CountryPrice { currency: string; amount: number; min: number; max: number; shops: ShopEntry[]; updatedAt: string }
export interface PostPrices { countries: Record<string, CountryPrice>; history: { at: string; country: string; amount: number }[] }

const keyOf = (postId: string) => `shop_prices:${postId}`

export async function getShopPrices(postId: string): Promise<PostPrices | null> {
  const row = await prisma.setting.findUnique({ where: { key: keyOf(postId) }, select: { value: true } })
  if (!row) return null
  try { return JSON.parse(row.value) as PostPrices } catch { return null }
}

export async function getShopPricesMany(postIds: string[]): Promise<Map<string, PostPrices>> {
  const out = new Map<string, PostPrices>()
  if (!postIds.length) return out
  const rows = await prisma.setting.findMany({ where: { key: { in: postIds.map(keyOf) } }, select: { key: true, value: true } })
  for (const r of rows) { try { out.set(r.key.replace('shop_prices:', ''), JSON.parse(r.value)) } catch { /* skip */ } }
  return out
}

/** the starting price of a country = the lowest-middle price across the shops that were read */
function summarize(shops: ShopEntry[]) {
  const a = shops.map((s) => s.amount).sort((x, y) => x - y)
  return { amount: a[Math.floor((a.length - 1) / 2)], min: a[0], max: a[a.length - 1] }
}

export interface UpsertResult { status: 'saved' | 'unchanged' | 'suspicious'; previous?: number; amount: number }

/** adds/replaces one shop's price for a post and country; refuses a price that jumps by more than 2.5x or below 0.4x */
export async function upsertShopPrice(postId: string, country: string, currency: string, entry: ShopEntry, existing: PostPrices | null | undefined): Promise<UpsertResult> {
  const cc = country.toUpperCase()
  const data: PostPrices = existing ? JSON.parse(JSON.stringify(existing)) : { countries: {}, history: [] }
  const cur = data.countries[cc]
  const previous = cur?.amount
  if (cur && cur.currency !== currency) { delete data.countries[cc] }
  const base = data.countries[cc]
  if (base && base.amount > 0 && (entry.amount > base.amount * 2.5 || entry.amount < base.amount * 0.4)) {
    return { status: 'suspicious', previous, amount: entry.amount }
  }
  const shops = [...(base?.shops || []).filter((s) => s.host !== entry.host), entry]
  const sum = summarize(shops)
  data.countries[cc] = { currency, ...sum, shops, updatedAt: entry.at }
  if (previous !== sum.amount) data.history = [...(data.history || []), { at: entry.at, country: cc, amount: sum.amount }].slice(-40)
  const value = JSON.stringify(data)
  await prisma.setting.upsert({
    where: { key: keyOf(postId) },
    update: { value },
    create: { key: keyOf(postId), value, group: 'shop-prices', description: 'Real shop prices per country' },
  })
  return { status: previous === sum.amount ? 'unchanged' : 'saved', previous, amount: sum.amount }
}

/** Sets all shops of one country at once (one write). Shops read earlier that are older than 30 days are dropped. */
export async function setCountryShops(postId: string, country: string, currency: string, entries: ShopEntry[], existing: PostPrices | null | undefined): Promise<number> {
  const cc = country.toUpperCase()
  const data: PostPrices = existing ? JSON.parse(JSON.stringify(existing)) : { countries: {}, history: [] }
  const old = data.countries[cc]
  const fresh = Date.now() - 30 * 24 * 3600e3
  const keep = old && old.currency === currency ? old.shops.filter((s) => !entries.some((e) => e.host === s.host) && Date.parse(s.at) > fresh) : []
  const shops = [...entries, ...keep]
  const sum = summarize(shops)
  const at = entries[0].at
  data.countries[cc] = { currency, ...sum, shops, updatedAt: at }
  if (old?.amount !== sum.amount) data.history = [...(data.history || []), { at, country: cc, amount: sum.amount }].slice(-40)
  const value = JSON.stringify(data)
  await prisma.setting.upsert({
    where: { key: keyOf(postId) },
    update: { value },
    create: { key: keyOf(postId), value, group: 'shop-prices', description: 'Real shop prices per country' },
  })
  return sum.amount
}

/** used by the post page: put the stored shop prices into the worldwide price list (in place) */
export function applyShopPrices(matrix: CountryPriceItem[], real: PostPrices): void {
  for (const [cc, p] of Object.entries(real.countries || {})) {
    const market = GLOBAL_MARKETS.find((m) => m.isoCode === cc)
    const when = new Date(p.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    const hosts = p.shops.map((s) => s.host.replace(/^www\./, '')).slice(0, 3).join(', ')
    const note = `Current shop price from ${hosts} (updated ${when})`
    const idx = matrix.findIndex((m) => m.isoCode === cc)
    if (idx >= 0 && market && market.code === p.currency) {
      matrix[idx] = { ...matrix[idx], amount: p.amount, amountFormatted: market.format(p.amount), status: 'Official Store', marketNote: note }
    } else if (idx < 0) {
      matrix.push({
        country: cc, isoCode: cc, code: p.currency, flag: '🌐', currency: p.currency, symbol: p.currency,
        amount: p.amount, amountFormatted: `${p.currency} ${Math.round(p.amount).toLocaleString('en-US')}`,
        usdConverted: '', status: 'Official Store', marketNote: note,
      })
    }
  }
}
