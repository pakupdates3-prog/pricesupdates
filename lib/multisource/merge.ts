import type { Specs } from './sources'

export interface SourceSpecs {
  source: string
  label: string
  priority: number
  specs: Specs
}

export interface FieldInfo {
  value: string
  from: string[]
  /** other values that were seen for the same field but not chosen */
  others: { value: string; from: string[] }[]
}

export interface Merged {
  specs: Specs
  fields: Record<string, FieldInfo>
  conflicts: number
}

// derived from other fields afterwards, so they never vote on their own
const DERIVED = new Set(['Display', 'Processor'])

const same = (v: string) => v.toLowerCase().replace(/[^a-z0-9.]+/g, '')

/**
 * Field by field: the value most sources state wins; on a tie the higher-priority source wins.
 * A field that only one source has is taken as it is. A value is never made up.
 */
export function mergeSources(list: SourceSpecs[]): Merged {
  const keys = new Set<string>()
  list.forEach((s) => Object.keys(s.specs).forEach((k) => keys.add(k)))
  const specs: Specs = {}
  const fields: Record<string, FieldInfo> = {}
  let conflicts = 0

  for (const key of Array.from(keys)) {
    if (DERIVED.has(key)) continue
    const groups = new Map<string, { value: string; from: SourceSpecs[] }>()
    for (const s of list) {
      const v = (s.specs[key] || '').trim()
      if (!v) continue
      const g = groups.get(same(v))
      if (g) g.from.push(s)
      else groups.set(same(v), { value: v, from: [s] })
    }
    if (!groups.size) continue
    const ranked = Array.from(groups.values()).sort((a, b) => {
      if (b.from.length !== a.from.length) return b.from.length - a.from.length
      return Math.min(...a.from.map((x) => x.priority)) - Math.min(...b.from.map((x) => x.priority))
    })
    const win = ranked[0]
    // wording of the best-ranked source that stated the winning value
    const best = win.from.slice().sort((a, b) => a.priority - b.priority)[0]
    specs[key] = (best.specs[key] || win.value).trim()
    fields[key] = {
      value: specs[key],
      from: win.from.map((x) => x.source),
      others: ranked.slice(1).map((g) => ({ value: g.value, from: g.from.map((x) => x.source) })),
    }
    if (ranked.length > 1) conflicts++
  }

  // derived fields
  if (specs.Chipset) specs.Processor = specs.Chipset
  const display = [specs['Display Type'], specs['Display Size'], specs.Resolution].filter(Boolean).join(' · ')
  if (display) specs.Display = display
  if (!specs.Storage && specs.Internal) {
    const st = Array.from(new Set(specs.Internal.split(',').map((v) => (v.trim().match(/^(\d+(?:\.\d+)?\s*(?:GB|TB))/i) || [])[1]).filter(Boolean) as string[]))
    if (st.length) specs.Storage = st.join(' / ')
  }
  return { specs, fields, conflicts }
}
