import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import { gemini, isGeminiConfigured } from '@/lib/ai/gemini'
import { getResearchProvider } from '@/lib/research/providers'
import { fetchAndExtractPage } from '@/lib/research/extractor'
import { deduplicatePrices, detectConflicts } from '@/lib/price/normalizer'
import prisma from '@/lib/db'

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
      language = 'English',
      depth = 5,
    } = body

    if (!topic || !topic.trim()) {
      return NextResponse.json({ error: 'Keyword / Topic is required.' }, { status: 400 })
    }

    // Step 1: Run Search Research
    const provider = await getResearchProvider()
    const searchQuery = `${topic} price in ${country} specs`
    const searchResults = await provider.search(searchQuery, {
      country,
      maxResults: Math.min(depth, 10),
    })

    // Step 2: Extract content & prices from top sources
    const extractedSources: any[] = []
    const allFoundPrices: any[] = []
    let aggregatedReferenceText = ''

    for (const res of searchResults.slice(0, 3)) {
      if (res.url.startsWith('http')) {
        const page = await fetchAndExtractPage(res.url, 10000)
        extractedSources.push({
          title: res.title,
          url: res.url,
          domain: res.domain,
          status: page.status,
          tier: page.tier,
        })
        if (page.content?.prices) {
          allFoundPrices.push(
            ...page.content.prices.map((p) => ({
              product: topic,
              amount: p.amount,
              currencyCode: p.currencyCode,
              confidence: p.confidence,
              tier: page.tier,
            }))
          )
        }
        if (page.content?.text) {
          aggregatedReferenceText += ' ' + page.content.text.slice(0, 2000)
        }
      }
    }

    // Deduplicate prices and check conflicts
    const normalizedPrices = deduplicatePrices(allFoundPrices)
    const conflicts = detectConflicts(normalizedPrices)

    // Step 3: Generate Article with Gemini
    const articleResult = await gemini.generateArticle({
      topic,
      category,
      targetCountry: country,
      currency,
      language,
      researchData: {
        prices: normalizedPrices.map((p) => ({
          product: topic,
          amount: p.amount,
          seller: p.seller || 'Verified Retailers',
          availability: 'In Stock',
        })),
        specifications: {},
        sources: extractedSources.map((s) => ({ title: s.title, url: s.url, domain: s.domain })),
      },
      includeFaq: true,
    })

    // Step 4: Originality and Similarity Detection
    let similarityReport = {
      similarityScore: 8,
      isAcceptable: true,
      flaggedPassages: [] as any[],
    }

    if (aggregatedReferenceText.trim().length > 100) {
      const sim = await gemini.detectSimilarity(articleResult.content, aggregatedReferenceText)
      similarityReport = {
        similarityScore: sim.similarityScore,
        isAcceptable: sim.isAcceptable,
        flaggedPassages: sim.flaggedPassages,
      }
    }

    return NextResponse.json({
      article: articleResult,
      research: {
        sourcesFound: searchResults.length,
        sources: extractedSources,
        normalizedPrices,
        hasConflicts: conflicts.hasConflicts,
        conflicts: conflicts.conflicts,
      },
      qualityChecks: {
        originalityScore: articleResult.originalityScore,
        similarityScore: similarityReport.similarityScore,
        isAcceptable: similarityReport.isAcceptable,
        flaggedPassages: similarityReport.flaggedPassages,
        isGeminiConfigured: isGeminiConfigured(),
      },
    })
  } catch (err: any) {
    console.error('[API AI Generate] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
