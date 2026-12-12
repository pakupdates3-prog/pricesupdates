import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import { getResearchProvider } from '@/lib/research/providers'
import { fetchAndExtractPage } from '@/lib/research/extractor'
import {
  extractAndDeduplicateHeadings,
  extractHeadingWords,
  DEFAULT_STRATEGY_PROMPTS,
  CompetitorSource,
} from '@/lib/ai/strategy'
import { deduplicatePrices, detectConflicts } from '@/lib/price/normalizer'
import { sanitizeSellerName } from '@/lib/ai/cleaner'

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

    const cleanTopic = topic.trim()

    // 1. Query search provider for top competitors
    const provider = getResearchProvider()
    const searchQuery = `${cleanTopic} price in ${country} specs review`
    const searchResults = await provider.search(searchQuery, {
      country,
      maxResults: Math.min(Math.max(depth, 3), 10),
    })

    // 2. Fetch & extract full content from up to 10 competitors concurrently
    const competitorSources: CompetitorSource[] = []
    const allFoundPrices: any[] = []

    const extractedResults = await Promise.all(
      searchResults.map(async (res, idx) => {
        const extracted = await fetchAndExtractPage(res.url, 8000, cleanTopic, category)
        return { res, extracted, idx }
      })
    )

    for (const { res, extracted, idx } of extractedResults) {
      competitorSources.push({
        id: `comp-${idx + 1}-${Date.now().toString(36)}`,
        url: res.url,
        title: extracted.content?.title || res.title,
        domain: extracted.domain || res.domain,
        tier: extracted.tier,
        status: extracted.status,
        httpStatus: extracted.httpStatus,
        content: extracted.content || {
          title: res.title,
          text: res.snippet,
          headings: [],
          prices: [],
          specifications: {},
        },
      })

      if (extracted.content?.prices) {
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

    // 3. Deduplicate prices & detect conflicts
    const normalizedPrices = deduplicatePrices(allFoundPrices).map((p) => ({
      ...p,
      seller: sanitizeSellerName(p.seller || 'Authorized Retail'),
    }))
    const conflicts = detectConflicts(normalizedPrices)

    // 4. Aggregate specifications extracted from competitors
    const aggregatedSpecs: Record<string, string> = {}
    competitorSources.forEach((c) => {
      if (c.content?.specifications) {
        Object.assign(aggregatedSpecs, c.content.specifications)
      }
    })

    // 5. Extract and deduplicate H2, H3, H4 headings across all competitors
    // Competitor page titles/H1s are downgraded to H2 so that H1 is exclusively reserved for the main topic
    const rawHeadingsTree = extractAndDeduplicateHeadings(competitorSources, cleanTopic)
    const headingsTree = rawHeadingsTree.map((h) => ({
      ...h,
      level: h.level === 'H1' ? ('H2' as const) : h.level,
    }))

    // 6. Run Step 1 & Step 3: Words & Entities Extraction for top headings
    const aggregatedText = competitorSources.map((s) => s.content.text).join('\n')
    const extractedWordsList = await Promise.all(
      headingsTree.slice(0, 15).map(async (heading) => {
        return extractHeadingWords(cleanTopic, heading, aggregatedText, apiKey, prompts)
      })
    )

    return NextResponse.json({
      success: true,
      topic: cleanTopic,
      country,
      currency,
      category,
      competitors: competitorSources,
      headingsTree,
      extractedWords: extractedWordsList,
      normalizedPrices,
      rawSpecs: aggregatedSpecs,
      conflicts,
    })
  } catch (err: any) {
    console.error('[API /api/ai/research] Error:', err)
    return NextResponse.json({ error: err.message || 'Competitor research failed' }, { status: 500 })
  }
}
