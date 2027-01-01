import { online, waitForInternet } from '@/lib/net-wait'
import path from 'path'
import axios from 'axios'
import sharp from 'sharp'
import prisma from '@/lib/db'
import { persistUpload } from '@/lib/media/storage'
import { readJson, writeJson } from '@/lib/multisource/cache'
import { autoCompareForPost } from '@/lib/compare/generate'
import { categoryBySlug, ACCESSORY } from './categories'
import { SHOPS, readShopPage, type Product } from './shops'

/**
 * Import by category: (1) read the shops' product lists, (2) put the same model from several shops together,
 * so a spec that one shop leaves out is filled from another, (3) save each product as a draft.
 */
/** these shops put their name or an advert on the picture, so their photo is only used when no other shop has one */
const MARKED = ['lahorecentre.com', 'japanelectronics.com.pk', 'inverterzone.pk', 'surmawala.pk', 'telebrand.pk']
const PRODUCTS = 'catalog-products.json'
const JOB = 'catalog-job.json'
const READ_TTL = 24 * 3600e3

export interface CatalogJob {
  running: boolean
  category: string
  maxTotal: number
  userId: string
  stat: { saved: number; same: number; skipped: number; failed: number }
  status: string
  log: string[]
}

const g = globalThis as unknown as { __catalogJob?: { active: boolean; stop: boolean } }
const blank = (): CatalogJob => ({ running: false, category: '', maxTotal: 0, userId: '', stat: { saved: 0, same: 0, skipped: 0, failed: 0 }, status: '', log: [] })
const loadJob = () => readJson<CatalogJob>(JOB, blank())
const saveJob = (j: CatalogJob) => writeJson(JOB, j)
const loadProducts = () => readJson<{ at: Record<string, number>; items: Product[] }>(PRODUCTS, { at: {}, items: [] })

export const publicCatalogJob = () => {
  const { userId: _u, ...rest } = loadJob()
  return { ...rest, alive: !!g.__catalogJob?.active }
}

const UNITS = /^(\d+(\.\d+)?(ton|inch|w|kw|va|kva|gb|tb|mhz|hz|ah|v|l|ltr|kg|cc|btu|k|p)?|[24]k|ddr\d|pcie\d?|gen\d|rtx|gtx|t[35])$/i
const slugify = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90)

/** the same model sold by different shops gets the same key: brand plus its model code */
export function modelKey(p: { name: string; brand: string }): string {
  const tokens = p.name.toLowerCase().replace(/[()[\],|]/g, ' ').split(/\s+/)
  const codes = tokens.map((t) => t.replace(/[^a-z0-9]/g, '')).filter((t) => t.length >= 3 && /\d/.test(t) && /[a-z]/.test(t) && !UNITS.test(t))
  const brand = p.brand.toLowerCase().replace(/[^a-z0-9]/g, '')
  return codes.length ? `${brand}:${[...new Set(codes)].sort().join('-')}` : slugify(p.name)
}

export function group(items: Product[]): Product[][] {
  const map = new Map<string, Product[]>()
  for (const p of items) {
    const k = `${p.category}|${modelKey(p)}`
    if (!map.has(k)) map.set(k, [])
    map.get(k)!.push(p)
  }
  return [...map.values()]
}

/** one product out of several shop pages: the fullest page leads, the others fill what it lacks */
export function merge(list: Product[]) {
  const ordered = [...list].sort((a, b) => b.specs.length - a.specs.length)
  const specs = new Map<string, [string, string]>()
  for (const p of ordered) for (const [l, v] of p.specs) {
    const k = l.toLowerCase().replace(/[^a-z0-9]/g, '')
    // table header rows and what is already shown above the table
    if (/^(feature|features|specification|specifications|featurespecification|brand|price|priceinpakistan)$/.test(k) || /^(details?|specifications?)$/i.test(v)) continue
    if (!specs.has(k)) specs.set(k, [l, v])
  }
  const prices = list.map((p) => p.price).filter((n) => n > 100)
  const names = list.map((p) => p.name).sort((a, b) => a.length - b.length)
  return {
    name: names[0],
    brand: ordered[0].brand,
    category: ordered[0].category,
    specs: [...specs.values()],
    low: prices.length ? Math.min(...prices) : 0,
    high: prices.length ? Math.max(...prices) : 0,
    images: [...ordered].sort((a, b) => Number(MARKED.includes(a.host)) - Number(MARKED.includes(b.host))).map((p) => p.image).filter(Boolean),
    shops: new Set(list.map((p) => p.host)).size,
  }
}

