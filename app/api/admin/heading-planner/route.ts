import { NextResponse } from 'next/server'
import { requireStaff } from '@/lib/require-admin'
import { getResearchProvider } from '@/lib/research/providers'
import { isShopResult } from '@/lib/research/shop-filter'
import { readHeadings, mergeHeadings, type PageHeadings } from '@/lib/heading-planner/collect'
import { extractWordsForHeadings, synthesizeAllSections, type HeadingItem } from '@/lib/ai/strategy'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

const SKIP = /(^|\.)(youtube|youtu|facebook|instagram|twitter|x|reddit|quora|pinterest|tiktok|linkedin)\.(com|be)$/i
const LV = ['H1', 'H2', 'H3', 'H4', 'H4'] as const

interface InHeading { id: string; level: number; text: string; bodies?: string[] }
const toItems = (hs: InHeading[]): HeadingItem[] =>
  hs.map((h, i) => ({
    id: String(h.id), level: LV[Math.min(Math.max(h.level, 1), 5) - 1], text: String(h.text), originalText: String(h.text),
    occurrences: 1, foundInDomains: [], order: i, bodies: (h.bodies || []).map(String).slice(0, 3),
  }))

export async function POST(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  let body: any
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }) }
  const topic = String(body.topic || '').trim()
  if (!topic) return NextResponse.json({ error: 'Write a model, article or topic first.' }, { status: 400 })

  try {
    // ── 1. headings of the top Google results ──
    if (body.action === 'collect') {
      const want = Math.min(Math.max(Number(body.count) || 10, 3), 20)
      const country = String(body.country || '')
      let provider
      try { provider = await getResearchProvider() } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 503 }) }
      const found = await provider.search(topic, { country, maxResults: Math.min(want * 3, 40) })
      const seen = new Set<string>()
      const candidates = found.filter((r) => {
        const d = (r.domain || '').replace(/^www\./, '')
        if (!r.url || !d || seen.has(d) || SKIP.test(d) || isShopResult(r.url, r.domain)) return false
        seen.add(d); return true
      })
      if (candidates.length === 0) return NextResponse.json({ error: 'Google returned no article pages for this topic.' }, { status: 502 })

      const pages: PageHeadings[] = []
      const tried: PageHeadings[] = []
      let next = 0
      const worker = async () => {
        while (pages.length < want && next < candidates.length) {
          const c = candidates[next++]
          const r = await readHeadings(c.url)
          tried.push(r)
          if (r.ok) pages.push(r)
        }
      }
      await Promise.all([worker(), worker(), worker(), worker()])
      const ok = pages.slice(0, want)
      if (ok.length === 0) return NextResponse.json({ error: 'None of the pages could be read (blocked or no headings).', sources: tried.map((t) => ({ domain: t.domain, ok: false, error: t.error })) }, { status: 422 })
      const headings = mergeHeadings(ok, topic)
      return NextResponse.json({
        ok: true, provider: provider.name, headings,
        sources: tried.slice(0, 40).map((t) => ({ domain: t.domain, url: t.url, ok: t.ok && ok.includes(t), headings: t.headings.length, error: t.ok ? undefined : t.error })),
        warnings: ok.length < want ? [`Only ${ok.length} of ${want} pages could be read.`] : [],
      })
    }

    const headings: InHeading[] = Array.isArray(body.headings) ? body.headings.slice(0, 250) : []
    if (headings.length === 0) return NextResponse.json({ error: 'There are no headings.' }, { status: 400 })

    // ── 2. NLP words for each heading (from the text under that heading on the competitor pages) ──
    if (body.action === 'nlp' || body.action === 'article') {
      const items = toItems(headings)
      const nlp = await extractWordsForHeadings(topic, items)
      const words: Record<string, string[]> = {}
      for (const r of nlp.results) words[r.headingId] = r.words
      const warnings: string[] = nlp.warning ? [nlp.warning] : []

      // ── 3. optional: a short article written only from those words ──
      if (body.action === 'article') {
        const sec = await synthesizeAllSections(topic, String(body.category || 'article'), items.map((h) => ({ heading: h, words: words[h.id] || [] })), '')
        if (sec.warning) warnings.push(sec.warning)
        const byId = new Map(sec.results.map((s) => [s.headingId, s]))
        const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        const html = headings.map((h) => {
          const n = Math.min(Math.max(h.level, 1), 5)
          return `<h${n}>${esc(h.text)}</h${n}>` + (byId.get(h.id)?.contentHtml ? '\n' + byId.get(h.id)!.contentHtml : '')
        }).join('\n')
        return NextResponse.json({ ok: true, words, html, written: sec.results.length, warnings })
      }
      return NextResponse.json({ ok: true, words, warnings })
    }
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed' }, { status: 500 })
  }
}
