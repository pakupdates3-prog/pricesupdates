/**
 * Short "at a glance" cards for the top of a post: one clear value per card
 * (RAM and Storage separate, one camera, battery in mAh, charging in W).
 * The full details stay in the specification tables further down.
 */
type Fact = { label: string; value: string }

const GB = /(\d+(?:\.\d+)?)\s*(GB|TB)\b/gi

function sizes(text: string) {
  const ram: string[] = []
  const storage: string[] = []
  const t = text.replace(/\bRAM\b/gi, ' ')
  let m: RegExpExecArray | null
  GB.lastIndex = 0
  while ((m = GB.exec(t))) {
    const n = parseFloat(m[1])
    const unit = m[2].toUpperCase()
    const label = `${m[1]}${unit}`
    const gb = unit === 'TB' ? n * 1024 : n
    const list = gb <= 24 && unit === 'GB' ? ram : storage
    if (!list.includes(label)) list.push(label)
  }
  return { ram, storage }
}

function listOrRange(items: string[]): string {
  if (items.length <= 3) return items.join(' / ')
  return `${items[0]} – ${items[items.length - 1]}`
}

export function compactFacts(facts: Fact[]): Fact[] {
  const out: Fact[] = []
  for (const f of facts) {
    const label = f.label.trim()
    const v = f.value.replace(/\s+/g, ' ').trim()
    const l = label.toLowerCase()

    if (l === 'ram / storage' || l === 'ram/storage') {
      const { ram, storage } = sizes(v)
      if (ram.length) out.push({ label: 'RAM', value: listOrRange(ram) })
      if (storage.length) out.push({ label: 'Storage', value: listOrRange(storage) })
      if (!ram.length && !storage.length) out.push({ label: 'RAM / Storage', value: v })
      continue
    }
    if (l.includes('camera')) {
      const mp = v.match(/(\d+(?:\.\d+)?)\s*MP/i)
      out.push({ label: label.replace(/^rear camera$/i, 'Rear Camera').replace(/^front camera$/i, 'Front Camera'), value: mp ? `${mp[1]} MP` : v.split(/[,+]/)[0].trim() })
      continue
    }
    if (l === 'battery') {
      const mah = v.match(/(\d{3,5})\s*mAh/i)
      out.push({ label, value: mah ? `${mah[1]} mAh` : v })
      continue
    }
    if (l === 'charging') {
      const w = v.match(/(\d+(?:\.\d+)?)\s*W\b/i)
      out.push({ label, value: w ? `${w[1]}W` : v })
      continue
    }
    if (l === 'display') {
      const inch = v.match(/(\d+(?:\.\d+)?)\s*(?:inches|inch|")/i)
      out.push({ label, value: inch ? `${inch[1]} inches` : v })
      continue
    }
    out.push({ label, value: v })
  }
  return out
}

type Group = { title: string; rows: Array<{ label: string; value: string }> }

const ORDER = ['launch year', 'display', 'processor', 'ram', 'storage', 'battery', 'rear camera', 'front camera', 'charging']

/** Adds Processor and Launch Year (read from the spec tables) and puts the cards in a fixed, easy order. */
export function glanceFacts(facts: Fact[], groups: Group[], category: string): Fact[] {
  if (category !== 'mobile-phones') return facts
  const find = (re: RegExp) => {
    for (const g of groups) for (const r of g.rows) if (re.test(r.label)) return r.value
    return ''
  }
  const out = facts.slice()
  const has = (l: string) => out.some((f) => f.label.toLowerCase() === l)
  if (!has('processor')) {
    const chip = find(/^chipset$/i).replace(/\s*\(.*$/, '').trim()
    if (chip) out.push({ label: 'Processor', value: chip })
  }
  if (!has('launch year')) {
    const y = find(/announced/i).match(/(19|20)\d{2}/)
    if (y) out.push({ label: 'Launch Year', value: y[0] })
  }
  const rank = (l: string) => {
    const i = ORDER.indexOf(l.toLowerCase())
    return i === -1 ? 99 : i
  }
  return out.map((f, i) => ({ f, i })).sort((a, b) => rank(a.f.label) - rank(b.f.label) || a.i - b.i).map((x) => x.f)
}
