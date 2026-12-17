import * as cheerio from 'cheerio'
import { politeGet } from './http'
import { parseAnyPage } from './manual'
import { parseGsmarenaSpecs, normalizeGsmarenaSpecs } from '@/lib/specs/gsmarena'

/** built-in ids are listed in SOURCES; websites you add yourself get ids starting with c_ */
export type SourceId = string
export type Specs = Record<string, string>
export interface Brand { name: string; url: string }
export interface CatItem { name: string; url: string; brand: string }

export interface Source {
  id: SourceId
  label: string
  short: string
  /** lower number wins when sources disagree and no value has more votes */
  priority: number
  host: string
  brands(): Promise<Brand[]>
  /** reads one listing page: the models on it and the address of the next page */
  scanPage(brand: Brand, pageUrl: string): Promise<{ items: CatItem[]; next: string | null }>
  parse(html: string): Specs
  /** every labelled row of the page as "section|title" (used for the extra specifications) */
  raw(html: string): Specs
}

const clean = (s: string) => s.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
const abs = (href: string, base: string) => {
  try { return new URL(href, base).href } catch { return '' }
}
const titleCase = (s: string) => s.replace(/[-_]+/g, ' ').replace(/\b([a-z])/g, (m) => m.toUpperCase()).trim()

function pageNumber(url: string): number {
  const m = url.match(/\/page\/(\d+)\/?/)
  return m ? Number(m[1]) : 1
}
function pageUrl(base: string, n: number): string {
  const root = base.replace(/\/page\/\d+\/?$/, '').replace(/\/?$/, '/')
  return n <= 1 ? root : `${root}page/${n}/`
}

// ───────────────────────────── GSMArena ─────────────────────────────
const gsmarena: Source = {
  id: 'gsmarena', label: 'GSMArena', short: 'G', priority: 1, host: 'www.gsmarena.com',
  async brands() {
    const $ = cheerio.load(await politeGet('https://www.gsmarena.com/makers.php3'))
    const out: Brand[] = []
    $('.st-text a').each((_, a) => {
      const href = $(a).attr('href') || ''
      const m = href.match(/^(.+)-phones-\d+\.php$/)
      if (m) out.push({ name: titleCase(m[1]), url: abs(href, 'https://www.gsmarena.com/') })
    })
    return out
  },
  async scanPage(brand, url) {
    const $ = cheerio.load(await politeGet(url))
    const items: CatItem[] = []
    $('.makers ul li a').each((_, a) => {
      const name = clean($(a).find('strong').text() || $(a).text())
      const href = $(a).attr('href')
      if (!name || !href) return
      const full = name.toLowerCase().startsWith(brand.name.toLowerCase()) ? name : `${brand.name} ${name}`
      items.push({ name: full, url: abs(href, 'https://www.gsmarena.com/'), brand: brand.name })
    })
    const next = $('.nav-pages strong').next('a').attr('href')
    return { items, next: next ? abs(next, 'https://www.gsmarena.com/') : null }
  },
  parse: (html) => normalizeGsmarenaSpecs(parseGsmarenaSpecs(cheerio.load(html))),
  raw: (html) => parseGsmarenaSpecs(cheerio.load(html)),
}

