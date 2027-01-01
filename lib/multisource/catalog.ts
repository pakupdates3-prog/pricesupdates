import { readJson, writeJson, readPage, writePage } from './cache'
import { manualPagesFor } from './manual'
import { SOURCES, sourceById, type SourceId, type CatItem, type Brand, type Specs } from './sources'
import { hostStatus, throttleInfo, SourceBlocked, politeGet } from './http'
import { mergeSources, type SourceSpecs, type Merged } from './merge'
import { normalizeTitleForComparison } from '@/lib/content/duplicate-detector'
import { countRealSpecs } from '@/lib/specs/gsmarena'
import { pickDevicePhoto } from '@/lib/media/device-photo'

export interface BrandState { name: string; url: string; nextUrl: string | null; done: boolean; count: number; scannedAt: string }
interface Catalog { brandList: Brand[] | null; brands: Record<string, BrandState>; items: Record<string, CatItem> }

const file = (id: SourceId) => `catalog-${id}.json`
const empty = (): Catalog => ({ brandList: null, brands: {}, items: {} })
export const loadCatalog = (id: SourceId): Catalog => readJson<Catalog>(file(id), empty())

export async function listBrands(id: SourceId, refresh = false): Promise<(Brand & { done: boolean; count: number })[]> {
  const src = sourceById(id)
  if (!src) throw new Error('Unknown source')
  const cat = loadCatalog(id)
  if (!cat.brandList || refresh) {
    cat.brandList = await src.brands()
    writeJson(file(id), cat)
  }
  return cat.brandList.map((b) => ({ ...b, done: !!cat.brands[b.url]?.done, count: cat.brands[b.url]?.count || 0 }))
}

/** Reads up to `maxPages` listing pages of one brand and remembers where it stopped, so it can continue later. */
export async function scanBrand(id: SourceId, brandUrl: string, maxPages = 4): Promise<{ added: number; total: number; done: boolean }> {
  const src = sourceById(id)
  if (!src) throw new Error('Unknown source')
  const cat = loadCatalog(id)
  const brand = (cat.brandList || []).find((b) => b.url === brandUrl)
  if (!brand) throw new Error('Brand not in the list')
  const st: BrandState = cat.brands[brandUrl] || { name: brand.name, url: brandUrl, nextUrl: brandUrl, done: false, count: 0, scannedAt: '' }
  let added = 0
  let pages = 0
  try {
    while (!st.done && pages < maxPages) {
      const url = st.nextUrl || brandUrl
      let res: { items: CatItem[]; next: string | null }
      try {
        res = await src.scanPage(brand, url)
      } catch (e: any) {
        if (e instanceof SourceBlocked) throw e
        if (/HTTP 404/.test(e?.message || '')) { st.done = true; st.nextUrl = null; break }
        throw e
      }
      let fresh = 0
      for (const it of res.items) {
        if (!cat.items[it.url]) { cat.items[it.url] = it; fresh++ }
      }
      added += fresh
      st.count += fresh
      pages++
      if (!res.next || fresh === 0) { st.done = true; st.nextUrl = null } else st.nextUrl = res.next
    }
  } finally {
    st.scannedAt = new Date().toISOString()
    cat.brands[brandUrl] = st
    writeJson(file(id), cat)
  }
  return { added, total: st.count, done: st.done }
}

export function sourceStatus() {
  const order = readJson<string[]>('source-order.json', [])
  const rank = (id: string) => { const i = order.indexOf(id); return i < 0 ? 1000 + SOURCES.findIndex((x) => x.id === id) : i }
  return [...SOURCES].sort((a, b) => rank(a.id) - rank(b.id)).map((s) => {
    const cat = loadCatalog(s.id)
    const hs = hostStatus(s.host)
    const th = throttleInfo(s.host)
    return {
      id: s.id, label: s.label, short: s.short, custom: s.id.startsWith('c_'), host: s.host, throttle: th,
      models: Object.keys(cat.items).length,
      brands: cat.brandList ? cat.brandList.length : 0,
      brandsDone: Object.values(cat.brands).filter((b) => b.done).length,
      blocked: hs.blocked, blockedMinutes: hs.minutesLeft, blockedReason: hs.reason,
    }
  })
}

