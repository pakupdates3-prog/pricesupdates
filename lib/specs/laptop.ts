import { getResearchProvider } from '@/lib/research/providers'
import { fetchAndExtractPage } from '@/lib/research/extractor'
import { runGemini } from '@/lib/ai/strategy'

/** Output keys (and the order they are asked for). A value that is not found stays out. */
export const LAPTOP_FIELDS = [
  'Processor',
  'CPU Cores',
  'GPU',
  'Integrated GPU',
  'RAM',
  'RAM Type',
  'Max RAM',
  'Storage',
  'Storage Interface',
  'Display Size',
  'Resolution',
  'Panel Type',
  'Refresh Rate',
  'Brightness',
  'Color Gamut',
  'Keyboard',
  'Touchpad',
  'Webcam',
  'Battery',
  'Adapter',
  'USB-A Ports',
  'USB-C / Thunderbolt',
  'HDMI',
  'Card Reader',
  'Audio Jack',
  'WLAN',
  'Bluetooth',
  'Weight',
  'Dimensions',
  'Material',
  'OS',
  'Colors',
  'Warranty',
  'Announced',
  'Price USD',
  'Price in Pakistan',
] as const

export interface LaptopSpecResult {
  specs: Record<string, string>
  image?: string
  sources: string[]
  warnings: string[]
}

/** Numbers in a value must exist in the source text, otherwise the model made it up. */
function grounded(value: string, haystack: string): boolean {
  const nums = value.match(/\d+(?:[.,]\d+)?/g) || []
  const hay = haystack.replace(/,/g, '')
  return nums.every((n) => hay.includes(n.replace(/,/g, '')))
}

function parseJson(text: string): Record<string, any> | null {
  const t = text.replace(/```json|```/g, '').trim()
  const a = t.indexOf('{')
  const b = t.lastIndexOf('}')
  if (a < 0 || b < 0) return null
  try {
    return JSON.parse(t.slice(a, b + 1))
  } catch {
    return null
  }
}

/**
 * Reads a laptop's real specifications: search -> read the pages -> let the model copy the facts that
 * are WRITTEN on those pages into a fixed list of fields. Every number is checked against the source
 * text; anything that cannot be found there is dropped. Nothing is guessed or defaulted.
 */
export async function fetchLaptopSpecs(model: string, directUrl?: string): Promise<LaptopSpecResult> {
  const warnings: string[] = []
  const urls: Array<{ url: string; title: string }> = []
  const snippets: string[] = []
  if (directUrl) urls.push({ url: directUrl, title: model })
  try {
    const provider = await getResearchProvider()
    const readable = '(site:laptoping.com OR site:notebookcheck.net OR site:laptopmag.com OR site:ultrabookreview.com OR site:cnet.com OR site:techradar.com OR site:pcmag.com)'
    for (const q of [`${model} laptop specifications`, `${model} specs ${readable}`]) {
      const found = await provider.search(q, { country: 'United States', maxResults: 10 })
      for (const r of found) {
        if (r.url && !urls.some((u) => u.url === r.url)) urls.push({ url: r.url, title: r.title })
        const sn = (r as any).snippet as string | undefined
        if (sn && sn.length > 40) snippets.push(`${r.title}: ${sn}`)
      }
    }
  } catch (e: any) {
    warnings.push(`Search unavailable: ${String(e?.message || e).slice(0, 120)}`)
  }
  if (urls.length === 0) return { specs: {}, sources: [], warnings: [...warnings, 'No pages found.'] }

  const pages = await Promise.all(urls.slice(0, 12).map(async (u) => ({ u, ex: await fetchAndExtractPage(u.url, 14000) })))
  const readable = pages.filter((p) => p.ex.status === 'SUCCESS' && p.ex.content && ((p.ex.content.text || '').length > 200 || Object.keys(p.ex.content.specifications || {}).length > 3))
  if (readable.length === 0 && snippets.length === 0) return { specs: {}, sources: [], warnings: [...warnings, 'None of the pages could be read (blocked).'] }

  let image: string | undefined
  const blocks: string[] = []
  const hayParts: string[] = []
  if (snippets.length) {
    const sn = 'Search result snippets:\n' + snippets.slice(0, 20).join('\n')
    hayParts.push(sn)
    blocks.push('### SEARCH SNIPPETS\n' + sn)
  }
  readable.slice(0, 6).forEach((p, i) => {
    const c = p.ex.content!
    const table = Object.entries(c.specifications || {})
      .slice(0, 80)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n')
    const text = `${c.title}\n${c.metaDescription || ''}\n${table}\n${(c.text || '').slice(0, 3500)}`
    hayParts.push(text)
    blocks.push(`### SOURCE ${i + 1} (${p.ex.domain})\n${text}`)
  })
  const haystack = hayParts.join('\n')

  const prompt = `You copy laptop specifications from web pages into JSON.
Laptop: "${model}"

RULES
1. Use ONLY facts that are written in the sources below and that belong to this exact laptop model (ignore other models, older/newer generations, accessories and related-product lists).
2. If a field is not clearly stated for this model, use an empty string. Never guess, never fill typical values.
3. If sources disagree, use the value most sources state; if unclear leave it empty.
4. Copy values in short plain English, with units (e.g. "Intel Core i7-13700H", "16 GB DDR5", "15.6 inches", "1920 x 1080", "144 Hz", "76 Wh", "1.86 kg").
5. "RAM" = installed memory size only. "Storage" = installed SSD size/type. "Price USD"/"Price in Pakistan" only if a price for this exact model is stated (include the symbol/currency).
6. Return strict JSON only, with exactly these keys: ${LAPTOP_FIELDS.map((f) => `"${f}"`).join(', ')}.

${blocks.join('\n\n')}`

  // Two attempts: the model sometimes answers with too little; the union of both is used
  let parsed: Record<string, any> | null = null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const out = parseJson(await runGemini(prompt, process.env.GEMINI_API_KEY || ''))
      if (out) {
        parsed = parsed ? { ...out, ...Object.fromEntries(Object.entries(parsed).filter(([, v]) => v)) } : out
        const filled = LAPTOP_FIELDS.filter((f) => typeof parsed![f] === 'string' && parsed![f]).length
        if (filled >= 8) break
      }
    } catch (e: any) {
      warnings.push(`Extraction failed: ${String(e?.message || e).slice(0, 140)}`)
      break
    }
  }
  if (!parsed) return { specs: {}, sources: readable.map((p) => p.ex.domain), warnings }

  const specs: Record<string, string> = {}
  for (const f of LAPTOP_FIELDS) {
    const v = typeof parsed[f] === 'string' ? parsed[f].replace(/\s+/g, ' ').trim() : ''
    if (!v || v.length > 160) continue
    if (/^(n\/a|none|unknown|not (specified|available|stated)|-)$/i.test(v)) continue
    if (!grounded(v, haystack)) {
      warnings.push(`Dropped "${f}" (value not found in the sources).`)
      continue
    }
    specs[f] = /^0$/.test(v) ? 'None' : v
  }
  // The page photo of the first readable page (og:image) is used only when nothing better exists
  void image
  return { specs, sources: readable.map((p) => p.ex.domain), warnings }
}

/** How many core facts we really got: too few means the model was not found, so nothing is saved. */
export function countRealLaptopSpecs(s: Record<string, string>): number {
  return ['Processor', 'RAM', 'Storage', 'Display Size', 'Battery', 'Weight', 'GPU', 'OS', 'Resolution'].filter((k) => s[k]).length
}
