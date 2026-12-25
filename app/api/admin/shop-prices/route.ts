import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin, requireStaff } from '@/lib/require-admin'
import { COUNTRIES, CATEGORIES, allowedCountries, loadList, syncSources, removeSource, addManualSource } from '@/lib/price-sources/store'
import { politeGet, SourceBlocked } from '@/lib/multisource/http'
import { extractShopProducts, type ShopItem } from '@/lib/shop-prices/parse'
import { shopKey, postKeys, sameModel } from '@/lib/shop-prices/match'
import { getShopPrices, getShopPricesMany, upsertShopPrice } from '@/lib/shop-prices/store'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

const catOf = (v: unknown) => (CATEGORIES.some((c) => c.id === String(v)) ? String(v) : 'mobile-phones')
const firstWord = (t: string) => t.trim().toLowerCase().split(/[\s-]+/)[0] || ''

/** posts of a category (its own and its brand sub-categories, e.g. mobile-phones-samsung) */
const postsWhere = (id: string) => ({ categories: { some: { category: { OR: [{ slug: id }, { slug: { startsWith: id + '-' } }] } } } })

// real mobile brands only; a model name such as "Y600" or "S60" is never a brand
const MOBILE_BRANDS = ['apple', 'samsung', 'xiaomi', 'redmi', 'poco', 'oppo', 'vivo', 'realme', 'infinix', 'tecno', 'itel', 'huawei', 'honor', 'oneplus', 'google', 'motorola', 'nokia', 'sony', 'nothing', 'lenovo', 'zte', 'qmobile', 'sparx', 'dcode', 'htc', 'lg', 'meizu', 'microsoft', 'alcatel', 'blackberry', 'haier', 'gfive', 'gright', 'calme', 'voice', 'telenor', 'mobilink', 'asus', 'tcl', 'hmd', 'nubia', 'sharp', 'panasonic']
const ALIAS: Record<string, string> = { iqoo: 'vivo', iphone: 'apple', galaxy: 'samsung', pixel: 'google', redmi: 'xiaomi', poco: 'xiaomi' }
const brandIn = (text: string, known: string[]): string => {
  const w = text.toLowerCase().replace(/<[^>]+>/g, ' ').split(/[^a-z0-9]+/).filter(Boolean)
  for (const x of w.slice(0, 3)) { if (known.includes(x)) return x; if (ALIAS[x]) return ALIAS[x] }
  return ''
}

/** brand of each post: the first word of the title if it is a brand, else a brand named in the title/slug, else in the start of the article */
async function brandMap(id: string): Promise<Map<string, string>> {
  const known = id === 'mobile-phones' ? MOBILE_BRANDS : CATEGORIES.find((c) => c.id === id)?.brands || []
  const posts = await prisma.post.findMany({ where: postsWhere(id), select: { id: true, title: true, slug: true } })
  const out = new Map<string, string>()
  const unknown: string[] = []
  for (const p of posts) {
    const w = known.length ? brandIn(p.title, known) || brandIn(p.slug.replace(/-/g, ' '), known) : firstWord(p.title)
    if (w) out.set(p.id, w); else unknown.push(p.id)
  }
  if (known.length && unknown.length) {
    const rows = await prisma.post.findMany({ where: { id: { in: unknown } }, select: { id: true, content: true } })
    const titles = new Map(posts.map((p) => [p.id, p.title]))
    for (const r of rows) {
      // titles that are only a model name (Y600, S60, X Fold6 ...) follow vivo's own naming
      const vivoLike = id === 'mobile-phones' && /^(y|x|s|t|v)\s?\d|^x\s?(fold|flip)/i.test(titles.get(r.id) || '')
      out.set(r.id, brandIn((r.content || '').slice(0, 1500), known) || (vivoLike ? 'vivo' : 'other'))
    }
  }
  return out
}