// ───────────── one phone = the same model found in several catalogs ─────────────
export interface Group { key: string; name: string; urls: Partial<Record<SourceId, string>> }

export const modelKey = (name: string) => normalizeTitleForComparison(name).replace(/[^a-z0-9]/g, '')

/**
 * The model's identity is its permalink (the same idea as your own post addresses, e.g. "vivo-v7"):
 * every website's address is reduced to its model part, so "samsung_galaxy_s24-12773.php",
 * "/price/samsung-galaxy-s24/" and "/devices/55/samsung-galaxy-s24" all give the same key.
 */
export function urlModelKey(url: string): string {
  let p = ''
  try { p = decodeURIComponent(new URL(url).pathname) } catch { return '' }
  let m: RegExpMatchArray | null
  let slug = ''
  if ((m = p.match(/\/([^\/]+?)-\d+\.php$/))) slug = m[1] // gsmarena
  else if ((m = p.match(/\/devices\/\d+\/([^\/]+)\/?$/))) slug = m[1] // mygsm
  else if ((m = p.match(/\/mobiles\/([^\/]+?)-p[a-z0-9]*\d[a-z0-9]*$/i))  && new URL(url).hostname.includes('smartprix')) slug = m[1] // smartprix
  else if ((m = p.match(/^\/mobiles\/([^\/]+)\/?$/)) && new URL(url).hostname.includes('zainmobiles')) slug = m[1] // zainmobiles
  else if ((m = p.match(/^\/[A-Za-z0-9]+_([A-Za-z0-9.-]+)$/)) && !/Prices|Mobile-Phones/.test(p)) slug = p.slice(1).replace('_', '-') // whatmobile
  else if ((m = p.match(/\/price\/product\/([^\/]+)\/?$/))) slug = m[1] // phoneworld
  else if ((m = p.match(/\/price\/([^\/]+)\/?$/))) slug = m[1] // propakistani
  return slug.toLowerCase().replace(/[^a-z0-9]/g, '')
}

/** the same reduction for one of your own post addresses */
export const slugKey = (slug: string) => slug.toLowerCase().replace(/-(price-in-pakistan|price|specs?|specifications)(-.*)?$/, '').replace(/[^a-z0-9]/g, '')

const NAME_ORDER: SourceId[] = ['gsmarena', 'propakistani', 'phoneworld', 'whatmobile', 'mygsm', 'smartprix', 'zainmobiles']

export function buildGroups(enabled: SourceId[]): Group[] {
  // A model is recognised by its permalink OR by its name: two entries join one phone when either matches,
  // unless that phone already has an entry from the same website (then it is a different variant).
  type G = { key: string; names: Partial<Record<SourceId, string>>; urls: Partial<Record<SourceId, string>> }
  const all: G[] = []
  const byUrlKey = new Map<string, G>()
  const byNameKey = new Map<string, G>()
  for (const s of SOURCES) {
    if (!enabled.includes(s.id)) continue
    const cat = loadCatalog(s.id)
    for (const it of Object.values(cat.items)) {
      // a brand's price list page ("Samsung Mobile Phone Prices") is not a phone
      if (/\b(mobiles?|phones?)\b.*\bprices?\b/i.test(it.name)) continue
      const uk = urlModelKey(it.url)
      const nk = modelKey(it.name)
      if ((uk || nk).length < 3) continue
      let g = (uk && byUrlKey.get(uk)) || (nk && byNameKey.get(nk)) || undefined
      if (g && g.urls[s.id]) g = undefined
      if (!g) {
        g = { key: uk || nk, names: {}, urls: {} }
        all.push(g)
      }
      g.urls[s.id] = it.url
      g.names[s.id] = it.name
      if (uk && !byUrlKey.has(uk)) byUrlKey.set(uk, g)
      if (nk.length >= 3 && !byNameKey.has(nk)) byNameKey.set(nk, g)
    }
  }
  const out: Group[] = []
  const seenKeys = new Set<string>()
  for (const g of all) {
    const nameSrc = NAME_ORDER.find((id) => g.names[id]) || (Object.keys(g.names)[0] as SourceId | undefined)
    let key = g.key
    while (seenKeys.has(key)) key += '_'
    seenKeys.add(key)
    out.push({ key, name: nameSrc ? g.names[nameSrc]! : g.key, urls: g.urls })
  }
  return out.sort((a, b) => a.name.localeCompare(b.name))
}

