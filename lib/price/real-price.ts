import { GLOBAL_MARKETS } from '@/lib/price/global-prices'
import type { PostPrices } from '@/lib/shop-prices/store'

/**
 * The only prices a post page may show: prices that came from a shop.
 *  - read for that country by Admin > Price Updates, or
 *  - saved by the product imports from the Pakistani shop's own page (never for phones: the amounts in the phone
 *    articles are estimates, and many different phones carry the same one).
 * Anything else is shown as "Price not available".
 */
export interface RealPrice { text: string; amount: number; note: string }

const LISTED = /The listed price of [\s\S]{1,400}? in Pakistan is <strong>(PKR ([\d,]+)(?: to PKR [\d,]+)?)<\/strong>/
const REPORTED = /class="price-number">\s*(PKR ([\d,]+))\s*<\/strong>\s*<span[^>]*>\s*Reported local price/

export function realPrices(content: string, category: string, shop: PostPrices | null): Record<string, RealPrice> {
  const out: Record<string, RealPrice> = {}
  if (category !== 'mobile-phones') {
    const m = content.match(LISTED) || content.match(REPORTED)
    const amount = m ? Number(m[2].replace(/,/g, '')) : 0
    if (m && amount > 0) out.PK = { text: m[1], amount, note: 'Price listed by a shop in Pakistan. Confirm with the seller before you buy.' }
  }
  for (const [iso, p] of Object.entries(shop?.countries || {})) {
    if (!(p?.amount > 0)) continue
    const market = GLOBAL_MARKETS.find((m) => m.isoCode === iso && m.code === p.currency)
    const hosts = (p.shops || []).map((s) => s.host.replace(/^www\./, '')).slice(0, 3).join(', ')
    const when = new Date(p.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    out[iso] = {
      text: market ? market.format(p.amount) : `${p.currency} ${Math.round(p.amount).toLocaleString('en-US')}`,
      amount: p.amount,
      note: `Current shop price${hosts ? ` from ${hosts}` : ''} (updated ${when})`,
    }
  }
  return out
}
