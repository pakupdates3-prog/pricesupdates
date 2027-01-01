import * as cheerio from 'cheerio'

/**
 * Reads products and their CURRENT prices from a shop's list page.
 * 1) structured data (JSON-LD Product / ItemList): the most reliable, 2) product cards in the page.
 * Only prices in the currency of the chosen country are accepted; nothing is converted or invented.
 */
export interface ShopItem { name: string; url: string; amount: number }

const TOKENS: Record<string, string> = {
  PKR: 'PKR|Rs\\.?|₨', USD: '\\$|USD|US\\$', INR: '₹|INR|Rs\\.?', GBP: '£|GBP', EUR: '€|EUR', AED: 'AED|Dhs?\\.?|د\\.إ', SAR: 'SAR|SR|﷼',
  CAD: 'CA\\$|C\\$|\\$|CAD', AUD: 'A\\$|AU\\$|\\$|AUD', BDT: '৳|BDT|Tk\\.?', JPY: '¥|JPY|円', KRW: '₩|KRW', TRY: '₺|TRY|TL', BRL: 'R\\$|BRL',
  MYR: 'RM|MYR', THB: '฿|THB', PHP: '₱|PHP', SGD: 'S\\$|SGD|\\$', NGN: '₦|NGN', ZAR: 'R|ZAR', EGP: 'E£|EGP|LE', KES: 'KSh|KES|Ksh',
  VND: '₫|VND', IDR: 'Rp\\.?|IDR', MXN: 'MX\\$|MXN|\\$', PLN: 'zł|PLN', RUB: '₽|RUB', QAR: 'QAR|QR', KWD: 'KD|KWD', OMR: 'OMR|RO',
  LKR: 'Rs\\.?|LKR', NPR: 'Rs\\.?|NPR|रू', CNY: '¥|CNY|RMB|元', HKD: 'HK\\$|HKD', NZD: 'NZ\\$|NZD|\\$', ARS: '\\$|ARS', CHF: 'CHF|Fr\\.?', SEK: 'SEK|kr', NOK: 'NOK|kr', DKK: 'DKK|kr',
}

/** "1,31,999" · "5 328,42" · "1.299,00" · "349,90" · "4.999.000" -> number: only 1-2 digits after the last mark are cents */
export function toAmount(raw: string): number {
  const num = raw.trim().replace(/[.,' ]+$/, '')
  const dec = num.match(/[.,](\d{1,2})$/)
  const whole = (dec ? num.slice(0, -dec[0].length) : num).replace(/\D/g, '')
  return Number(whole + (dec ? '.' + dec[1] : '')) || 0
}

/** the numbers (as plain numbers) written next to a currency sign/code of this currency */
export function pricesIn(text: string, currency: string): number[] {
  const tok = TOKENS[currency.toUpperCase()] || currency.toUpperCase()
  // 1,31,999 (Indian grouping), 131,999 / 1.299,00, or a plain number
  const num = '(\\d{1,2}(?:,\\d{2})+,\\d{3}(?:\\.\\d{1,2})?|\\d{1,3}(?:[,.\\s\\u00a0]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)'
  // sign before the amount (Rs 54,495 / $999); a code or sign AFTER the amount only where that is normal (1.299 € / 999 USD)
  const tok2 = tok.split('|').filter((t) => (/^[A-Za-z]{3}$/.test(t) && t === t.toUpperCase()) || /^(€|₺|₫|円|元|₽|zł)$/.test(t)).join('|')
  const re = new RegExp(`(?:(?<![A-Za-z])(?:${tok})\\s*${num})` + (tok2 ? `|(?:${num}\\s*(?:${tok2})(?![A-Za-z]))` : ''), 'gi')
  const out: number[] = []
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    const raw = m[1] || m[2]
    if (!raw) continue
    // before the amount: skip instalment / monthly / advance amounts
    const before = text.slice(Math.max(0, m.index - 24), m.index).toLowerCase()
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 14).toLowerCase()
    if (/(emi|month|installment|instalment|advance|down\s?payment|save|off|discount)/.test(before) || /(\/\s?m|per month|\/mo|a month|off)/.test(after)) continue
    const n = toAmount(raw)
    if (Number.isFinite(n) && n > 0) out.push(n)
  }
  return out
}

/** position of the first currency sign/code (with an amount) in the text, or -1 */
function firstPriceIndex(text: string, currency: string): number {
  const tok = TOKENS[currency.toUpperCase()] || currency.toUpperCase()
  const m = new RegExp(`(?:${tok})\\s*\\d`, 'i').exec(text)
  return m ? m.index : -1
}