export interface Gathered {
  merged: Merged
  used: { source: string; label: string; fields: number; cached: boolean }[]
  errors: { source: SourceId; error: string; blocked?: boolean }[]
  /** every other labelled row the sources had (not part of the merged fields), for the "More specifications" table */
  extra: { label: string; value: string }[]
  manual: string[]
  /** real product photo from one of the source pages */
  image: string
}

/** Reads the phone page of every source that has this model (from disk if it was read before) and merges them. */
export async function gatherPhone(group: Group, enabled: SourceId[]): Promise<Gathered> {
  const list: SourceSpecs[] = []
  const used: Gathered['used'] = []
  const errors: Gathered['errors'] = []
  const extra: Gathered['extra'] = []
  const photos: Record<string, string> = {}
  const seen = new Set<string>()
  const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '')
  for (const s of SOURCES) {
    const url = group.urls[s.id]
    if (!url || !enabled.includes(s.id)) continue
    try {
      let specs = readPage(url)
      let cached = true
      let lastHtml = ''
      if (specs && !readPage(url + '#raw')) { lastHtml = await politeGet(url); const r = s.raw(lastHtml); if (Object.keys(r).length) writePage(url + '#raw', r); cached = false }
      if (!specs) {
        cached = false
        lastHtml = await politeGet(url)
        specs = s.parse(lastHtml)
        if (countRealSpecs(specs) >= 2 || Object.keys(specs).length >= 6) writePage(url, specs)
      }
      if (lastHtml) { const src = pickDevicePhoto(lastHtml, url); if (src) writePage(url + '#img', { src }) }
      const photo = readPage(url + '#img')?.src
      if (photo) photos[s.id] = photo
      const n = Object.keys(specs).length
      if (n === 0) { errors.push({ source: s.id, error: 'no specifications found on the page' }); continue }
      list.push({ source: s.id, label: s.label, priority: s.priority, specs })
      // all rows of the page, kept next to the parsed copy
      let raw = readPage(url + '#raw')
      if (!raw && !cached) {
        raw = s.raw(lastHtml)
        if (Object.keys(raw).length) writePage(url + '#raw', raw)
      }
      for (const [k, v] of Object.entries(raw || {})) {
        const label = k.split('|').map((p) => p.trim().replace(/^./, (c) => c.toUpperCase())).join(': ').replace(/^Pw: /, '').replace(/\s+/g, ' ')
        if (!label || !v || /price|^status$|^announced$/i.test(label)) continue
        const key = norm(label) + '|' + norm(v)
        if (seen.has(key) || seen.has('v|' + norm(v))) continue
        seen.add(key); if (norm(v).length >= 4) seen.add('v|' + norm(v))
        extra.push({ label, value: v })
      }
      used.push({ source: s.id, label: s.label, fields: n, cached })
    } catch (e: any) {
      errors.push({ source: s.id, error: e?.message || 'failed', blocked: e instanceof SourceBlocked })
    }
  }
  // pages you pasted yourself (sites that refuse automatic requests)
  for (const mp of manualPagesFor(group.key)) {
    list.push({ source: 'manual:' + mp.label, label: mp.label + ' (added by you)', priority: 5, specs: mp.specs })
    used.push({ source: 'manual:' + mp.label, label: mp.label + ' (added by you)', fields: Object.keys(mp.specs).length, cached: true })
    for (const [k, v] of Object.entries(mp.raw)) {
      const label = k.split('|').map((p) => p.trim().replace(/^./, (c) => c.toUpperCase())).join(': ')
      if (/price/i.test(label)) continue
      const key = norm(label) + '|' + norm(v)
      if (seen.has(key) || seen.has('v|' + norm(v))) continue
      seen.add(key); if (norm(v).length >= 4) seen.add('v|' + norm(v))
      extra.push({ label, value: v })
    }
  }
  const image = ['propakistani', 'mygsm', 'phoneworld', 'whatmobile', 'gsmarena'].map((id) => photos[id]).find(Boolean) || Object.values(photos)[0] || ''
  return { merged: mergeSources(list), used, errors, extra, image, manual: manualPagesFor(group.key).map((m) => m.label) }
}

export type { Specs }
