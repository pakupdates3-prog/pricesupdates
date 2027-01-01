/**
 * Short "at a glance" cards for the top of a post: one clear value per card
 * (RAM and Storage separate, one camera, battery in mAh, charging in W).
 * The full details stay in the specification tables further down.
 */
type Fact = { label: string; value: string }

/** values that say nothing: the box or table row is left out */
export const isEmptyValue = (v: string) => /^(?:unknown(?:\s+ram)?(?:\s*\/\s*unknown(?:\s+storage)?)?|unspecified|not (?:specified|available|known)|n\/?a|null|undefined|tbd|disclaimer\b.*|[-–—?.\s]*)$/i.test(v.trim())

const tidy = (v: string) =>
  v.replace(/[®™©]|\((?:R|TM|C)\)/gi, '').replace(/\s+/g, ' ').replace(/\b(\w+)( \1\b)+/gi, '$1').trim()

const inGb = (size: string) => {
  const m = size.match(/([\d.]+) (KB|MB|GB|TB)/)
  return m ? parseFloat(m[1]) * { KB: 1 / 1048576, MB: 1 / 1024, GB: 1, TB: 1024 }[m[2] as 'KB' | 'MB' | 'GB' | 'TB'] : 0
}

/** "Intel Core Ultra 7 255H, 16 Cores (6 Performance-cores ...), 24 MB Cache" -> "Intel Core Ultra 7 255H" */
export function processorName(raw: string): string {
  // two chips written without a space between them ("... - GlobalQualcomm SM8250"): keep the first
  let v = tidy(raw.replace(/\b(Global|International|edition|version|USA|China|EMEA|LATAM)(?=[A-Z][a-z]).*$/, ' - $1'))
    .split(/,|;|\(|\s[-–]\s|\s(?:with|up to|max turbo|base clock)\b|\s\d+(?:\.\d+)?\s*GHz|\s\d+[- ]?cores?\b|\s\d+\s*MB\b/i)[0]
    .replace(/\bprocessor\b/gi, ' ')
    .replace(/\b(?:SM|SDM|MSM|APQ|MT|SC|UMS)\d{3,}[A-Z]*(?:[-/][A-Z0-9]+)*\s+(?=[A-Z])/g, '')
    .replace(/\bN (?=N\d)/, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (/^(core|celeron|pentium|xeon)\b/i.test(v)) v = `Intel ${v}`
  if (/^(ryzen|athlon)\b/i.test(v)) v = `AMD ${v}`
  // no model named, only a description
  const cores = v.match(/^(?:single|dual|quad|hexa|octa|deca)[- ]core\b/i)
  return cores ? cores[0] : v
}

function graphicsName(raw: string): string {
  const memory = raw.match(/\b(\d+)\s*GB\b/i)
  const v = tidy(raw)
    .split(/,|;|\(|\s(?:functions as|with)\b/i)[0]
    .replace(/\b\d+\s*GB\b|\bGDDR\d\w*|\bLaptop GPU\b|\bGPU\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return memory && v ? `${v} ${memory[1]} GB` : v
}

/** RAM and storage out of texts such as "8GB RAM / 128GB, 256GB" or "64MB RAM / 140 MB storage, 128 MB ROM" */
function sizes(text: string): { ram: string[]; storage: string[] } {
  const ram: string[] = []
  const storage: string[] = []
  const add = (list: string[], v: string) => { if (!list.includes(v)) list.push(v) }
  // "8/16 GB" means both sizes; some articles also carry it joined as "816GB RAM", which no device has
  const joined = /\b\d{3,}\s*GB\s*RAM/i.test(text)
  const t = text.replace(/\b\d{3,}\s*GB\s*RAM/gi, ' ').replace(/\b(\d+)\/(\d+)\s*(GB|TB|MB)\b/gi, '$1 $3, $2 $3')
  for (const m of t.matchAll(/(\d+(?:\.\d+)?)\s*(KB|MB|GB|TB)\b(\s*(?:RAM|ROM|storage|internal))?/gi)) {
    const size = `${m[1]} ${m[2].toUpperCase()}`
    const word = (m[3] || '').trim().toLowerCase()
    if (/MB|KB/.test(size)) add(word === 'ram' ? ram : storage, size)
    else add(inGb(size) <= 24 && !joined ? ram : storage, size)
  }
  const bySize = (x: string, y: string) => inGb(x) - inGb(y)
  ram.sort(bySize)
  storage.sort(bySize)
  // "1GB, 8GB" on an older phone is 1 GB RAM and 8 GB storage
  if (!storage.length && ram.length > 1) {
    const min = inGb(ram[0])
    return { ram: ram.filter((x) => inGb(x) < min * 4), storage: ram.filter((x) => inGb(x) >= min * 4) }
  }
  // "3GB, 4GB, 16GB, 64GB": 16 GB belongs to the storage
  if (ram.length > 1) {
    const isStorage = (x: string) => inGb(x) >= 8 && inGb(x) >= inGb(ram[0]) * 4
    return { ram: ram.filter((x) => !isStorage(x)), storage: [...ram.filter(isStorage), ...storage] }
  }
  // the same small number given for both is the phone's storage
  if (ram.length === 1 && storage.length === 1 && ram[0] === storage[0]) return { ram: [], storage }
  return { ram, storage }
}

const listOrRange = (items: string[]) => (items.length <= 3 ? items.join(' / ') : `${items[0]} – ${items[items.length - 1]}`)

/** last resort: a box never holds a sentence */
function brief(v: string): string {
  if (v.length <= 28) return v
  const first = v.split(/,|;|\(|\s[-–]\s/)[0].trim()
  if (first.length <= 34) return first
  return first.slice(0, 34).replace(/\s+\S*$/, '')
}

export function compactFacts(facts: Fact[]): Fact[] {
  const out: Fact[] = []
  const push = (label: string, value: string) => {
    if (value && !isEmptyValue(value)) out.push({ label, value: brief(value) })
  }
  for (const f of facts) {
    const label = f.label.trim()
    const v = tidy(f.value)
    const l = label.toLowerCase()
    if (isEmptyValue(v)) continue

    if (/^ram ?\/ ?storage$/.test(l)) {
      const { ram, storage } = sizes(v)
      push('RAM', listOrRange(ram))
      push('Storage', listOrRange(storage))
    } else if (l === 'processor' || l === 'chipset') {
      push('Processor', processorName(f.value))
    } else if (l === 'graphics') {
      push(label, graphicsName(f.value))
    } else if (l === 'ram' || l.includes('storage')) {
      const size = v.replace(/(\d)\s*(KB|MB|GB|TB)\b/gi, (_, n, u) => `${n} ${u.toUpperCase()}`)
      push(l === 'ram' ? 'RAM' : 'Storage', size)
    } else if (l.includes('camera')) {
      const mp = v.match(/(\d+(?:\.\d+)?)\s*-?\s*(?:MP|mega-?pixels?)\b/i)
      const vga = v.match(/\bQ?VGA\b/i)
      push(label.replace(/^rear camera$/i, 'Rear Camera').replace(/^front camera$/i, 'Front Camera'),
        mp ? `${mp[1]} MP` : vga ? vga[0].toUpperCase() : /^no\b/i.test(v) ? 'No' : 'Yes')
    } else if (l === 'battery') {
      const mah = v.match(/(\d{3,5})\s*mAh/i)
      const wh = v.match(/(\d+(?:\.\d+)?)\s*Wh/i)
      const hours = v.match(/up to \d+(?:\.\d+)? hours/i)
      push(label, mah ? `${mah[1]} mAh` : wh ? `${wh[1]} Wh` : hours ? hours[0] : v.replace(/\s*\([^)]*\)/g, ''))
    } else if (l === 'charging') {
      const w = v.match(/(\d+(?:\.\d+)?)\s*W\b/i)
      push(label, w ? `${w[1]} W` : /wireless/i.test(v) && !/wired/i.test(v) ? 'Wireless' : /\d+% in/i.test(v) ? 'Fast charging' : v)
    } else if (l === 'display') {
      const inch = v.match(/(\d+(?:\.\d+)?)\s*-?\s*(?:inches|inch|"|″|”)/i)
      const px = v.match(/(\d+)\s*[x×]\s*(\d+)\s*(pixels|characters)?/i)
      push(label, inch ? `${inch[1]} inches` : px ? `${px[1]} × ${px[2]} ${(px[3] || 'pixels').toLowerCase()}` : v)
    } else {
      push(label, v)
    }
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
    const chip = processorName(find(/^chipset$/i))
    if (chip && !isEmptyValue(chip)) out.push({ label: 'Processor', value: brief(chip) })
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