/** "4.9101Reviews Infinix Hot 60i" -> "Infinix Hot 60i" */
function tidyName(t: string): string {
  return clean(t.replace(/^[\d.]+\s*(reviews?|ratings?)\s*/i, '').replace(/\b(\d+%\s*off|express delivery)\b/gi, ' '))
}
const goodName = (n: string) => n.length >= 4 && n.length <= 100 && /[A-Za-z]{2}/.test(n) && !/^(price|rs|usd|from|add to|compare|view|buy now|sort|filter)/i.test(n)

const abs = (href: string, base: string) => { try { return new URL(href, base).href.split('#')[0] } catch { return '' } }
const clean = (s: string) => s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()

function fromJsonLd($: cheerio.CheerioAPI, base: string, currency: string): ShopItem[] {
  const items: ShopItem[] = []
  const priceOf = (offers: any): number => {
    const list = Array.isArray(offers) ? offers : offers ? [offers] : []
    const vals: number[] = []
    for (const o of list) {
      const cur = String(o?.priceCurrency || '').toUpperCase()
      if (cur && cur !== currency.toUpperCase()) continue
      for (const k of ['price', 'lowPrice']) {
        const v = parseFloat(String(o?.[k] ?? '').replace(/,/g, ''))
        if (Number.isFinite(v) && v > 0) vals.push(v)
      }
      if (o?.priceSpecification?.price) { const v = parseFloat(String(o.priceSpecification.price).replace(/,/g, '')); if (v > 0) vals.push(v) }
    }
    return vals.length ? Math.min(...vals) : 0
  }
  const visit = (node: any) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) { node.forEach(visit); return }
    const t = [].concat(node['@type'] || []).join(',')
    if (/Product/i.test(t) && node.name) {
      const amount = priceOf(node.offers)
      const url = abs(String(node.url || node['@id'] || ''), base)
      if (amount > 0) items.push({ name: clean(String(node.name)), url: url || base, amount })
    }
    if (node.itemListElement) visit(node.itemListElement)
    if (node.item) visit(node.item)
    if (node['@graph']) visit(node['@graph'])
  }
  $('script[type="application/ld+json"]').each((_, s) => {
    try { visit(JSON.parse($(s).text())) } catch { /* ignore broken JSON */ }
  })
  return items
}

function fromCards($: cheerio.CheerioAPI, base: string, currency: string): ShopItem[] {
  $('script, style, noscript, nav, header, footer').remove()
  const out: ShopItem[] = []
  const seen = new Set<string>()
  $('a[href]').each((_, a) => {
    const href = abs($(a).attr('href') || '', base)
    if (!href || seen.has(href)) return
    // the whole card is one link: "Name Rs 54,495 Rs 58,999"
    const own = clean($(a).text())
    const ownPrices = pricesIn(own, currency)
    if (ownPrices.length) {
      const cut = firstPriceIndex(own, currency)
      const nm = tidyName(cut > 0 ? own.slice(0, cut) : '')
      if (goodName(nm)) { seen.add(href); out.push({ name: nm, url: href, amount: Math.min(...ownPrices) }) }
      return
    }
    const text = tidyName($(a).attr('title') || $(a).find('img').attr('alt') || $(a).text())
    if (!goodName(text)) return
    let el = $(a)
    for (let up = 0; up < 5; up++) {
      el = el.parent()
      if (!el.length) break
      const prices = pricesIn(clean(el.text()), currency)
      if (prices.length) {
        const links = new Set<string>()
        el.find('a[href]').each((__, x) => { if (clean($(x).text()).length >= 6 || $(x).find('img').length) links.add(abs($(x).attr('href') || '', base)) })
        if (links.size > 3) return // a wrapper around many products, not one card
        seen.add(href)
        out.push({ name: text, url: href, amount: Math.min(...prices) })
        return
      }
    }
  })
  return out
}

export function extractShopProducts(html: string, base: string, currency: string): { items: ShopItem[]; via: 'structured' | 'cards' | 'none'; next: string | null } {
  const $ = cheerio.load(html)
  let next = $('a[rel=next], a.next, .next a, .pagination a.next').first().attr('href') || ''
  if (!next) $('a').each((_, a) => { if (!next && /^(next|older|›|»|next ›|next »)$/i.test(clean($(a).text()))) next = $(a).attr('href') || '' })
  let items = fromJsonLd($, base, currency)
  let via: 'structured' | 'cards' | 'none' = items.length >= 3 ? 'structured' : 'none'
  if (via === 'none') {
    items = fromCards($, base, currency)
    via = items.length ? 'cards' : 'none'
  }
  const uniq = new Map<string, ShopItem>()
  for (const it of items) if (!uniq.has(it.url + it.name)) uniq.set(it.url + it.name, it)
  return { items: [...uniq.values()], via, next: next ? abs(next, base) : null }
}
