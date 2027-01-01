import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireStaff } from '@/lib/require-admin'
import { writeJson } from '@/lib/multisource/cache'
import { politeGet, setThrottle, throttleInfo } from '@/lib/multisource/http'
import { syncCustomSources, addCustomSource, removeCustomSource, makeSource } from '@/lib/multisource/custom'
import { parseAnyPage } from '@/lib/multisource/manual'
import { addManualPage, removeManualPage, manualPagesFor, savedPhones, savePhone, unsavePhone } from '@/lib/multisource/manual'
import { sourceById, type SourceId } from '@/lib/multisource/sources'
import { listBrands, scanBrand, sourceStatus, buildGroups, gatherPhone, modelKey, slugKey } from '@/lib/multisource/catalog'
import { SourceBlocked, clearHostBlock } from '@/lib/multisource/http'
import { checkIsDuplicate } from '@/lib/content/duplicate-detector'
import { startJob, stopJob, publicJob } from '@/lib/multisource/auto-job'
import { loadUpdates, recordUpdate, signatureOf, sigParts, loadSkipped, recordSkipped } from '@/lib/multisource/updates'
import { countRealSpecs } from '@/lib/specs/gsmarena'

export const maxDuration = 300

const LEGACY_MARKERS = ['Copy mobile template code', 'Mobile price template demo', '8GB / 12GB LPDDR5X', 'Titanium Gray, Black, Green, Violet', 'Verified Official', 'Mall of the Emirates', '4.8 / 5.0 (Community Score)']

const g = globalThis as unknown as { __msOnSite?: { at: number; map: Map<string, 'yes' | 'legacy'> } }
async function onSiteMap(force = false): Promise<Map<string, 'yes' | 'legacy'>> {
  if (!force && g.__msOnSite && Date.now() - g.__msOnSite.at < 60000) return g.__msOnSite.map
  const posts = await prisma.post.findMany({ select: { id: true, title: true, slug: true } })
  const legacy = await prisma.post.findMany({
    where: { OR: [...LEGACY_MARKERS.map((m) => ({ content: { contains: m } })), { content: { contains: 'src=""' } }] },
    select: { id: true },
  })
  const bad = new Set(legacy.map((l) => l.id))
  const map = new Map<string, 'yes' | 'legacy'>()
  for (const p of posts) {
    // matched by the post address (permalink) and also by title
    for (const k of [slugKey(p.slug), modelKey(p.title)]) {
      if (k && !map.has(k)) map.set(k, bad.has(p.id) ? 'legacy' : 'yes')
    }
  }
  g.__msOnSite = { at: Date.now(), map }
  return map
}

const validIds = (v: unknown): SourceId[] =>
  (Array.isArray(v) ? v : []).filter((x): x is SourceId => typeof x === 'string' && !!sourceById(x))

export async function GET(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  syncCustomSources()
  const url = new URL(req.url)
  try {
    if (url.searchParams.get('action') === 'brands') {
      const id = url.searchParams.get('source') || ''
      if (!sourceById(id)) return NextResponse.json({ error: 'Unknown source' }, { status: 400 })
      const brands = await listBrands(id as SourceId, url.searchParams.get('refresh') === '1')
      return NextResponse.json({ brands })
    }
    return NextResponse.json({ sources: sourceStatus() })
  } catch (e: any) {
    return NextResponse.json({ error: e.message, blocked: e instanceof SourceBlocked }, { status: e instanceof SourceBlocked ? 429 : 500 })
  }
}

