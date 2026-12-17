import { getResearchProvider } from '@/lib/research/providers'
import { fetchAndExtractPage } from '@/lib/research/extractor'
import { isShopResult } from '@/lib/research/shop-filter'
import {
  extractAndDeduplicateHeadings,
  extractWordsForHeadings,
  synthesizeAllSections,
  type CompetitorSource,
  type HeadingItem,
  type HeadingWordsExtraction,
} from '@/lib/ai/strategy'
import type { CompetitorSection } from '@/lib/research/competitor-summarizer'

export interface EnrichResult {
  sections: CompetitorSection[]
  /** local-currency price found on at least 3 information sites that agree (±20%), else undefined */
  localPrice?: number
  warnings: string[]
}

const TOPICAL = /(price|specs?|specification|feature|camera|battery|charging|display|screen|performance|processor|chipset|storage|memory|ram|design|build|software|android|ios|launch|release|availability|review|pros|cons|comparison|vs\b|alternative|warranty|connectivity|sound|audio|benchmark|gaming|network|sim|colou?r|variant|upgrade|verdict|who should|worth)/i
const JUNK = /(link|latest from|sign ?up|log ?in|register|comment|share|follow|subscribe|newsletter|about|author|related|popular|trending|contact|cookie|privacy|menu|search|advert|sponsor|download app|join|login|reply|more from|recent|you may|also read|tags?\b|categor)/i
function isUsefulHeading(text: string, topic: string): boolean {
  const t = text.trim()
  if (t.length < 6 || t.length > 90 || JUNK.test(t)) return false
  const model = topic.toLowerCase().split(/\s+/).filter((w) => w.length > 2)
  const hasModel = model.length > 0 && model.every((w) => t.toLowerCase().includes(w))
  return TOPICAL.test(t) || hasModel
}


/** Pieces of a spec value that can serve as entities / numbers for the writer ("Snapdragon 712", "4500 mAh"...). */
function termsFrom(values: Array<string | undefined>): string[] {
  const out: string[] = []
  for (const v of values) {
    if (!v) continue
    for (const part of v.split(/[,;+·\n]|\s\/\s/)) {
      const t = part.replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim()
      if (t.length >= 2 && t.length <= 40 && !/^(yes|no)$/i.test(t)) out.push(t)
    }
  }
  return Array.from(new Set(out))
}

/** Standard sections, grounded ONLY in the verified specs. Used when competitor pages cannot be read. */
function specGroundedItems(topic: string, raw: Record<string, string>): Array<{ heading: HeadingItem; words: string[] }> {
  const groups: Array<[string, string[]]> = [
    [topic + ' Display and Design', ['Display Type', 'Display Size', 'Resolution', 'Refresh Rate', 'Protection', 'Build', 'Dimensions', 'Weight', 'Colors']],
    [topic + ' Camera', ['Main Camera', 'Selfie Camera', 'Video']],
    [topic + ' Performance and Software', ['Chipset', 'CPU', 'GPU', 'OS', 'RAM', 'Storage']],
    [topic + ' Battery and Charging', ['Battery', 'Charging', 'Wireless Charging']],
    [topic + ' Connectivity and Features', ['Technology', 'WLAN', 'USB', 'NFC', 'SIM', 'Sensors', 'Loudspeaker']],
  ]
  return groups
    .map(([text, keys], i) => ({
      heading: { id: 'spec' + i, level: 'H2' as const, text, originalText: text, occurrences: 1, foundInDomains: [], order: i },
      words: termsFrom(keys.map((k) => raw[k])).slice(0, 14),
    }))
    .filter((g) => g.words.length >= 3)
}

const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y)
  return s[Math.floor(s.length / 2)]
}

/** A price only counts when at least three different sites agree on it. Never a guess. */
function agreedPrice(values: number[]): number | undefined {
  if (values.length < 3) return undefined
  const m = median(values)
  const close = values.filter((v) => Math.abs(v - m) / m <= 0.2)
  return close.length >= 3 ? Math.round(median(close)) : undefined
}

/**
 * The full research pipeline for ONE topic: Google results -> information sites -> headings ->
 * NLP words per heading -> short editorial sections, plus prices that several sites agree on.
 * Used for every new import and for repairing existing posts. Failures never throw: they come
 * back as warnings with an empty result, so a post is never saved with invented text.
 */
export async function researchAndWrite(
  topic: string,
  category: string,
  rawSpecs: Record<string, string>,
  opts: { country?: string; currency?: string; pages?: number } = {}
): Promise<EnrichResult> {
  const warnings: string[] = []
  const country = opts.country || 'Pakistan'
  const currency = (opts.currency || 'PKR').toUpperCase()
  try {
    const provider = await getResearchProvider()
    const found = await provider.search(`${topic} price in ${country}`, { country, maxResults: 20 })
    const seen = new Set<string>()
    const unique = found.filter((r) => r.url && !seen.has(r.url) && seen.add(r.url))
    const info = unique.filter((r) => !isShopResult(r.url, r.domain)).slice(0, opts.pages ?? 8)
    if (info.length === 0) warnings.push('No information pages were found; sections are written from the verified specs only.')

    const pages = await Promise.all(info.map(async (res, idx) => ({ res, idx, ex: await fetchAndExtractPage(res.url, 12000) })))
    const sources: CompetitorSource[] = []
    const localPrices: number[] = []
    for (const { res, idx, ex } of pages) {
      if (ex.status !== 'SUCCESS' || !ex.content || ex.siteType !== 'INFO') continue
      sources.push({
        id: `c${idx + 1}`,
        url: res.url,
        title: ex.content.title || res.title,
        domain: ex.domain || res.domain,
        tier: ex.tier,
        status: ex.status,
        httpStatus: ex.httpStatus,
        siteType: ex.siteType,
        content: ex.content as CompetitorSource['content'],
      })
      for (const p of ex.content.prices || []) {
        const code = (p.currencyCode || '').toUpperCase()
        if (code === currency && p.amount > 0) localPrices.push(p.amount)
      }
    }
    if (sources.length === 0 && info.length > 0) warnings.push('The information pages could not be read (blocked); sections are written from the verified specs only.')

    const tree = extractAndDeduplicateHeadings(sources, topic)
    const nlp = await extractWordsForHeadings(topic, tree)
    if (nlp.warning) warnings.push(nlp.warning)
    const byId = new Map<string, string[]>()
    ;(nlp.results as HeadingWordsExtraction[]).forEach((r) => byId.set(r.headingId, r.words))

    const facts = Object.entries(rawSpecs).slice(0, 30).map(([k, v]) => `${k}: ${v}`).join('\n')
    let items = tree.filter((h) => isUsefulHeading(h.text || '', topic)).slice(0, 8).map((h) => ({ heading: h, words: byId.get(h.id) || [] }))
    if (items.filter((i) => i.words.length >= 3).length < 3) items = [...items, ...specGroundedItems(topic, rawSpecs)]
    const written = await synthesizeAllSections(topic, category, items, facts)
    if (written.warning) warnings.push(written.warning)

    return {
      sections: written.results.map((r) => ({ tag: r.tag, heading: r.heading, content: r.contentHtml })),
      localPrice: agreedPrice(localPrices),
      warnings,
    }
  } catch (e: any) {
    return { sections: [], warnings: [`Research skipped: ${String(e?.message || e).slice(0, 160)}`] }
  }
}
