import * as cheerio from 'cheerio'

export interface SpecRow { label: string; value: string }
export interface SpecGroup { name: string; rows: SpecRow[] }

/** Reads the specification tables of an article (the .spec-group blocks the generators write). */
export function parseSpecGroups(html: string): SpecGroup[] {
  const $ = cheerio.load(html, null, false)
  const out: SpecGroup[] = []
  $('.spec-group').each((_, g) => {
    const name = $(g).find('h3').first().text().replace(/\s+/g, ' ').trim()
    const rows: SpecRow[] = []
    $(g).find('tr').each((__, tr) => {
      const label = $(tr).find('th').first().text().replace(/\s+/g, ' ').trim()
      const value = $(tr).find('td').first().text().replace(/\s+/g, ' ').trim()
      if (label && value && !/^(not available|n\/a|—|-|unknown)$/i.test(value)) rows.push({ label, value })
    })
    if (rows.length) out.push({ name, rows })
  })
  return out
}

export interface Metric {
  id: string
  name: string
  /** which row label this metric reads */
  label: RegExp
  parse: (v: string) => number | null
  dir: 'high' | 'low' | 'none'
  unit: string
}

const first = (re: RegExp) => (v: string) => {
  const m = v.replace(/,/g, '').match(re)
  return m ? parseFloat(m[1]) : null
}
const maxOf = (re: RegExp) => (v: string) => {
  const all = Array.from(v.replace(/,/g, '').matchAll(new RegExp(re.source, 'gi'))).map((m) => parseFloat(m[1]))
  return all.length ? Math.max(...all) : null
}
const memGb = (v: string) => {
  const all = Array.from(v.replace(/,/g, '').matchAll(/(\d+(?:\.\d+)?)\s*(GB|TB)/gi)).map((m) => parseFloat(m[1]) * (m[2].toUpperCase() === 'TB' ? 1024 : 1))
  return all.length ? Math.max(...all) : null
}
const grams = (v: string) => {
  const m = v.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(kg|g|lbs?)\b/i)
  if (!m) return null
  const n = parseFloat(m[1])
  const u = m[2].toLowerCase()
  return u === 'kg' ? n * 1000 : u.startsWith('lb') ? n * 453.6 : n
}

export const METRICS: Metric[] = [
  { id: 'ram', name: 'RAM', label: /^ram$/i, parse: memGb, dir: 'high', unit: 'GB' },
  { id: 'storage', name: 'Storage', label: /^storage$/i, parse: memGb, dir: 'high', unit: 'GB' },
  { id: 'battery', name: 'Battery', label: /^(capacity|battery)$/i, parse: first(/(\d+(?:\.\d+)?)\s*mAh/i), dir: 'high', unit: 'mAh' },
  { id: 'batteryWh', name: 'Battery', label: /^battery$/i, parse: first(/(\d+(?:\.\d+)?)\s*Wh/i), dir: 'high', unit: 'Wh' },
  { id: 'charging', name: 'Wired charging', label: /^wired charging$/i, parse: first(/(\d+(?:\.\d+)?)\s*W\b/), dir: 'high', unit: 'W' },
  { id: 'refresh', name: 'Refresh rate', label: /^refresh rate$/i, parse: maxOf(/(\d+(?:\.\d+)?)\s*Hz/i), dir: 'high', unit: 'Hz' },
  { id: 'mainCam', name: 'Main camera', label: /^(rear cameras?|main camera)$/i, parse: first(/(\d+(?:\.\d+)?)\s*MP/i), dir: 'high', unit: 'MP' },
  { id: 'frontCam', name: 'Selfie camera', label: /^(front camera|selfie camera)$/i, parse: first(/(\d+(?:\.\d+)?)\s*MP/i), dir: 'high', unit: 'MP' },
  { id: 'weight', name: 'Weight', label: /^weight$/i, parse: grams, dir: 'low', unit: 'g' },
  { id: 'size', name: 'Screen size', label: /^(size|display size)$/i, parse: first(/(\d+(?:\.\d+)?)\s*(?:inches|inch|")/i), dir: 'none', unit: 'in' },
]

export interface MetricResult {
  metric: Metric
  a: number | null
  b: number | null
  aText: string
  bText: string
  winner: 'a' | 'b' | 'tie' | null
}

export function findRow(groups: SpecGroup[], label: RegExp): string {
  for (const g of groups) for (const r of g.rows) if (label.test(r.label)) return r.value
  return ''
}

/** Compares only the numbers that both articles really contain. */
export function compareMetrics(ga: SpecGroup[], gb: SpecGroup[]): MetricResult[] {
  const out: MetricResult[] = []
  const used = new Set<string>()
  for (const m of METRICS) {
    const ta = findRow(ga, m.label)
    const tb = findRow(gb, m.label)
    const a = ta ? m.parse(ta) : null
    const b = tb ? m.parse(tb) : null
    if (a == null || b == null) continue
    if (used.has(m.name)) continue
    used.add(m.name)
    const winner: MetricResult['winner'] = m.dir === 'none' ? null : a === b ? 'tie' : (m.dir === 'high' ? a > b : a < b) ? 'a' : 'b'
    out.push({ metric: m, a, b, aText: ta, bText: tb, winner })
  }
  return out
}