export async function POST(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  let body: any
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }) }
  syncCustomSources()

  try {
    // ── read one brand's listing pages into the catalog ──
    if (body.action === 'scan') {
      if (!sourceById(body.source)) return NextResponse.json({ error: 'Unknown source' }, { status: 400 })
      const r = await scanBrand(body.source, String(body.brandUrl || ''), Math.max(1, Math.min(6, Number(body.maxPages) || 3)))
      return NextResponse.json(r)
    }

    if (body.action === 'order') {
      const ids = (Array.isArray(body.ids) ? body.ids : []).map(String).filter((x: string) => !!sourceById(x))
      writeJson('source-order.json', ids)
      return NextResponse.json({ ok: true })
    }
    // Quick check of a website before adding it: reads its list page and one phone page (2 polite requests, nothing is saved).
    if (body.action === 'testsite') {
      const listUrl = String(body.url || '').trim()
      if (!/^https?:\/\//i.test(listUrl)) return NextResponse.json({ ok: false, error: 'Bad link' }, { status: 400 })
      const src = makeSource({ id: 'c_test', label: 'Test', listUrl, contains: '', addedAt: Date.now() })
      try {
        const page = await src.scanPage({ name: 'test', url: listUrl }, listUrl)
        if (!page.items.length) return NextResponse.json({ ok: true, verdict: 'nothing', message: 'The page opens, but no phone links were found on it (it may need a different list link).' })
        const sample = page.items.find((i) => /\d/.test(i.name)) || page.items[0]
        let fields = 0
        let sampleMsg = ''
        try {
          fields = Object.keys(parseAnyPage(await politeGet(sample.url, 30000)).specs).length
        } catch (e: any) {
          sampleMsg = e?.message || 'could not open a phone page'
        }
        const names = page.items.slice(0, 4).map((i) => i.name)
        if (sampleMsg) return NextResponse.json({ ok: true, verdict: 'partial', items: page.items.length, names, message: `List page works (${page.items.length} phones) but a phone page failed: ${sampleMsg}` })
        if (fields < 5) return NextResponse.json({ ok: true, verdict: 'partial', items: page.items.length, names, message: `List page works (${page.items.length} phones), but the sample phone page showed only ${fields} spec rows.` })
        return NextResponse.json({ ok: true, verdict: 'works', items: page.items.length, names, fields, message: `Works: ${page.items.length} phones on this page, sample "${sample.name}" gave ${fields} spec rows.` })
      } catch (e: any) {
        return NextResponse.json({ ok: true, verdict: e instanceof SourceBlocked ? 'blocked' : 'failed', message: e?.message || 'failed' })
      }
    }
    if (body.action === 'throttle') {
      const s = sourceById(String(body.source || ''))
      if (!s) return NextResponse.json({ ok: false, error: 'Unknown source' }, { status: 400 })
      setThrottle(s.host, { perHour: body.perHour, perDay: body.perDay, gapSec: body.gapSec })
      return NextResponse.json({ ok: true, throttle: throttleInfo(s.host) })
    }
    if (body.action === 'addsource') {
      try {
        const c = addCustomSource(String(body.label || ''), String(body.listUrl || '').trim(), String(body.contains || ''))
        return NextResponse.json({ ok: true, source: c })
      } catch (e: any) {
        return NextResponse.json({ ok: false, error: e?.message || 'failed' }, { status: 422 })
      }
    }
    if (body.action === 'removesource') {
      const id = String(body.id || '')
      if (!id.startsWith('c_')) return NextResponse.json({ ok: false, error: 'Only websites you added can be removed.' }, { status: 400 })
      removeCustomSource(id)
      return NextResponse.json({ ok: true })
    }

    if (body.action === 'unblock') {
      const s = sourceById(body.source)
      if (s) clearHostBlock(s.host)
      return NextResponse.json({ ok: true })
    }

    // ── the merged list of phones (same model found in several catalogs = one row) ──
    if (body.action === 'saved') {
      const on = await onSiteMap(!!body.refresh)
      const items = Object.entries(savedPhones())
        .map(([key, v]) => ({ key, name: v.name, at: v.at, pages: manualPagesFor(key).map((p) => p.label), onSite: on.get(key) || 'no' }))
        .sort((a, b) => b.at - a.at)
      return NextResponse.json({ ok: true, items })
    }
    if (body.action === 'save' || body.action === 'unsave') {
      const key = String(body.key || '').slice(0, 80)
      if (!key) return NextResponse.json({ ok: false, error: 'key is required' }, { status: 400 })
      if (body.action === 'save') savePhone(key, String(body.name || key))
      else unsavePhone(key)
      return NextResponse.json({ ok: true })
    }

    if (body.action === 'manual') {
      const key = String(body.key || '').slice(0, 80)
      let labelIn = String(body.label || '')
      if (!labelIn || labelIn === 'Auto') { try { labelIn = new URL(String(body.url || '')).hostname.replace(/^www\./, '').split('.')[0] } catch { labelIn = 'Other site' }; labelIn = labelIn.replace(/^./, (c) => c.toUpperCase()) }
      let label = String(labelIn).replace(/[^\w .-]/g, '').slice(0, 30) || 'Other site'
      if (!key) return NextResponse.json({ ok: false, error: 'key is required' }, { status: 400 })
      if (body.remove) { removeManualPage(key, label); return NextResponse.json({ ok: true, pages: manualPagesFor(key).map((p) => p.label) }) }
      let html = String(body.html || '')
      let link = String(body.url || '').trim()
      // a page copied with the browser bookmark starts with its own link
      const marker = html.match(/^\s*<!--SRC:(https?:\/\/[^\s>]+?)-->/)
      if (marker) { if (!link) link = marker[1]; if (!body.label || body.label === 'Auto') { try { labelIn = new URL(marker[1]).hostname.replace(/^www\./, '').split('.')[0].replace(/^./, (c) => c.toUpperCase()) } catch { /* keep */ } label = String(labelIn).replace(/[^\w .-]/g, '').slice(0, 30) || 'Other site' } }
      if (html.trim().length < 40 && /^https?:\/\//i.test(link)) {
        // only a link was given: read that one page politely (sites that refuse are skipped; then paste the page instead)
        try { html = await politeGet(link, 30000) } catch (e: any) {
          return NextResponse.json({ ok: false, error: (e?.message || 'could not open the link') + ' Paste the page text instead.' }, { status: 422 })
        }
      }
      if (html.trim().length < 40) return NextResponse.json({ ok: false, error: 'Paste the page text or page source first.' }, { status: 400 })
      try {
        const r = addManualPage(key, label, link.slice(0, 300), html.slice(0, 2_000_000))
        savePhone(key, String(body.name || key))
        return NextResponse.json({ ok: true, ...r, pages: manualPagesFor(key).map((p) => p.label) })
      } catch (e: any) {
        return NextResponse.json({ ok: false, error: e?.message || 'failed' }, { status: 422 })
      }
    }

    // One step for pages copied from sites that block our server: name the phone, paste the page, done.
    if (body.action === 'quickadd') {
      const html = String(body.html || '')
      let link = String(body.url || '').trim()
      const marker = html.match(/^\s*<!--SRC:(https?:\/\/[^\s>]+?)-->/)
      if (marker && !link) link = marker[1]
      let name = String(body.name || '').trim()
      if (!name) {
        const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ''
        name = h1.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/\b(price in (pakistan|pkr)|prices?|specs?|specifications?|full|features|and|&|review|in pakistan|202\d)\b/gi, ' ').replace(/[-|:–].*$/, '').replace(/\s+/g, ' ').trim()
      }
      if (name.length < 3) return NextResponse.json({ ok: false, error: 'Write the phone name (for example: Vivo V80 Lite).' }, { status: 400 })
      if (html.trim().length < 40) return NextResponse.json({ ok: false, error: 'Paste the page first (open it, press Ctrl+A then Ctrl+C, then paste here).' }, { status: 400 })
      let label = 'Other site'
      try { label = new URL(link).hostname.replace(/^www\./, '').split('.')[0].replace(/^./, (c) => c.toUpperCase()) } catch { /* no link */ }
      if (/hamariweb/i.test(html.slice(0, 3000)) && label === 'Other site') label = 'Hamariweb'
      if (/urdupoint/i.test(html.slice(0, 3000)) && label === 'Other site') label = 'UrduPoint'
      // join an existing phone of the lists when its name matches, otherwise it is saved as its own phone
      const nk = modelKey(name)
      const group = buildGroups(validIds(body.sources)).find((g) => g.key === nk || modelKey(g.name) === nk)
      const key = group?.key || nk
      try {
        const r = addManualPage(key, label.replace(/[^\w .-]/g, '').slice(0, 30), link.slice(0, 300), html.slice(0, 2_000_000))
        savePhone(key, group?.name || name)
        return NextResponse.json({ ok: true, ...r, name: group?.name || name, key, matched: !!group, label })
      } catch (e: any) {
        return NextResponse.json({ ok: false, error: e?.message || 'Could not read the page' }, { status: 422 })
      }
    }

    // phones that are on your site, sorted by what the bulk update has done for them
    if (body.action === 'updstate') {
      const enabled = validIds(body.sources)
      const minSources = Math.max(1, Number(body.minSources) || 1)
      const on = await onSiteMap(!!body.refresh)
      const posts = await prisma.post.findMany({ select: { id: true, title: true, slug: true, status: true } })
      const postBy = new Map<string, (typeof posts)[number]>()
      for (const p of posts) for (const k of [slugKey(p.slug), modelKey(p.title)]) if (k && !postBy.has(k)) postBy.set(k, p)
      const recs = loadUpdates()
      const items = buildGroups(enabled)
        .filter((gr) => on.get(gr.key) && Object.keys(gr.urls).length >= minSources)
        .map((gr) => {
          const sig = signatureOf(Object.keys(gr.urls), manualPagesFor(gr.key).map((p) => p.label))
          const rec = recs[gr.key]
          const fresh = rec ? sigParts(sig).filter((x) => !sigParts(rec.sig).includes(x)) : []
          const p = postBy.get(gr.key)
          return {
            key: gr.key, name: gr.name, sources: Object.keys(gr.urls).length,
            state: !rec ? 'pending' : fresh.length ? 'newdata' : 'updated',
            at: rec?.at, added: rec?.added, newFrom: fresh.map((x) => x.slice(2)),
            post: p ? { id: p.id, slug: p.slug, status: p.status } : null,
          }
        })
        .sort((a, b) => a.name.localeCompare(b.name))
      return NextResponse.json({ ok: true, items })
    }

    // ── auto-import that runs inside the server (keeps going when the page is closed or the server restarts) ──
    if (body.action === 'jobstatus') return NextResponse.json({ ok: true, job: publicJob() })
    if (body.action === 'jobstop') { stopJob(); return NextResponse.json({ ok: true, job: publicJob() }) }
    if (body.action === 'jobstart') {
      const settings = {
        sources: validIds(body.sources) as string[],
        minSources: Math.max(1, Math.min(8, Number(body.minSources) || 3)),
        brand: String(body.brand || '').toLowerCase().slice(0, 40),
        maxTotal: Math.max(1, Math.min(100000, Number(body.maxTotal) || 300)),
        gap: Math.max(1, Math.min(120, Number(body.gap) || 4)),
        waitMin: Math.max(0, Math.min(240, Number(body.waitMin) || 0)),
      }
      const cookie = req.headers.get('cookie') || ''
      const port = Number(new URL(req.url).port) || 3000
      const r = startJob(settings, cookie, port)
      return NextResponse.json({ ...r, job: publicJob() }, { status: r.ok ? 200 : 409 })
    }

    // brands (first word of the model name) with how many phones are still not on the site
    if (body.action === 'brandlist') {
      const enabled = validIds(body.sources)
      const minSources = Math.max(1, Number(body.minSources) || 1)
      const on = await onSiteMap()
      const sk = loadSkipped()
      const counts = new Map<string, number>()
      let total = 0
      for (const gr of buildGroups(enabled)) {
        const srcs = Object.keys(gr.urls)
        if (srcs.length < minSources || on.get(gr.key) === 'yes') continue
        if (sk[gr.key] === signatureOf(srcs, manualPagesFor(gr.key).map((p) => p.label))) continue
        const b = gr.name.trim().split(/\s+/)[0].toLowerCase()
        if (!b) continue
        counts.set(b, (counts.get(b) || 0) + 1); total++
      }
      const brands = [...counts.entries()].map(([brand, count]) => ({ brand, count })).sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand))
      return NextResponse.json({ total, brands })
    }

    if (body.action === 'groups') {
      const enabled = validIds(body.sources)
      const q = String(body.q || '').toLowerCase().trim()
      const minSources = Math.max(1, Number(body.minSources) || 1)
      const filter: 'all' | 'new' = body.filter === 'new' ? 'new' : 'all'
      const page = Math.max(1, Number(body.page) || 1)
      const size = 50
      const on = await onSiteMap(!!body.refresh)
      const brandOf = (n: string) => n.trim().split(/\s+/)[0].toLowerCase()
      const wantBrand = String(body.brand || '').toLowerCase().trim()
      let rows = buildGroups(enabled)
        .map((gr) => ({ key: gr.key, name: gr.name, sources: Object.keys(gr.urls) as SourceId[], onSite: on.get(gr.key) || 'no' }))
        .filter((r) => r.sources.length >= minSources && (!q || r.name.toLowerCase().includes(q)) && (!wantBrand || brandOf(r.name) === wantBrand))
      // phones that several websites have come first (they give the most complete specs)
      rows.sort((a, b) => b.sources.length - a.sources.length || a.name.localeCompare(b.name))
      const totalAll = rows.length
      if (filter === 'new') rows = rows.filter((r) => r.onSite !== 'yes')
      // phones already tried with too few real specs are not offered again (unless a new site lists them)
      let hiddenSkipped = 0
      if (filter === 'new' && body.hideSkipped) {
        const sk = loadSkipped()
        const before = rows.length
        rows = rows.filter((r) => sk[r.key] !== signatureOf(r.sources, manualPagesFor(r.key).map((p) => p.label)))
        hiddenSkipped = before - rows.length
      }
      return NextResponse.json({
        hiddenSkipped,
        total: rows.length,
        totalAll,
        alreadyOnSite: totalAll - rows.length,
        page,
        items: rows.slice((page - 1) * size, page * size),
      })
    }

    // ── read the phone pages of all sources, merge, and (unless it is a preview) save as Draft ──
    if (body.action === 'import') {
      const enabled = validIds(body.sources)
      const grp = buildGroups(enabled).find((x) => x.key === body.key)
      if (!grp) return NextResponse.json({ error: 'Phone not found in the lists' }, { status: 404 })
      // Auto-import only: a phone that is already on the site (even under a slightly different title) is detected
      // BEFORE any website page is read, so the limited page quota is never spent on it.
      if (body.skipIfOnSite && !body.dryRun) {
        const early = await checkIsDuplicate(grp.name)
        if (early.isDuplicate && early.existingPost && (await onSiteMap()).get(grp.key) !== 'legacy') {
          recordSkipped(grp.key, signatureOf(Object.keys(grp.urls), manualPagesFor(grp.key).map((p) => p.label)))
          return NextResponse.json({ name: grp.name, used: [], errors: [], ok: true, saved: { isDuplicate: true, existingPost: early.existingPost } })
        }
      }
      const got = await gatherPhone(grp, enabled)
      const blocked = got.errors.filter((e) => e.blocked).length
      const base = { name: grp.name, used: got.used, errors: got.errors, fields: got.merged.fields, conflicts: got.merged.conflicts }
      if (countRealSpecs(got.merged.specs) < 3) {
        if (!(blocked && !got.used.length)) recordSkipped(grp.key, signatureOf(Object.keys(grp.urls), manualPagesFor(grp.key).map((p) => p.label)))
        return NextResponse.json(
          { ...base, ok: false, error: blocked && !got.used.length ? 'All sources for this phone are paused or blocked right now. Nothing was saved.' : 'Fewer than 3 real specifications were found. Nothing was saved.' },
          { status: 422 }
        )
      }
      if (body.dryRun) return NextResponse.json({ ...base, ok: true, dryRun: true, specs: got.merged.specs, extraCount: got.extra.length })

      // the finished article is made by the existing importer from these real specs (Draft, duplicates merged)
      const res = await fetch(new URL('/api/specs/fetch-single', req.url), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie: req.headers.get('cookie') || '' },
        body: JSON.stringify({ modelName: grp.name, specs: got.merged.specs, extraRows: got.extra.slice(0, 120), category: 'mobile-phones', status: 'DRAFT', sourceMode: 'BULK', forceOverwrite: false, onlyExisting: !!body.onlyExisting, imageUrl: got.image }),
      })
      const d = await res.json().catch(() => ({ error: 'Server error (' + res.status + ')' }))
      g.__msOnSite = undefined
      if (res.ok) {
        const added = Number(/(\d+) missing spec/.exec(String(d?.message || ''))?.[1] || 0)
        recordUpdate(grp.key, { at: new Date().toISOString(), added, fields: Object.keys(got.merged.fields).length, sig: signatureOf(Object.keys(grp.urls), manualPagesFor(grp.key).map((p) => p.label)) })
      }
      return NextResponse.json({ ...base, ok: res.ok, saved: d, error: res.ok ? undefined : d.error || 'Save failed' }, { status: res.ok ? 200 : res.status })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (e: any) {
    const blocked = e instanceof SourceBlocked
    return NextResponse.json({ error: e.message || 'Failed', blocked }, { status: blocked ? 429 : 500 })
  }
}