async function brandsOf(id: string) {
  const map = await brandMap(id)
  const count = new Map<string, number>()
  for (const w of map.values()) count.set(w, (count.get(w) || 0) + 1)
  // popular brands are always listed (even with 0 posts) so you can see that nothing exists for them yet
  const known = id === 'mobile-phones' ? ['apple', 'samsung', 'xiaomi', 'oppo', 'vivo', 'realme', 'infinix', 'tecno', 'itel', 'huawei', 'honor', 'oneplus', 'google', 'motorola', 'nokia'] : CATEGORIES.find((c) => c.id === id)?.brands || []
  for (const k of known) if (!count.has(k)) count.set(k, 0)
  return [...count.entries()].filter(([n]) => n !== 'other').sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 60).map(([name, posts]) => ({ name, posts }))
}

/** currency of a country: your Country table first, then the built-in list */
async function currencyOf(code: string): Promise<string> {
  const row = await prisma.country.findFirst({ where: { code: code.toUpperCase() }, include: { currency: true } }).catch(() => null)
  return (row?.currency?.code || COUNTRIES.find((c) => c.code === code.toLowerCase())?.currency || 'USD').toUpperCase()
}

export async function GET(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  const sp = new URL(req.url).searchParams
  const CATEGORY = catOf(sp.get('category'))
  const code = (sp.get('country') || '').toLowerCase()
  if (sp.get('meta')) {
    return NextResponse.json({ ok: true, categories: CATEGORIES.map((c) => ({ id: c.id, label: c.label, scope: c.scope, countries: allowedCountries(c) })), brands: await brandsOf(CATEGORY) })
  }
  if (!code) return NextResponse.json({ error: 'country is required' }, { status: 400 })
  try {
    const list = await loadList(CATEGORY, code)
    return NextResponse.json({ ok: true, currency: await currencyOf(code), list })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'failed' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  let body: any
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }) }
  const CATEGORY = catOf(body.category)
  const code = String(body.country || '').toLowerCase()
  if (!code) return NextResponse.json({ ok: false, error: 'country is required' }, { status: 400 })
  const allowed = allowedCountries(CATEGORIES.find((c) => c.id === CATEGORY)!)
  if (allowed && !allowed.includes(code)) return NextResponse.json({ ok: false, error: 'This category is not updated for that country.' }, { status: 400 })
  try {
    if (body.action === 'sync') return NextResponse.json({ ok: true, list: await syncSources(CATEGORY, code, 30) })
    if (body.action === 'addsource') return NextResponse.json({ ok: true, list: await addManualSource(CATEGORY, code, String(body.url || '')) })
    if (body.action === 'removesource') return NextResponse.json({ ok: true, list: await removeSource(CATEGORY, code, String(body.host || '')) })

    // ── save the rows ticked in the preview table (the shop is not read again) ──
    if (body.action === 'apply') {
      const list = await loadList(CATEGORY, code)
      const hosts = new Set((list?.items || []).map((i) => i.host))
      const rows: any[] = Array.isArray(body.items) ? body.items.slice(0, 100) : []
      const currency = await currencyOf(code)
      const found = await prisma.post.findMany({ where: { AND: [postsWhere(CATEGORY), { slug: { in: rows.map((r) => String(r.slug)) } }] }, select: { id: true, slug: true } })
      const idOf = new Map(found.map((p) => [p.slug, p.id]))
      const at = new Date().toISOString()
      const results: { slug: string; host: string; status: string }[] = []
      for (const r of rows) {
        const slug = String(r.slug)
        const host = String(r.host)
        const postId = idOf.get(slug)
        const amount = Number(r.price)
        if (!postId || !hosts.has(host) || !Number.isFinite(amount) || amount <= 0) { results.push({ slug, host, status: 'skipped (not found)' }); continue }
        // read again for every row: two shops can have the same phone
        const res = await upsertShopPrice(postId, code, currency, { host, name: String(r.shopName || ''), amount, url: String(r.url || ''), at }, await getShopPrices(postId))
        results.push({ slug, host, status: res.status === 'suspicious' ? 'skipped (suspicious jump)' : 'saved' })
      }
      return NextResponse.json({ ok: true, results })
    }

    // ── read ONE shop: its product list pages, match the models with your posts, save the current prices ──
    if (body.action === 'fetch') {
      const list = await loadList(CATEGORY, code)
      const src = list?.items.find((i) => i.host === String(body.host || ''))
      if (!src) return NextResponse.json({ ok: false, error: 'This shop is not in the list.' }, { status: 404 })
      const currency = await currencyOf(code)
      const pages = Math.max(1, Math.min(40, Number(body.pages) || 3))
      const dryRun = body.dryRun !== false

      // 1. the shop's products and current prices
      const items: ShopItem[] = []
      let url: string | null = src.url
      const seenUrls = new Set<string>()
      let via = 'none'
      let read = 0
      let stopped = ''
      while (url && read < pages && !seenUrls.has(url)) {
        seenUrls.add(url)
        try {
          const html = await politeGet(url, 30000)
          const r = extractShopProducts(html, url, currency)
          if (r.items.length === 0 && read > 0) break
          if (r.via !== 'none') via = r.via
          items.push(...r.items)
          read++
          url = r.next
        } catch (e: any) {
          stopped = e?.message || 'could not read the page'
          if (!(e instanceof SourceBlocked) && read === 0) stopped = 'Could not read the shop: ' + stopped
          break
        }
      }
      if (items.length === 0) return NextResponse.json({ ok: true, host: src.host, currency, pages: read, products: 0, via, matched: [], unmatched: 0, message: stopped || `No products with prices in ${currency} were found on this shop's page.` })

      // 2. your posts (mobile phones) and their model keys
      const wantBrands: string[] = Array.isArray(body.brands) ? body.brands.map((b: unknown) => String(b).toLowerCase()) : []
      const allPosts = await prisma.post.findMany({ where: postsWhere(CATEGORY), select: { id: true, title: true, slug: true } })
      const bm = wantBrands.length ? await brandMap(CATEGORY) : null
      const posts = bm ? allPosts.filter((p) => wantBrands.includes(bm.get(p.id) || '')) : allPosts
      const keyed = posts.map((p) => ({ p, keys: postKeys(p.title, p.slug) }))

      // 3. for every post the lowest price among the shop's matching products (variants share one model)
      const best = new Map<string, { post: (typeof posts)[number]; item: ShopItem }>()
      const unmatched: string[] = []
      for (const it of items) {
        const sk = shopKey(it.name)
        const hit = keyed.find((k) => sameModel(sk, k.keys))
        if (!hit) { unmatched.push(it.name); continue }
        const cur = best.get(hit.p.id)
        if (!cur || it.amount < cur.item.amount) best.set(hit.p.id, { post: hit.p, item: it })
      }

      // 4. save (unless this is only a preview)
      const existing = await getShopPricesMany([...best.keys()])
      const at = new Date().toISOString()
      const matched: { title: string; slug: string; price: number; previous?: number; status: string; shopName: string; url: string }[] = []
      for (const [postId, { post, item }] of best) {
        const prev = existing.get(postId)?.countries?.[code.toUpperCase()]?.amount
        let status = prev === undefined ? 'new' : prev === item.amount ? 'unchanged' : 'changed'
        if (!dryRun) {
          const r = await upsertShopPrice(postId, code, currency, { host: src.host, name: item.name, amount: item.amount, url: item.url, at }, existing.get(postId))
          status = r.status === 'suspicious' ? 'skipped (suspicious jump)' : status
        }
        matched.push({ title: post.title, slug: post.slug, price: item.amount, previous: prev, status, shopName: item.name, url: item.url })
      }
      return NextResponse.json({
        ok: true, host: src.host, currency, pages: read, products: items.length, via, dryRun,
        matched, unmatched: unmatched.length, unmatchedSample: unmatched.slice(0, 8), message: stopped || '',
      })
    }

    return NextResponse.json({ ok: false, error: 'Unknown action' }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'failed' }, { status: 422 })
  }
}
