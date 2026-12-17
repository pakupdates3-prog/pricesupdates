import * as cheerio from 'cheerio'
import { readJson, writeJson } from './cache'
import { normalizeGsmarenaSpecs } from '@/lib/specs/gsmarena'
import type { Specs } from './sources'

/**
 * Pages you open yourself (for sites that refuse automatic requests, e.g. a bot check).
 * You paste the page source here; we only read what you gave us. Nothing is fetched from the site.
 */
export interface ManualPage { label: string; url: string; at: number; specs: Specs; raw: Specs }
type Store = Record<string, ManualPage[]>
const FILE = 'manual-pages.json'

const clean = (s: string) => s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()

/** Reads label/value rows from any spec page: table rows (2 cells), definition lists and "label: value" list items. */
/** Plain text copied from a page (Ctrl+A, Ctrl+C): "Label<TAB>Value", "Label: Value", "Label   Value" or a label line followed by its value line. */
export function parseText(text: string): { specs: Specs; raw: Specs } {
  const flat: Specs = {}
  const raw: Specs = {}
  const lines = text.split(/\r?\n/).map((l) => l.replace(/\u00a0/g, ' ').replace(/\s+$/, '')).filter((l) => l.trim())
  let section = ''
  const put = (k: string, v: string) => {
    k = clean(k).replace(/[:：]\s*$/, '')
    v = clean(v)
    if (!k || !v || k.length > 50 || v.length > 400 || k.toLowerCase() === v.toLowerCase()) return false
    if (/^(price|rating|ratings|review|reviews|compare|share)\b/i.test(k)) return false
    if (!flat[k]) flat[k] = v
    const rk = (section ? section.toLowerCase() + '|' : '') + k.toLowerCase()
    if (!raw[rk]) raw[rk] = v
    return true
  }
  let pairs = 0
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]
    let m: RegExpMatchArray | null
    if (l.includes('\t')) {
      const parts = l.split('\t').map(clean).filter(Boolean)
      if (parts.length >= 2 && put(parts[parts.length - 2], parts[parts.length - 1])) pairs++
      else if (parts.length === 1 && parts[0].length <= 25) section = parts[0]
    } else if ((m = l.match(/^(.{2,40}?)\s*[:：]\s+(.+)$/)) || (m = l.match(/^(.{2,40}?)\s{2,}(.+)$/))) {
      if (put(m[1], m[2])) pairs++
    } else if (clean(l).length <= 25 && lines[i + 1] && /[\t:：]|\s{2,}/.test(lines[i + 1])) {
      section = clean(l)
    }
  }
  if (pairs < 4) {
    // label on one line, value on the next
    for (let i = 0; i + 1 < lines.length; i += 2) {
      if (clean(lines[i]).length <= 40) put(lines[i], lines[i + 1])
    }
  }
  return { specs: { ...flat, ...normalizeGsmarenaSpecs({ ...flat }) }, raw }
}

export function parseAnyPage(html: string): { specs: Specs; raw: Specs } {
  if (!/<(table|tr|li|dl|div|html|body)\b/i.test(html)) return parseText(html)
  const $ = cheerio.load(html)
  $('script, style, noscript, nav, footer, header').remove()
  const flat: Specs = {}
  const raw: Specs = {}
  const add = (section: string, k: string, v: string) => {
    k = clean(k).replace(/[:：]\s*$/, '')
    v = clean(v)
    if (!k || !v || k.length > 50 || v.length > 400 || k.toLowerCase() === v.toLowerCase()) return
    if (/price/i.test(section)) return
    if (/^(price|rating|ratings|review|reviews|compare|share)\b/i.test(k) || /^(rs\.?|pkr|usd|inr|\$|₹)\s*\d/i.test(k) || /^\d/.test(k) || /^updated\b/i.test(v)) return
    if (!flat[k]) flat[k] = v
    const rk = (section ? clean(section).toLowerCase().slice(0, 30) + '|' : '') + k.toLowerCase()
    if (!raw[rk]) raw[rk] = v
  }
  const sectionOf = (el: any): string => {
    const h = $(el).closest('table').prevAll('h1,h2,h3,h4,.title,.heading').first().text() || $(el).closest('table').find('thead th, caption').first().text()
    const t = clean(h)
    return t.length <= 22 ? t : ''
  }
  $('tr').each((_, tr) => {
    const cells = $(tr).children('th,td').toArray()
    const texts = cells.map((c) => clean($(c).text()))
    // first column may be a rowspan section label: use the last two cells as label and value
    if (texts.length >= 2) add(sectionOf(tr), texts[texts.length - 2], texts[texts.length - 1])
  })
  $('dl').each((_, dl) => {
    $(dl).children('dt').each((__, dt) => add('', $(dt).text(), $(dt).next('dd').text()))
  })
  $('li').each((_, li) => {
    const t = clean($(li).text())
    const m = t.match(/^([A-Za-z][^:]{1,40}):\s*(.{1,200})$/)
    if (m) add('', m[1], m[2])
  })
  // modern sites: two small text elements side by side or stacked (label, value) inside one box
  if (Object.keys(raw).length < 12) {
    $('div, li, p, span, section').each((_, el) => {
      const kids = $(el).children().toArray()
      if (kids.length !== 2) return
      const [k, v] = kids
      if ($(k).children().filter((__, c) => !/^(svg|br|i|b|strong|em|span)$/i.test(c.tagName)).length || $(v).children().filter((__, c) => !/^(svg|br|i|b|strong|em|span)$/i.test(c.tagName)).length) return
      add('', $(k).text(), $(v).text())
    })
  }
  return { specs: { ...flat, ...normalizeGsmarenaSpecs({ ...flat }) }, raw }
}

/** Phones you keep on your own list (any phone you added a page to is kept automatically). */
type Saved = Record<string, { name: string; at: number }>
export const savedPhones = (): Saved => readJson<Saved>('saved-phones.json', {})
export function savePhone(key: string, name: string) {
  const s = savedPhones()
  s[key] = { name: name.slice(0, 120) || key, at: s[key]?.at || Date.now() }
  writeJson('saved-phones.json', s)
}
export function unsavePhone(key: string) {
  const s = savedPhones()
  delete s[key]
  writeJson('saved-phones.json', s)
}

export function manualPagesFor(key: string): ManualPage[] {
  return readJson<Store>(FILE, {})[key] || []
}

export function addManualPage(key: string, label: string, url: string, html: string): { fields: number; extra: number } {
  const { specs, raw } = parseAnyPage(html)
  const fields = Object.keys(specs).length
  if (fields < 3 && Object.keys(raw).length < 5) throw new Error('Could not find specification rows in that text. Copy the whole specifications table of the phone (select it with the mouse or Ctrl+A, then Ctrl+C) and paste again.')
  const store = readJson<Store>(FILE, {})
  const list = (store[key] || []).filter((p) => p.label !== label)
  list.push({ label, url, at: Date.now(), specs, raw })
  store[key] = list
  writeJson(FILE, store)
  return { fields, extra: Object.keys(raw).length }
}

export function removeManualPage(key: string, label: string) {
  const store = readJson<Store>(FILE, {})
  store[key] = (store[key] || []).filter((p) => p.label !== label)
  writeJson(FILE, store)
}
