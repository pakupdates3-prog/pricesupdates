/**
 * The merged importer keeps leftover specs in one "More specifications" table whose rows are named
 * "Network: 2g network", "Launch: Announced", "Display: Size" ...
 * This puts every such row into its own section (Network, Launch, Display ...) like the big spec sites do.
 */
type Row = { label: string; value: string }
type Group = { title: string; rows: Row[] }

const CANON: Record<string, string> = {
  network: 'Network',
  launch: 'Launch',
  body: 'Body & build',
  display: 'Display',
  platform: 'Platform & software',
  memory: 'Memory',
  'main camera': 'Main camera',
  'selfie camera': 'Selfie camera',
  sound: 'Sound',
  comms: 'Connectivity',
  connectivity: 'Connectivity',
  features: 'Features',
  battery: 'Battery & charging',
  misc: 'More details',
  other: 'More details',
  tests: 'Tests',
}

const ORDER = [
  'Network', 'Launch', 'Body & build', 'Display', 'Platform & software', 'Memory', 'Main camera',
  'Selfie camera', 'Sound', 'Connectivity', 'Features', 'Battery & charging', 'Tests', 'More details',
]

const ACRONYMS = ['GPRS', 'EDGE', 'NFC', 'WLAN', 'USB', 'GPS', 'SIM', 'OS', 'CPU', 'GPU', 'RAM', 'LTE', 'IP', 'FM', 'UI', 'SAR', 'EDR', 'A2DP']

function tidyLabel(raw: string): string {
  let s = raw.trim().replace(/\s+/g, ' ')
  s = s.replace(/\b(\d)g\b/gi, (_, d) => `${d}G`)
  s = s.replace(/\b([a-z0-9]+)\b/gi, (w) => (ACRONYMS.includes(w.toUpperCase()) ? w.toUpperCase() : w))
  return s.charAt(0).toUpperCase() + s.slice(1)
}

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

export function splitSpecGroups(groups: Group[]): Group[] {
  const out = new Map<string, Group>()
  const add = (title: string, row: Row) => {
    const k = key(title)
    let g = out.get(k)
    if (!g) { g = { title, rows: [] }; out.set(k, g) }
    const lk = key(row.label)
    const same = g.rows.find((r) => key(r.label) === lk)
    if (same) {
      // same label already there: keep the first value (add the other only if it says something different)
      const a = key(same.value), b = key(row.value)
      if (a === b || a.includes(b)) return
      if (b.includes(a)) { same.value = row.value; return }
      return
    }
    g.rows.push(row)
  }

  // sections that are already proper come first so their wording wins
  const proper = groups.filter((g) => !/^more specifications$/i.test(g.title))
  const more = groups.filter((g) => /^more specifications$/i.test(g.title))
  for (const g of proper) for (const r of g.rows) add(g.title, r)

  for (const g of more) {
    for (const r of g.rows) {
      const m = r.label.match(/^([A-Za-z][A-Za-z ]{1,24}):\s*(.+)$/)
      if (!m) { add('More details', r); continue }
      const canon = CANON[m[1].trim().toLowerCase()]
      if (!canon) { add('More details', r); continue }
      // reuse an existing section with a matching name (e.g. "Connectivity", "Battery & charging")
      const existing = Array.from(out.values()).find((x) => key(x.title) === key(canon))
        || Array.from(out.values()).find((x) => key(x.title).startsWith(key(m[1])))
      add(existing ? existing.title : canon, { label: tidyLabel(m[2]), value: r.value })
    }
  }

  const rank = (t: string) => {
    const i = ORDER.findIndex((o) => key(o) === key(t))
    return i === -1 ? 50 : i
  }
  return Array.from(out.values())
    .filter((g) => g.rows.length > 0)
    .map((g, i) => ({ g, i }))
    .sort((a, b) => rank(a.g.title) - rank(b.g.title) || a.i - b.i)
    .map((x) => x.g)
}
