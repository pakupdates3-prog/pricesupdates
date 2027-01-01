import prisma from '@/lib/db'
import { brandOf, Kind, KINDS, PARENT_CATEGORY, pairSlug } from './kinds'
import { buildComparison, Device } from './build'
import { parseSpecGroups } from './specs'
import { hasLegacyFabrication } from '@/lib/specs/merge'
import { laptopComparisonTitle } from './short-title'

/** Brand/listing/roundup articles are not a single product, so they are never compared. */
const LISTING = /(mobile\s+phone\s+prices|mobiles?\s*[-–:]\s|phone\s+prices|all\s+models|price\s+list|top\s+\d+|best\s+\w+\s+(phones|mobiles|laptops))/i
const LEGACY_MARKERS = ['Copy mobile template code', 'Mobile price template demo', '8GB / 12GB LPDDR5X', 'Titanium Gray, Black, Green, Violet', 'Verified Official', 'Mall of the Emirates', '4.8 / 5.0 (Community Score)']

export type StatusMode = 'draft' | 'published' | 'auto'

export interface Light { id: string; title: string; slug: string; status: string }

const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

export async function ensureCategory(kind: Kind): Promise<string> {
  let parent = await prisma.category.findUnique({ where: { slug: PARENT_CATEGORY.slug }, select: { id: true } })
  if (!parent) parent = await prisma.category.create({ data: { name: PARENT_CATEGORY.name, slug: PARENT_CATEGORY.slug, description: 'Side-by-side comparisons.' }, select: { id: true } })
  let cat = await prisma.category.findUnique({ where: { slug: kind.categorySlug }, select: { id: true } })
  if (!cat) {
    cat = await prisma.category.create({
      data: { name: `${kind.label} Comparison`, slug: kind.categorySlug, parentId: parent.id, description: `${kind.label} comparisons: specifications side by side.` },
      select: { id: true },
    })
  }
  return cat.id
}

async function lightByCategories(slugs: string[], test?: (t: string) => boolean, quick = false): Promise<Light[]> {
  const rows = await prisma.post.findMany({
    where: { categories: { some: { category: { slug: { in: slugs } } } } },
    select: { id: true, title: true, slug: true, status: true },
    orderBy: { title: 'asc' },
  })
  // articles that still contain the old generator's placeholder data are left out until they are repaired
  // `quick` (used while importing) skips this: it searches the full text of every post and takes minutes on a large
  // site, while generatePair still refuses a placeholder article for each pair it actually builds
  const legacy = quick ? [] : await prisma.post.findMany({
    where: {
      categories: { some: { category: { slug: { in: slugs } } } },
      OR: [...LEGACY_MARKERS.map((m) => ({ content: { contains: m } })), { content: { contains: 'src=""' } }],
    },
    select: { id: true },
  })
  const bad = new Set(legacy.map((l) => l.id))
  const seen = new Set<string>()
  return rows
    .filter((r) => (seen.has(r.id) ? false : (seen.add(r.id), true)))
    .filter((r) => !bad.has(r.id) && !LISTING.test(r.title))
    .filter((r) => !test || test(r.title))
}

export async function devicesOf(kind: Kind, quick = false): Promise<{ a: Light[]; b: Light[] | null }> {
  const a = await lightByCategories(kind.sources, kind.titleTest, quick)
  const b = kind.sourcesB ? await lightByCategories(kind.sourcesB, kind.titleTestB, quick) : null
  return { a, b }
}

export async function existingSlugs(kind: Kind): Promise<Set<string>> {
  const rows = await prisma.post.findMany({ where: { categories: { some: { category: { slug: kind.categorySlug } } } }, select: { slug: true } })
  return new Set(rows.map((r) => r.slug))
}

const modelNumber = (t: string) => {
  const m = t.match(/(\d+)/)
  return m ? parseInt(m[1], 10) : null
}
const seriesLetter = (t: string) => (t.trim().split(/\s+/)[1] || '').replace(/[^a-z]/gi, '').slice(0, 1).toLowerCase()

export interface PlannedPair { aId: string; bId: string; aTitle: string; bTitle: string; slug: string; sameBrand: boolean }

/**
 * Picks the pairs worth publishing: for every article a few close models of the same brand
 * (same series, nearest model number) and a few rivals from other brands. Any other pair can be added by hand.
 */
