import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import { getResearchProvider } from '@/lib/research/providers'
import { fetchAndExtractPage } from '@/lib/research/extractor'
import { isShopResult } from '@/lib/research/shop-filter'
import {
  extractAndDeduplicateHeadings,
  extractWordsForHeadings,
  DEFAULT_STRATEGY_PROMPTS,
  CompetitorSource,
} from '@/lib/ai/strategy'
import { deduplicatePrices, detectConflicts } from '@/lib/price/normalizer'
import { sanitizeSellerName } from '@/lib/ai/cleaner'

export const maxDuration = 120

export async function POST(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const {
      topic,
      country = 'Pakistan',
      currency = 'PKR',
      category = 'Mobile Phones',
      depth = 10,
      apiKey,
      prompts = DEFAULT_STRATEGY_PROMPTS,
    } = body

    if (!topic || !topic.trim()) {
      return NextResponse.json({ error: 'Topic / Keyword is required.' }, { status: 400 })
    }

    const cleanTopic = String(topic).trim()
    const wanted = Math.min(Math.max(Number(depth) || 10, 3), 20)
    const warnings: string[] = []

    // 1. Google results for the topic itself (top 10 / top 20)
    let provider
    try {
      provider = await getResearchProvider()
    } catch (e: any) {
      return NextResponse.json({ error: e.message }, { status: 503 })
    }
    const found = await provider.search(cleanTopic, { country, maxResults: Math.min(wanted * 2, 40) })
    if (found.length === 0) {
      return NextResponse.json({ error: 'The search returned no results for this topic.' }, { status: 502 })
    }

    // 2. Information sites first. Shops are not used as content sources; at most 3 are read
    //    and ONLY for their specification table.
    const seen = new Set<string>()
    const unique = found.filter((r) => r.url && !seen.has(r.url) && seen.add(r.url))
    const info = unique.filter((r) => !isShopResult(r.url, r.domain))
    const shops = unique.filter((r) => isShopResult(r.url, r.domain))
    const toRead = [...info.slice(0, wanted), ...shops.slice(0, 3)]
    const skippedShops = shops.map((r) => r.domain)

    // 3. Fetch pages (never invented: unreadable pages are reported as failed)
    const extractedResults = await Promise.all(
      toRead.map(async (res, idx) => ({ res, idx, extracted: await fetchAndExtractPage(res.url, 12000) }))
    )

    const competitorSources: CompetitorSource[] = []
    const allFoundPrices: any[] = []
    for (const { res, extracted, idx } of extractedResults) {
      if (extracted.status !== 'SUCCESS' || !extracted.content) continue
      competitorSources.push({
        id: `comp-${idx + 1}-${Date.now().toString(36)}`,
        url: res.url,
        title: extracted.content.title || res.title,
        domain: extracted.domain || res.domain,
        tier: extracted.tier,
        status: extracted.status,
        httpStatus: extracted.httpStatus,
        siteType: extracted.siteType,
        content: extracted.content as CompetitorSource['content'],
      })
      if (extracted.siteType === 'INFO') {
        allFoundPrices.push(
          ...extracted.content.prices.map((p) => ({
            product: cleanTopic,
            amount: p.amount,
            currencyCode: p.currencyCode || currency,
            seller: sanitizeSellerName(extracted.domain),
            confidence: p.confidence,
            tier: extracted.tier,
          }))
        )
      }
    }

    const infoSources = competitorSources.filter((c) => c.siteType === 'INFO')
    const failed = extractedResults.length - competitorSources.length
    if (failed > 0) warnings.push(failed + ' page(s) could not be read (blocked or timed out) and were skipped.')
    if (infoSources.length === 0) {
      return NextResponse.json(
        { error: 'No review/spec page could be read for this topic. Nothing was made up, so no article was generated.', warnings },
        { status: 422 }
      )
    }
    if (infoSources.length < Math.min(wanted, 5)) {
      warnings.push('Only ' + infoSources.length + ' information pages were readable; the outline may be thin.')
    }

    // 4. Prices and specs
    const normalizedPrices = deduplicatePrices(allFoundPrices).map((p) => ({
      ...p,
      seller: sanitizeSellerName(p.seller || 'Authorized Retail'),
    }))
    const conflicts = detectConflicts(normalizedPrices)

    const aggregatedSpecs: Record<string, string> = {}
    competitorSources.forEach((c) => {
      if (c.content?.specifications) Object.assign(aggregatedSpecs, c.content.specifications)
    })

    // 5. Article outline from the competitors' headings (H2 with its own H3/H4s)
    const headingsTree = extractAndDeduplicateHeadings(infoSources, cleanTopic)

    // 6. NLP words of each heading, from the text under that heading (one AI call)
    const nlp = await extractWordsForHeadings(cleanTopic, headingsTree, apiKey, prompts)
    if (nlp.warning) warnings.push(nlp.warning)

    return NextResponse.json({
      success: true,
      topic: cleanTopic,
      country,
      currency,
      category,
      provider: provider.name,
      competitors: competitorSources,
      skippedShops,
      headingsTree,
      extractedWords: nlp.results,
      normalizedPrices,
      rawSpecs: aggregatedSpecs,
      conflicts,
      warnings,
    })
  } catch (err: any) {
    console.error('[API /api/ai/research] Error:', err)
    return NextResponse.json({ error: err.message || 'Competitor research failed' }, { status: 500 })
  }
}