// ───────────────────────────── ProPakistani ─────────────────────────────
const PP_SKIP = /\/price\/(brand|categories|reviews|gadgets|compare|wishlist|page)(\/|$)/
const propakistani: Source = {
  id: 'propakistani', label: 'ProPakistani', short: 'P', priority: 3, host: 'propakistani.pk',
  async brands() {
    const $ = cheerio.load(await politeGet('https://propakistani.pk/price/'))
    const seen = new Map<string, Brand>()
    $('a[href*="/price/brand/"]').each((_, a) => {
      const href = abs($(a).attr('href') || '', 'https://propakistani.pk/')
      const slug = (href.match(/\/price\/brand\/([^\/]+)\/?$/) || [])[1]
      if (!slug || seen.has(slug)) return
      seen.set(slug, { name: titleCase(slug.replace(/_mobiles_prices$/, '')), url: href.replace(/\/?$/, '/') })
    })
    return Array.from(seen.values())
  },
  async scanPage(brand, url) {
    const $ = cheerio.load(await politeGet(url))
    const byUrl = new Map<string, string>()
    $('a[href]').each((_, a) => {
      const href = abs($(a).attr('href') || '', url)
      if (!/^https:\/\/propakistani\.pk\/price\/[a-z0-9][a-z0-9-]*\/$/i.test(href) || PP_SKIP.test(href)) return
      const t = clean($(a).text())
      if (t && !t.startsWith('<') && !/^(·|see all|reviews|products|compare)/i.test(t) && t.length < 80 && !byUrl.get(href)) byUrl.set(href, t)
      else if (!byUrl.has(href)) byUrl.set(href, '')
    })
    const items: CatItem[] = []
    byUrl.forEach((name, href) => {
      if (name) items.push({ name, url: href, brand: brand.name })
    })
    const n = pageNumber(url)
    const wanted = pageUrl(url, n + 1)
    const hasNext = $('a[href]').toArray().some((a) => abs($(a).attr('href') || '', url) === wanted)
    return { items, next: hasNext ? wanted : null }
  },
  parse(html) {
    return normalizeGsmarenaSpecs(ppFlat(html))
  },
  raw: (html) => ppFlat(html),
}
function ppFlat(html: string): Specs {
    const $ = cheerio.load(html)
    const flat: Specs = {}
    $('table.table').each((_, tb) => {
      const rows: [string, string][] = []
      $(tb).find('tr').each((__, tr) => {
        const c = $(tr).children('td,th')
        if (c.length >= 2) rows.push([clean($(c[0]).text()), clean($(c[1]).text())])
      })
      if (!rows.length) return
      const keys = rows.map((r) => r[0].toLowerCase())
      const first = keys[0]
      let section = ''
      if (first === 'technology') section = 'network'
      else if (first === 'announced') section = 'launch'
      else if (first === 'dimensions') section = 'body'
      else if (first === 'type' && keys.includes('size') && keys.includes('resolution')) section = 'display'
      else if (first === 'os' || first === 'chipset') section = 'platform'
      else if (first === 'card slot') section = 'memory'
      else if (first === 'primary') section = 'camera'
      else if (first === 'loudspeaker') section = 'sound'
      else if (first === 'wlan') section = 'comms'
      else if (first === 'sensors') section = 'features'
      else if (first === 'type' && /mah/i.test(rows[0][1])) section = 'battery'
      else if (first === 'colors') section = 'misc'
      if (!section) return
      for (const [k0, v] of rows) {
        const k = k0.toLowerCase()
        if (!v) continue
        let key = `${section}|${k}`
        if (section === 'camera') {
          if (k === 'primary') key = 'main camera|single'
          else if (k === 'secondary') key = 'selfie camera|single'
          else if (k === 'features') key = 'main camera|features'
          else if (k === 'video') key = 'main camera|video'
        } else if (section === 'body' && k === 'others') key = 'body|note'
        else if (section === 'memory' && k === 'others') continue
        else if (k === 'others') continue
        if (!flat[key]) flat[key] = v
      }
    })
    return flat
}