export function planPairs(kind: Kind, devices: { a: Light[]; b: Light[] | null }, perDevice: number, skip: Set<string>, onlyId?: string): PlannedPair[] {
  const out = new Map<string, PlannedPair>()
  const add = (x: Light, y: Light, same: boolean) => {
    if (x.id === y.id) return
    const slug = pairSlug(x, y)
    if (skip.has(slug) || out.has(slug)) return
    const [first, second] = x.slug <= y.slug ? [x, y] : [y, x]
    out.set(slug, { aId: first.id, bId: second.id, aTitle: first.title, bTitle: second.title, slug, sameBrand: same })
  }

  if (devices.b) {
    for (const x of devices.a) {
      const pool = [...devices.b].sort((p, q) => hash(x.id + p.id) - hash(x.id + q.id))
      pool.slice(0, perDevice).forEach((y) => add(x, y, false))
    }
    return Array.from(out.values())
  }

  const list = devices.a
  const sameN = Math.ceil(perDevice / 2)
  const crossN = perDevice - sameN
  // For one new article only its own pairs are worked out: doing it for every article takes minutes of CPU on a
  // site with thousands of phones, and the whole server waits meanwhile
  for (const x of onlyId ? list.filter((d) => d.id === onlyId) : list) {
    const bx = brandOf(x.title)
    const nx = modelNumber(x.title)
    const sx = seriesLetter(x.title)
    const same = list
      .filter((y) => y.id !== x.id && brandOf(y.title) === bx)
      .map((y) => {
        const ny = modelNumber(y.title)
        const dist = nx != null && ny != null ? Math.abs(nx - ny) : 50
        return { y, score: dist + (seriesLetter(y.title) === sx ? 0 : 40) }
      })
      .sort((p, q) => p.score - q.score)
      .slice(0, sameN)
    same.forEach((p) => add(x, p.y, true))
    const cross = list.filter((y) => brandOf(y.title) !== bx).sort((p, q) => hash(x.id + p.id) - hash(x.id + q.id)).slice(0, crossN)
    cross.forEach((y) => add(x, y, false))
  }
  return Array.from(out.values())
}

async function loadDevice(id: string): Promise<Device | null> {
  const p = await prisma.post.findUnique({
    where: { id },
    select: { id: true, title: true, slug: true, status: true, content: true, featuredImage: { select: { url: true } } },
  })
  if (!p) return null
  return { id: p.id, title: p.title, slug: p.slug, status: p.status, imageUrl: p.featuredImage?.url || null, groups: parseSpecGroups(p.content) }
}

async function authorFor(userId: string): Promise<string | null> {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } })
  if (u) return u.id
  const any = await prisma.user.findFirst({ orderBy: { createdAt: 'asc' }, select: { id: true } })
  return any?.id ?? null
}

export interface GenResult { ok: boolean; created?: boolean; slug?: string; status?: string; reason?: string; title?: string }

