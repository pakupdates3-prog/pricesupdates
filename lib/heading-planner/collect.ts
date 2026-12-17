import axios from 'axios'
import * as cheerio from 'cheerio'
import { isSafeUrl } from '@/lib/research/extractor'
import { normalizeHeadingText } from '@/lib/ai/strategy'

/** Reads the H1-H5 headings (and the text under each) of any article page. Nothing here writes or invents text. */
export interface RawHeading { level: number; text: string; body: string }
export interface PageHeadings { url: string; domain: string; title: string; ok: boolean; error?: string; headings: RawHeading[] }

const JUNK = /^(related( posts| articles| stories)?|recent( posts| comments)?|share( this)?|comments?|leave a (reply|comment)|post comment|table of contents|contents|menu|navigation|search|subscribe|newsletter|follow us|categories|tags|about( the)? author|about us|cookie|privacy|disclaimer|advertisement|sponsored|trending|popular( posts)?|you may also like|read more|more from|join|sign up|log ?in|contact|footer|sidebar|quick links|useful links|our (products|services)|recommended|latest (news|posts|articles))\b/i

export function usableHeading(t: string): boolean {
  const s = t.replace(/\s+/g, ' ').trim()
  return s.length >= 4 && s.length <= 120 && /[A-Za-z\u0600-\u06FF]{3}/.test(s) && !JUNK.test(s)
}

export async function readHeadings(url: string, timeoutMs = 15000): Promise<PageHeadings> {
  let domain = ''
  try { domain = new URL(url).hostname.replace(/^www\./, '') } catch { return { url, domain: '', title: '', ok: false, error: 'Invalid link', headings: [] } }
  if (!isSafeUrl(url)) return { url, domain, title: '', ok: false, error: 'Blocked address', headings: [] }
  try {
    const r = await axios.get(url, {
      timeout: timeoutMs, maxRedirects: 5, maxContentLength: 5 * 1024 * 1024,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36', Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' },
    })
    if (typeof r.data !== 'string') return { url, domain, title: '', ok: false, error: 'Not an HTML page', headings: [] }
    const $ = cheerio.load(r.data)
    const title = $('title').first().text().replace(/\s+/g, ' ').trim()
    $('script, style, noscript, nav, header, footer, aside, form, iframe, svg, [class*="comment"], [id*="comment"], [class*="sidebar"], [class*="related"], [class*="menu"], [class*="share"], [class*="widget"]').remove()
    const root = ['article', '.entry-content', '.post-content', '.article-content', 'main', '#content', 'body'].map((s) => $(s).first()).find((el) => el.length && el.find('h2, h3').length >= 2) || $('body')
    const out: RawHeading[] = []
    let cur: RawHeading | null = null
    root.find('h1, h2, h3, h4, h5, p, li').each((_, el) => {
      const tag = (el as any).tagName.toLowerCase()
      const text = $(el).text().replace(/\s+/g, ' ').trim()
      if (!text) return
      if (/^h[1-5]$/.test(tag)) {
        if (usableHeading(text)) { cur = { level: Number(tag[1]), text, body: '' }; out.push(cur) } else cur = null
        return
      }
      if (cur && text.length >= 25 && cur.body.length < 1200) cur.body += (cur.body ? ' ' : '') + text
    })
    if (out.length === 0) return { url, domain, title, ok: false, error: 'No headings found on the page', headings: [] }
    return { url, domain, title, ok: true, headings: out.slice(0, 80) }
  } catch (e: any) {
    const st = e?.response?.status
    return { url, domain, title: '', ok: false, error: st ? `HTTP ${st}` : e?.code === 'ECONNABORTED' ? 'Timed out' : 'Could not open', headings: [] }
  }
}

export interface MergedHeading { id: string; level: number; text: string; sites: string[]; bodies: string[]; pos: number }

const keyOf = (text: string, topic: string): string => {
  let k = ''
  try { k = normalizeHeadingText(text, topic) } catch { /* fall back */ }
  k = (k || text).toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ').trim()
  return k || text.toLowerCase()
}

/** same heading on several sites becomes ONE row; the level used most often wins; rows are ordered by where they usually sit in an article */
export function mergeHeadings(pages: PageHeadings[], topic: string): MergedHeading[] {
  const map = new Map<string, { texts: Map<string, number>; levels: Map<number, number>; sites: Set<string>; bodies: string[]; pos: number[] }>()
  for (const p of pages) {
    if (!p.ok) continue
    const n = p.headings.length
    p.headings.forEach((h, i) => {
      const k = keyOf(h.text, topic)
      let e = map.get(k)
      if (!e) { e = { texts: new Map(), levels: new Map(), sites: new Set(), bodies: [], pos: [] }; map.set(k, e) }
      e.texts.set(h.text, (e.texts.get(h.text) || 0) + 1)
      e.levels.set(h.level, (e.levels.get(h.level) || 0) + 1)
      e.sites.add(p.domain)
      if (h.body && e.bodies.length < 3) e.bodies.push(h.body.slice(0, 700))
      e.pos.push(i / Math.max(1, n - 1))
    })
  }
  const top = <T,>(m: Map<T, number>, tie: (a: T, b: T) => number) => [...m.entries()].sort((a, b) => b[1] - a[1] || tie(a[0], b[0]))[0][0]
  return [...map.values()]
    .map((e, i) => ({
      id: 'h' + (i + 1),
      level: top(e.levels, (a, b) => a - b),
      text: top(e.texts, (a, b) => a.length - b.length),
      sites: [...e.sites],
      bodies: e.bodies,
      pos: e.pos.reduce((a, b) => a + b, 0) / e.pos.length,
    }))
    .sort((a, b) => a.pos - b.pos)
    .slice(0, 250)
    .map((h, i) => ({ ...h, id: 'h' + (i + 1) }))
}