export function catalogOverview() {
  const { items, at } = loadProducts()
  const by = new Map<string, Product[]>()
  for (const p of items) (by.get(p.category) || by.set(p.category, []).get(p.category)!).push(p)
  return {
    shops: SHOPS.length,
    read: Object.keys(at).length,
    categories: [...by.entries()].map(([slug, list]) => ({ slug, products: group(list).length, websites: new Set(list.map((p) => p.host)).size,
      sites: [...list.reduce((m, p) => m.set(p.host, (m.get(p.host) || 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).map(([host, n]) => ({ host, n })),
    })),
  }
}

/** reads the shops that were not read in the last day */
async function readShops(add: (m: string) => void, stopped: () => boolean) {
  const todo = SHOPS.filter((s) => Date.now() - (loadProducts().at[s.host] || 0) > READ_TTL)
  // different websites may be read side by side; each one is still asked politely
  const queue = [...todo]
  await Promise.all(Array.from({ length: 5 }, async () => {
    for (let s = queue.shift(); s && !stopped(); s = queue.shift()) {
      const found: Product[] = []
      try {
        for (let page = 1; page <= 100 && !stopped(); page++) {
          const r = await readShopPage(s, page)
          found.push(...r.products)
          if (!r.more) break
        }
      } catch (e: any) {
        add(`${s.host}: ${String(e?.message || e).slice(0, 90)}`)
        if (!found.length) continue
      }
      if (stopped()) return
      const all = loadProducts()
      all.items = all.items.filter((p) => p.host !== s!.host).concat(found)
      all.at[s.host] = Date.now()
      writeJson(PRODUCTS, all)
      add(`${s.host}: ${found.length} products`)
    }
  }))
}

async function savePhoto(urls: string[], slug: string, title: string, userId: string): Promise<string | null> {
  for (const url of urls.slice(0, 3)) {
    try {
      const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 30000, maxContentLength: 20e6, headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' } })
      const photo = await sharp(Buffer.from(res.data)).resize({ width: 1100, height: 640, fit: 'inside', withoutEnlargement: true }).toBuffer()
      const out = await sharp({ create: { width: 1200, height: 675, channels: 3, background: '#ffffff' } }).composite([{ input: photo, gravity: 'centre' }]).webp({ quality: 88 }).toBuffer()
      const filename = `${slug}-photo.webp`
      await persistUpload(path.join(process.cwd(), 'public', 'uploads', 'products', filename), out)
      const asset = await prisma.mediaAsset.create({
        data: { filename, originalName: `${title} photo`, mimeType: 'image/webp', size: out.length, width: 1200, height: 675, url: `/uploads/products/${filename}`, altText: title, uploadedById: userId },
      })
      return asset.id
    } catch {
      // try the next shop's picture; no drawing is ever used instead
    }
  }
  // never save a product without its photo just because the internet dropped
  if (urls.length && !(await online())) throw new Error('Internet is off')
  return null
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const rs = (n: number) => `PKR ${n.toLocaleString('en-US')}`

export function article(title: string, m: ReturnType<typeof merge>): { html: string; excerpt: string } {
  const price = m.low ? (m.high > m.low ? `${rs(m.low)} to ${rs(m.high)}` : rs(m.low)) : ''
  const rows = m.specs.map(([l, v]) => `<tr><th>${esc(l)}</th><td>${esc(v)}</td></tr>`).join('')
  const html = `<section id="price"><h2>${esc(title)} Price in Pakistan</h2><p>${price ? `The listed price of the ${esc(title)} in Pakistan is <strong>${price}</strong>. Prices change, so confirm with the seller before buying.` : `No current price is listed for the ${esc(title)} in Pakistan.`}</p></section>
<section id="specifications"><h2>${esc(title)} Specifications</h2><div class="spec-group"><h3>Specifications</h3><table><tbody>${price ? `<tr><th>Price in Pakistan</th><td>${price}</td></tr>` : ''}<tr><th>Brand</th><td>${esc(m.brand)}</td></tr>${rows}</tbody></table></div></section>`
  return { html, excerpt: `${title}${price ? ` price in Pakistan ${price}` : ''}, with full specifications.`.slice(0, 300) }
}

/** the category and brand folder a product is filed in: Appliances > Refrigerators > Dawlance */
async function categoryIds(slug: string, brand: string): Promise<string[]> {
  const info = categoryBySlug(slug)!
  const parent = await prisma.category.upsert({ where: { slug: info.group.toLowerCase() }, update: {}, create: { slug: info.group.toLowerCase(), name: info.group } })
  const sub = await prisma.category.upsert({ where: { slug }, update: {}, create: { slug, name: info.label, parentId: parent.id } })
  const bs = `${slug}-${slugify(brand)}`
  const b = await prisma.category.upsert({ where: { slug: bs }, update: {}, create: { slug: bs, name: brand, parentId: sub.id } })
  return [sub.id, b.id]
}

async function save(m: ReturnType<typeof merge>, userId: string): Promise<'saved' | 'same' | 'skipped'> {
  const title = m.name.replace(/\s*[|–-]\s*(price in pakistan|official warranty).*$/i, '').trim()
  const slug = slugify(title)
  if (!slug || m.specs.length < 4) return 'skipped'
  if (await prisma.post.findFirst({ where: { OR: [{ slug }, { title }] }, select: { id: true } })) return 'same'
  const featuredImageId = await savePhoto(m.images, slug, title, userId)
  const { html, excerpt } = article(title, m)
  const cats = await categoryIds(m.category, m.brand)
  const post = await prisma.post.create({
    data: { title, slug, content: html, excerpt, status: 'DRAFT', authorId: userId, featuredImageId, categories: { create: cats.map((categoryId) => ({ categoryId })) } },
    select: { id: true },
  })
  const seo = await prisma.seoMetadata.create({
    data: { entityType: 'POST', entityId: post.id, seoTitle: `${title} Price in Pakistan & Specifications`, metaDescription: excerpt, focusKeyword: `${title} price in pakistan`.toLowerCase(), robotsIndex: true, robotsFollow: true },
  })
  await prisma.post.update({ where: { id: post.id }, data: { seoId: seo.id } })
  await autoCompareForPost(post.id, userId)
  return 'saved'
}

/** lists read earlier are checked again against today's rules */
const stillFits = (p: Product) => !ACCESSORY.test(p.name) && !categoryBySlug(p.category)?.not?.test(p.name) && !!categoryBySlug(p.category)

async function runLoop() {
  if (g.__catalogJob?.active) return
  g.__catalogJob = { active: true, stop: false }
  const st = loadJob()
  const ctl = g.__catalogJob as { active: boolean; stop: boolean }
  const write = () => { const now = loadJob(); saveJob({ ...st, running: now.running && st.running }) }
  const add = (m: string) => { st.log = [m, ...st.log].slice(0, 250); write() }
  const stopped = () => ctl.stop
  try {
    // the import keeps going: after a round it waits, reads the shops again and takes the new products
    for (;;) {
      st.stat.same = 0
      st.stat.skipped = 0
      st.stat.failed = 0
      st.status = 'Reading the websites...'
      write()
      await readShops(add, stopped)
      const todo = group(loadProducts().items.filter((p) => (!st.category || p.category === st.category) && stillFits(p)))
        .map(merge)
        .filter((m) => m.specs.length >= 4)
        // most complete first: listed by more shops, more specs, has a price
        .sort((a, b) => b.shops - a.shops || Number(!!b.low) - Number(!!a.low) || b.specs.length - a.specs.length)
      let tried = 0
      for (const m of todo) {
        await waitForInternet(stopped, add)
        if (stopped() || st.stat.saved >= st.maxTotal) break
        st.status = `Importing ${m.name} (${st.stat.saved + 1}/${Math.min(st.maxTotal, todo.length)})`
        write()
        try {
          const r = await save(m, st.userId)
          st.stat[r]++
          if (r === 'saved') add(`✓ ${m.name}: saved as Draft`)
        } catch (e: any) {
          const msg = String(e?.message || e)
          // it is taken again in a later round
          if (!(await online())) continue
          if (/reach database|max_connections|connection/i.test(msg)) {
            add('Database is not available, trying again in 1 min.')
            for (let i = 0; i < (/max_connections/.test(msg) ? 600 : 60) && !stopped(); i++) await new Promise((r) => setTimeout(r, 1000))
          } else {
            st.stat.failed++
            add(`✗ ${m.name}: ${msg.slice(0, 120)}`)
          }
        }
        if (++tried % 20 === 0) write()
      }
      if (stopped() || st.stat.saved >= st.maxTotal) break
      add(`Round finished: ${st.stat.saved} saved so far.`)
      st.status = 'All caught up. Looking for new products again in 6 hours.'
      write()
      for (let i = 0; i < 6 * 3600 && !stopped(); i++) await new Promise((r) => setTimeout(r, 1000))
      if (stopped()) break
    }
    add(`Finished: ${st.stat.saved} saved, ${st.stat.same} already on the site.`)
  } catch (e: any) {
    add(`Stopped: ${String(e?.message || e).slice(0, 200)}`)
  } finally {
    st.running = false
    st.status = ''
    saveJob(st)
    ctl.active = false
  }
}

export function startCatalogJob(category: string, maxTotal: number, userId: string): { ok: boolean; error?: string } {
  if (g.__catalogJob?.active) return { ok: false, error: 'An import is already running. Stop it first.' }
  saveJob({ ...blank(), running: true, category, maxTotal, userId })
  void runLoop()
  return { ok: true }
}

export function stopCatalogJob() {
  const s = loadJob()
  s.running = false
  saveJob(s)
  if (g.__catalogJob) g.__catalogJob.stop = true
}

export async function resumeCatalogJobIfNeeded() {
  const s = loadJob()
  if (!s.running || g.__catalogJob?.active) return
  void runLoop()
}