// ───────────────────────────── MyGSM ─────────────────────────────
const MY_SITEMAP = 'https://mygsm.com.pk/device-sitemap.xml'
const mygsm: Source = {
  id: 'mygsm', label: 'MyGSM', short: 'M', priority: 2, host: 'mygsm.com.pk',
  async brands() {
    // this site lists models page by page with a script; its sitemap gives every model in one request
    return [{ name: 'All devices (sitemap)', url: MY_SITEMAP }]
  },
  async scanPage(_brand, url) {
    const xml = await politeGet(url, 60000)
    const items: CatItem[] = []
    for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
      const u = m[1]
      const mm = u.match(/\/devices\/\d+\/([^\/?#]+)$/)
      if (mm) items.push({ name: titleCase(decodeURIComponent(mm[1])), url: u, brand: '' })
    }
    return { items, next: null }
  },
  parse(html) {
    return normalizeGsmarenaSpecs(myFlat(html))
  },
  raw: (html) => myFlat(html),
}
function myFlat(html: string): Specs {
    const $ = cheerio.load(html)
    const flat: Specs = {}
    let section = ''
    $('table.tbl-device-detail tr').each((_, tr) => {
      const head = $(tr).find('th[colspan]')
      if (head.length) { section = clean(head.text()).toLowerCase(); return }
      const k = clean($(tr).find('th').first().text()).toLowerCase().replace(/:$/, '')
      const v = clean($(tr).find('td').first().text()).replace(/^[-–•]\s+/, '')
      if (!section || !k || !v || /heading|numeric/.test(k)) return
      let key = `${section}|${k}`
      if (section === 'main camera') {
        if (k === 'type') key = 'main camera|single'
      } else if (section === 'selfie camera') {
        if (k === 'secondary' || k === 'type') key = 'selfie camera|single'
      }
      if (!flat[key]) flat[key] = v
    })
    return flat
}

// ───────────────────────────── PhoneWorld ─────────────────────────────
const PW_MAP: Record<string, string> = {
  colors: 'Colors', dimensions: 'Dimensions', os: 'OS', sim: 'SIM', weight: 'Weight', chipset: 'Chipset', gpu: 'GPU',
  'display size': 'Display Size', protection: 'Protection', 'refresh rate': 'Refresh Rate', resolution: 'Resolution',
  technology: 'Display Type', card: 'Card slot', ram: 'RAM', 'internal storage': 'Storage',
  'front camera (selfie)': 'Selfie Camera', 'rare camera (main)': 'Main Camera', 'rear camera (main)': 'Main Camera',
  'battery capacity': 'Battery', 'charging tech': 'Charging', 'extra features': 'Build', sensors: 'Sensors',
  bluetooth: 'Bluetooth', gps: 'GPS', nfc: 'NFC', usb: 'USB', wlan: 'WLAN',
}
const phoneworld: Source = {
  id: 'phoneworld', label: 'PhoneWorld', short: 'W', priority: 4, host: 'www.phoneworld.com.pk',
  async brands() {
    const $ = cheerio.load(await politeGet('https://www.phoneworld.com.pk/price/'))
    const seen = new Map<string, Brand>()
    $('a[href*="/price/brand/"]').each((_, a) => {
      const href = abs($(a).attr('href') || '', 'https://www.phoneworld.com.pk/').split('?')[0]
      const slug = (href.match(/\/price\/brand\/([^\/]+)\/?$/) || [])[1]
      if (!slug || seen.has(slug)) return
      seen.set(slug, { name: titleCase(slug), url: href.replace(/\/?$/, '/') })
    })
    return Array.from(seen.values())
  },
  async scanPage(brand, url) {
    const $ = cheerio.load(await politeGet(url))
    const byUrl = new Map<string, string>()
    $('a[href*="/price/product/"]').each((_, a) => {
      const href = abs($(a).attr('href') || '', url).split('?')[0]
      const t = clean($(a).text())
      if (!byUrl.get(href)) byUrl.set(href, t.startsWith('<') ? '' : t)
    })
    const items: CatItem[] = []
    byUrl.forEach((name, href) => { if (name && name.length < 80) items.push({ name, url: href, brand: brand.name }) })
    // this site pages as /page/N/ without showing the link: continue while a page is full
    const n = pageNumber(url)
    return { items, next: items.length >= 20 ? pageUrl(url, n + 1) : null }
  },
  parse(html) {
    const $ = cheerio.load(html)
    const raw: Specs = {}
    $('.woocommerce-product-attributes-item').each((_, tr) => {
      const k = clean($(tr).find('.woocommerce-product-attributes-item__label').text()).toLowerCase()
      const v = clean($(tr).find('.woocommerce-product-attributes-item__value').text())
      const key = PW_MAP[k]
      if (key && v && !raw[key]) raw[key] = v
    })
    if (raw.Chipset) raw.Processor = raw.Chipset
    if (raw.Storage && raw.RAM) raw.Internal = `${raw.Storage} ${raw.RAM.replace(/\s*RAM$/i, '')} RAM`
    if (raw.RAM && !/ram/i.test(raw.RAM)) raw.RAM = `${raw.RAM} RAM`
    return raw
  },
  raw(html) {
    const $ = cheerio.load(html)
    const out: Specs = {}
    $('.woocommerce-product-attributes-item').each((_, tr) => {
      const k = clean($(tr).find('.woocommerce-product-attributes-item__label').text())
      const v = clean($(tr).find('.woocommerce-product-attributes-item__value').text())
      if (k && v && !PW_MAP[k.toLowerCase()] && !out['pw|' + k.toLowerCase()]) out['pw|' + k.toLowerCase()] = v
    })
    return out
  },
}

// ───────────────────────────── WhatMobile ─────────────────────────────
const WM = 'https://www.whatmobile.com.pk'
const whatmobile: Source = {
  id: 'whatmobile', label: 'WhatMobile', short: 'H', priority: 5, host: 'www.whatmobile.com.pk',
  async brands() {
    const $ = cheerio.load(await politeGet(WM + '/'))
    const seen = new Set<string>()
    const out: Brand[] = []
    $('a[href]').each((_, a) => {
      const m = ($(a).attr('href') || '').match(/([A-Za-z0-9-]+)_Mobiles_Prices/)
      if (m && !seen.has(m[1])) { seen.add(m[1]); out.push({ name: m[1], url: `${WM}/${m[1]}_Mobiles_Prices` }) }
    })
    return out
  },
  async scanPage(brand, url) {
    const $ = cheerio.load(await politeGet(url))
    const items: CatItem[] = []
    const seen = new Set<string>()
    const re = new RegExp('^' + brand.name.replace(/[^A-Za-z0-9]/g, '') + '_[A-Za-z0-9.-]+$', 'i')
    $('a[href]').each((_, a) => {
      const h = ($(a).attr('href') || '').replace(/^https?:\/\/www\.whatmobile\.com\.pk/, '').replace(/^\//, '')
      // storage variants (…-512GB) share the specs of the base model
      if (!re.test(h) || /Prices/.test(h) || /-\d+(GB|TB)$/i.test(h) || seen.has(h)) return
      seen.add(h)
      items.push({ name: titleCase(h.replace('_', ' ')), url: `${WM}/${h}`, brand: brand.name })
    })
    return { items, next: null }
  },
  parse: (html) => parseAnyPage(html).specs,
  raw: (html) => parseAnyPage(html).raw,
}

// ───────────────────────────── Smartprix ─────────────────────────────
const SP_SITEMAP = 'https://www.smartprix.com/sitemaps/in/mobiles.xml'
const smartprix: Source = {
  id: 'smartprix', label: 'Smartprix', short: 'S', priority: 6, host: 'www.smartprix.com',
  async brands() {
    return [{ name: 'All phones (sitemap)', url: SP_SITEMAP }]
  },
  async scanPage(_brand, url) {
    const xml = await politeGet(url, 60000)
    const items: CatItem[] = []
    for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
      const mm = m[1].match(/\/mobiles\/([^\/?#]+)$/)
      if (!mm) continue
      const slug = mm[1].replace(/-p[a-z0-9]*\d[a-z0-9]*$/i, '')
      items.push({ name: titleCase(decodeURIComponent(slug)), url: m[1], brand: '' })
    }
    return { items, next: null }
  },
  parse: (html) => parseAnyPage(html).specs,
  raw: (html) => parseAnyPage(html).raw,
}

// ───────────────────────────── Zain Mobiles ─────────────────────────────
const ZAIN = 'https://zainmobiles.com/mobiles/'
const zainmobiles: Source = {
  id: 'zainmobiles', label: 'Zain Mobiles', short: 'Z', priority: 7, host: 'zainmobiles.com',
  async brands() {
    return [{ name: 'All mobiles (list pages)', url: ZAIN }]
  },
  async scanPage(_brand, url) {
    const $ = cheerio.load(await politeGet(url))
    const items: CatItem[] = []
    const seen = new Set<string>()
    $('a[href]').each((_, a) => {
      const h = abs($(a).attr('href') || '', url)
      const m = h.match(/^https:\/\/zainmobiles\.com\/mobiles\/([^\/?#]+)\/?$/)
      if (!m || m[1] === 'page' || seen.has(h)) return
      seen.add(h)
      items.push({ name: titleCase(m[1]), url: h, brand: '' })
    })
    const next = $('a[rel=next], a.next').first().attr('href')
    const cur = pageNumber(url)
    const guess = items.length >= 10 ? pageUrl(ZAIN, cur + 1) : null
    return { items, next: next ? abs(next, url) : guess }
  },
  parse: (html) => parseAnyPage(html).specs,
  raw: (html) => parseAnyPage(html).raw,
}

export const SOURCES: Source[] = [gsmarena, mygsm, propakistani, phoneworld, whatmobile, smartprix, zainmobiles]
export const sourceById = (id: string): Source | undefined => SOURCES.find((s) => s.id === id)