export async function generatePair(kind: Kind, aId: string, bId: string, mode: StatusMode, userId: string): Promise<GenResult> {
  if (aId === bId) return { ok: false, reason: 'Choose two different articles.' }
  const [da, db] = await Promise.all([loadDevice(aId), loadDevice(bId)])
  if (!da || !db) return { ok: false, reason: 'Article not found.' }
  const [a, b] = da.slug <= db.slug ? [da, db] : [db, da]
  const slug = pairSlug(a, b)
  const dup = await prisma.post.findUnique({ where: { slug }, select: { id: true, status: true } })
  if (dup) return { ok: true, created: false, slug, status: dup.status, reason: 'Already exists.' }

  const pc = await prisma.post.findMany({ where: { id: { in: [a.id, b.id] } }, select: { title: true, content: true } })
  const old = pc.find((p) => hasLegacyFabrication(p.content) || LISTING.test(p.title))
  if (old) return { ok: false, reason: `${old.title} still has placeholder data or is a brand list (use Repair Posts first).` }
  const rowsA = a.groups.reduce((n, g) => n + g.rows.length, 0)
  const rowsB = b.groups.reduce((n, g) => n + g.rows.length, 0)
  if (rowsA < 4 || rowsB < 4) return { ok: false, reason: `Not enough specifications yet (${a.title}: ${rowsA}, ${b.title}: ${rowsB}).` }

  const built = buildComparison(kind, a, b)
  const status = mode === 'published' ? 'PUBLISHED' : mode === 'draft' ? 'DRAFT' : a.status === 'PUBLISHED' && b.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT'
  const authorId = await authorFor(userId)
  if (!authorId) return { ok: false, reason: 'No author account found.' }
  const catId = await ensureCategory(kind)
  const featured = await prisma.post.findUnique({ where: { id: a.id }, select: { featuredImageId: true } })

  // laptop comparisons are titled the way people search: "i7 Laptop 13th Gen <model> vs i5 Laptop ... <model>"
  let title = built.title
  let seoTitle = built.seoTitle
  let focusKeyword = built.focusKeyword
  if (kind.key.includes('laptop')) {
    const cpu = (d: Device) => pc.find((p) => p.title === d.title)?.content.match(/Processor(?: model)?<\/th>\s*<td[^>]*>([^<]+)/)?.[1] || ''
    title = laptopComparisonTitle({ title: a.title, processor: cpu(a) }, { title: b.title, processor: cpu(b) })
    // two configurations of one model would get the same title: tell them apart by memory and storage
    if (await prisma.post.findFirst({ where: { title }, select: { id: true } })) {
      const size = (t: string) => (t.match(/\d+\s?(?:GB|TB)/gi) || []).slice(0, 2).join(' ')
      title = `${title} (${[size(a.title), size(b.title)].filter(Boolean).join(' vs ')})`
    }
    seoTitle = `${title} | Pricesupdates`
    focusKeyword = title.toLowerCase()
  }

  const post = await prisma.post.create({
    data: {
      title,
      slug,
      content: built.html,
      excerpt: built.excerpt,
      status: status as any,
      authorId,
      featuredImageId: featured?.featuredImageId || null,
      publishedAt: status === 'PUBLISHED' ? new Date() : null,
      categories: { create: [{ categoryId: catId }] },
    },
    select: { id: true },
  })
  const seo = await prisma.seoMetadata.create({
    data: { entityType: 'POST', entityId: post.id, seoTitle, metaDescription: built.excerpt, focusKeyword, robotsIndex: true, robotsFollow: true },
  })
  await prisma.post.update({ where: { id: post.id }, data: { seoId: seo.id } })
  return { ok: true, created: true, slug, status, title }
}

/** Publishes comparison drafts whose two articles are both published now. Returns how many were published. */
export async function publishReady(kind?: Kind): Promise<{ published: number; waiting: number }> {
  const where: any = { status: 'DRAFT', content: { startsWith: '<!--cmp:' } }
  where.categories = { some: { category: { slug: kind ? kind.categorySlug : { in: KINDS.map((k) => k.categorySlug) } } } }
  const drafts = await prisma.post.findMany({ where, select: { id: true, content: true }, take: 2000 })
  let published = 0
  let waiting = 0
  for (const d of drafts) {
    const m = d.content.match(/^<!--cmp:([^|]+)\|([^-]+?)-->/)
    if (!m) continue
    const devs = await prisma.post.findMany({ where: { id: { in: [m[1], m[2]] } }, select: { status: true } })
    if (devs.length === 2 && devs.every((x) => x.status === 'PUBLISHED')) {
      await prisma.post.update({ where: { id: d.id }, data: { status: 'PUBLISHED', publishedAt: new Date() } })
      published++
    } else waiting++
  }
  return { published, waiting }
}

/** For a newly saved article: make a few comparisons right away (used by the importer). Never throws. */
export async function autoCompareForPost(postId: string, userId: string, perDevice = 3): Promise<number> {
  try {
    const post = await prisma.post.findUnique({ where: { id: postId }, select: { id: true, title: true, slug: true, status: true, categories: { select: { category: { select: { slug: true } } } } } })
    if (!post) return 0
    const cats = post.categories.map((c) => c.category.slug)
    let made = 0
    for (const kind of KINDS) {
      if (!kind.sources.some((s) => cats.includes(s))) continue
      if (kind.titleTest && !kind.titleTest(post.title)) continue
      if (kind.sourcesB) continue
      const dev = await devicesOf(kind, true)
      const skip = await existingSlugs(kind)
      const plan = planPairs(kind, { a: dev.a, b: null }, perDevice, skip, post.id)
      for (const p of plan) {
        const r = await generatePair(kind, p.aId, p.bId, 'auto', userId)
        if (r.created) made++
      }
    }
    return made
  } catch (e) {
    console.warn('[autoCompare] skipped:', (e as Error).message)
    return 0
  }
}
