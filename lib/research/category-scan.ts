import * as cheerio from 'cheerio'

export interface ScannedItem {
  name: string
  url: string
  imageUrl?: string
}

const NOISE_TEXT = /^(home|menu|login|log in|sign ?up|register|contact|about|privacy|terms|search|cart|checkout|next|previous|prev|more|view all|see all|read more|compare|reviews?|news|blog|faq|help|support|cookie|subscribe|share|filter|sort|apply|close|back to top|skip to content)$/i
const NOISE_PHRASE = /\b(top\s?\d+|best\s.+\s(in|of|under)\s|buying guide|how to|\svs\.?\s)\b/i
const NOISE_SECTION = 'nav, header, footer, aside, [role="navigation"], .menu, .navbar, .pagination, .breadcrumb, .breadcrumbs, .footer, .sidebar, .widget, #footer, #header, #menu'

export const absUrl = (href: string, base: URL) => {
  try {
    return new URL(href, base.href).href
  } catch {
    return ''
  }
}

/**
 * Universal item finder for ANY category/listing page: the product links of a listing share the same URL shape
 * (same folder, same depth), so the biggest such group of links is the list of items.
 */
export function genericExtract($: cheerio.CheerioAPI, base: URL): ScannedItem[] {
  // 1. structured data (ItemList / Product) when the site provides it
  const fromJsonLd: ScannedItem[] = []
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const walk = (node: any) => {
        if (!node) return
        if (Array.isArray(node)) return node.forEach(walk)
        if (typeof node !== 'object') return
        if (node['@type'] === 'ItemList' && Array.isArray(node.itemListElement)) {
          for (const it of node.itemListElement) {
            const item = it.item || it
            const name = String(item.name || it.name || '').trim()
            const url = absUrl(String(item.url || it.url || ''), base)
            if (name && url) fromJsonLd.push({ name, url, imageUrl: typeof item.image === 'string' ? item.image : undefined })
          }
        }
        for (const k of Object.keys(node)) if (typeof node[k] === 'object') walk(node[k])
      }
      walk(JSON.parse($(el).contents().text()))
    } catch {}
  })
  if (fromJsonLd.length >= 4) return fromJsonLd

  // 2. repeated pattern: product links of a listing sit in the same kind of container and mostly carry a picture
  const domSig = (el: any): string => {
    const parts: string[] = []
    let node: any = el
    for (let i = 0; i < 4 && node && node.tagName; i++) {
      const cls = String($(node).attr('class') || '').split(/\s+/).filter(Boolean)[0] || ''
      parts.push(node.tagName.toLowerCase() + (cls ? '.' + cls.replace(/\d+/g, '') : ''))
      node = node.parent
    }
    return parts.join('<')
  }
  type Entry = { url: string; name: string; img?: string; sig: string; hasImg: boolean }
  const byUrl = new Map<string, Entry>()
  $('a[href]').each((_, el) => {
    const a = $(el)
    if (a.closest(NOISE_SECTION).length) return
    const href = a.attr('href') || ''
    if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(href)) return
    const url = absUrl(href, base)
    if (!url) return
    let u: URL
    try {
      u = new URL(url)
    } catch {
      return
    }
    if (u.hostname !== base.hostname) return
    if (u.pathname.replace(/\/$/, '') === base.pathname.replace(/\/$/, '')) return
    const imgEl = a.find('img').first()
    const heading = a.find('h2, h3, h4, h5, .title, .name, strong').first().text()
    let name = (a.attr('title') || heading || a.text() || imgEl.attr('alt') || '').replace(/\s+/g, ' ').trim()
    name = name.split(/\s{2,}|\n/)[0].trim().replace(/\s+(prices?|specs?|specifications?)$/i, '')
    const img = imgEl.attr('src') || imgEl.attr('data-src') || imgEl.attr('data-lazy-src')
    const valid = name.length >= 3 && name.length <= 90 && !NOISE_TEXT.test(name) && !NOISE_PHRASE.test(name)
    const prev = byUrl.get(url)
    if (!prev) {
      byUrl.set(url, { url, name: valid ? name : '', img, sig: domSig(el), hasImg: !!img })
    } else {
      // the same product is often linked twice (picture + title): keep the name and the picture
      if (valid && !prev.name) prev.name = name
      if (img && !prev.img) {
        prev.img = img
        prev.hasImg = true
        prev.sig = domSig(el)
      }
    }
  })
  const groups = new Map<string, Entry[]>()
  byUrl.forEach((e) => {
    if (!e.name) return
    const arr = groups.get(e.sig) || []
    arr.push(e)
    groups.set(e.sig, arr)
  })
  let best: Entry[] = []
  let bestScore = 0
  groups.forEach((arr) => {
    if (arr.length < 4) return
    const avgWords = arr.reduce((n, e) => n + e.name.split(' ').length, 0) / arr.length
    if (avgWords > 9) return // sentences = articles, not product names
    const imgs = arr.filter((e) => e.hasImg).length
    const score = arr.length + imgs * 2
    if (score > bestScore) {
      best = arr
      bestScore = score
    }
  })
  return best.map((e) => ({ name: e.name, url: e.url, imageUrl: e.img ? absUrl(e.img, base) : undefined }))
}

/** link to the next page of a listing */
export function findNextUrl($: cheerio.CheerioAPI, base: URL): string | null {
  const rel = $('a[rel="next"], link[rel="next"], a.pages-next, a.next, .pagination a.next, li.next a').first().attr('href')
  if (rel) return absUrl(rel, base)
  let found: string | null = null
  $('a[href]').each((_, el) => {
    if (found) return
    const t = $(el).text().replace(/\s+/g, ' ').trim().toLowerCase()
    if (/^(next|next page|next »|next ›|»|›|older)$/.test(t)) found = absUrl($(el).attr('href') || '', base)
  })
  return found
}

