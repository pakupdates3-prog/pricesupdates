import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import {
  generateCatchyTitle,
  generateTopicalKeywordClusters,
  synthesizeAllSections,
  DEFAULT_STRATEGY_PROMPTS,
  HeadingItem,
  HeadingWordsExtraction,
  StrategyPrompts,
} from '@/lib/ai/strategy'
import {
  buildSpecsFromRaw,
  generateQuickHighlightsBarHtml,
  generateFullSpecificationTablesHtml,
  normalizeCategorySlug,
  detectProductCategory,
  ProductCategory,
} from '@/lib/ai/specs-builder'
import { sanitizeBrandReferences, sanitizeSellerName } from '@/lib/ai/cleaner'
import { generateProductThumbnail } from '@/lib/media/thumbnail-generator'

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
      headingsTree = [] as HeadingItem[],
      extractedWords = [] as HeadingWordsExtraction[],
      prices = [],
      rawSpecs = {},
      apiKey,
      prompts = DEFAULT_STRATEGY_PROMPTS as StrategyPrompts,
    } = body

    if (!topic || !topic.trim()) {
      return NextResponse.json({ error: 'Topic is required for synthesis.' }, { status: 400 })
    }

    const cleanTopic = topic.trim()
    const resolvedCat: ProductCategory =
      normalizeCategorySlug(category) || detectProductCategory(cleanTopic, category)

    // 1. Generate Catchy, Click-Worthy Title under 50 characters (Prompt 6)
    const catchyTitle = await generateCatchyTitle(cleanTopic, apiKey, prompts)

    // 2. Build Structured Specifications from raw data matching the category
    const structuredSpecs = buildSpecsFromRaw(cleanTopic, rawSpecs, prices, currency, country, resolvedCat)

    // 3. Short editorial sections (2-3 sentences each) for the competitors' headings.
    //    Words come from each heading's own competitor text; written in ONE AI call.
    const wordsByHeading = new Map<string, string[]>()
    ;(extractedWords as HeadingWordsExtraction[]).forEach((hw: HeadingWordsExtraction) => {
      wordsByHeading.set(hw.headingId, hw.words)
      wordsByHeading.set(hw.headingText.toLowerCase().trim(), hw.words)
    })

    const verifiedFacts = Object.entries(rawSpecs as Record<string, string>)
      .slice(0, 30)
      .map(([k, v]) => k + ': ' + v)
      .join('\n')

    const written = await synthesizeAllSections(
      cleanTopic,
      resolvedCat,
      (headingsTree as HeadingItem[])
        .filter((h) => h.text && h.text.trim().length >= 3)
        .map((h) => ({
          heading: h,
          words: wordsByHeading.get(h.id) || wordsByHeading.get(h.text.toLowerCase().trim()) || [],
        })),
      verifiedFacts,
      apiKey,
      prompts
    )
    const warnings: string[] = written.warning ? [written.warning] : []

    const competitorSections = written.results.map((r) => ({
      tag: r.tag,
      heading: r.heading,
      content: r.contentHtml,
    }))

    // They are placed AFTER the specs and price tables (see the article template)
    if (competitorSections.length > 0) {
      structuredSpecs.competitorSections = competitorSections
    }

    // 4. Assemble Article HTML in Category Style:
    // Uses the unified 11 category templates containing:
    // Scoped CSS, Eyebrow, H1 title, Hero, Key feature cards, Compare button,
    // Overview, Specifications tables, 22-country mobile price matrix,
    // Editorial reviews, Pros & Cons, FAQs, Sources, Notice, and Visitor review block.
    const articleHtml = generateFullSpecificationTablesHtml(cleanTopic, structuredSpecs, currency, resolvedCat)

    // 5. Generate Clean Excerpt & SEO Metadata Tailored to the Category
    let excerpt = `Comprehensive price guide, detailed specifications, and buyer's review for ${cleanTopic}.`
    let seoTitle = `${cleanTopic} Price in ${country} & Full Specifications`
    let metaDescription = `Check ${cleanTopic} official price in ${country} (${currency}), full specifications table, camera test, battery endurance, and authorized warranty details.`
    let ogTitle = `${cleanTopic} Price & Detailed Specifications`
    let ogDescription = `Complete specifications, camera features, battery endurance, and verified retail prices for ${cleanTopic}.`

    if (resolvedCat === 'celebrities') {
      excerpt = `Comprehensive ${new Date().getFullYear()} net worth intelligence, annual salary, luxury real estate assets, and career wealth dossier for ${cleanTopic}.`
      seoTitle = `${cleanTopic} Net Worth ${new Date().getFullYear()}, Salary & Financial Wealth Report`
      metaDescription = `Explore ${cleanTopic}'s estimated net worth in USD & PKR/INR, annual earnings, real estate mansions, luxury cars, and source of wealth in ${new Date().getFullYear()}.`
      ogTitle = `${cleanTopic} Net Worth & Financial Assets Profile`
      ogDescription = `Estimated net worth, annual salary, business assets, and complete financial intelligence for ${cleanTopic}.`
    } else if (resolvedCat === 'names') {
      excerpt = `Discover authentic English and Urdu meanings, linguistic origin, lucky number, and Islamic significance for ${cleanTopic}.`
      seoTitle = `${cleanTopic} Name Meaning in English & Urdu, Lucky Number & Origin`
      metaDescription = `Complete Islamic and linguistic guide for ${cleanTopic} including authentic Urdu meaning, Quranic reference, lucky stone, and numerology.`
      ogTitle = `${cleanTopic} Name Meaning & Lucky Elements`
      ogDescription = `Authentic Urdu and English meanings, lucky stone, and Islamic history for ${cleanTopic}.`
    } else if (resolvedCat === 'cars' || resolvedCat === 'bikes') {
      excerpt = `Complete automotive overview, on-road prices, engine displacement, and fuel economy for ${cleanTopic}.`
      seoTitle = `${cleanTopic} Price in Pakistan, Specs, Mileage & Features`
      metaDescription = `Latest ex-factory price, on-road price, fuel mileage, engine specifications, and filer tax details for ${cleanTopic}.`
      ogTitle = `${cleanTopic} Price & Automobile Specifications`
      ogDescription = `Verified ex-factory price, on-road rate, fuel average, and engine specifications for ${cleanTopic}.`
    } else if (resolvedCat === 'laptops') {
      excerpt = `Detailed hardware specifications, benchmark performance, processor, and official retail pricing for ${cleanTopic}.`
      seoTitle = `${cleanTopic} Price in ${country}, Specs & Performance Benchmarks`
      metaDescription = `Check ${cleanTopic} official price, CPU & GPU benchmarks, RAM, SSD storage, display refresh rate, and customs import duty.`
      ogTitle = `${cleanTopic} Laptop Specifications & Price`
      ogDescription = `Official specs, benchmark test, battery endurance, and verified prices for ${cleanTopic}.`
    }

    const seo = {
      seoTitle,
      metaDescription,
      focusKeyword: cleanTopic,
      secondaryKeywords: [
        `${cleanTopic} price in ${country}`,
        `${cleanTopic} specs`,
        `${cleanTopic} specification table`,
        `${cleanTopic} review`,
      ],
      canonicalUrl: '',
      robotsIndex: true,
      robotsFollow: true,
      schemaType: resolvedCat === 'celebrities' ? 'Person' : 'Product',
      ogTitle,
      ogDescription,
    }

    // 7. Generate Category-Tailored Studio Thumbnail
    let thumbnailData: { mediaId: string; url: string } | null = null
    try {
      const thumbSlug = cleanTopic
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
      thumbnailData = await generateProductThumbnail({
        title: cleanTopic,
        slug: `${thumbSlug}-${Date.now().toString(36)}`,
        category: resolvedCat,
        display: structuredSpecs.display,
        camera: structuredSpecs.cameraMain,
        processor: structuredSpecs.processor,
        battery: structuredSpecs.battery,
        pkrPrice: structuredSpecs.priceLocal,
        usdPrice: structuredSpecs.priceUsd,
      })
    } catch (thumbErr) {
      console.warn('[Synthesize] Auto thumbnail generation non-fatal error:', thumbErr)
    }

    return NextResponse.json({
      success: true,
      article: {
        title: cleanTopic, // Clean product title for post title
        catchyTitle,
        content: articleHtml,
        excerpt,
        seo,
        featuredImageId: thumbnailData?.mediaId || null,
        thumbnailUrl: thumbnailData?.url || null,
        structuredSpecs,
        globalPrices: structuredSpecs.globalPrices,
      },
      warnings,
      editorialSectionCount: competitorSections.length,
      // no made-up "originality / AI-detect" scores: nothing here measures them
      qualityChecks: null,
    })
  } catch (err: any) {
    console.error('[API /api/ai/synthesize] Error:', err)
    return NextResponse.json({ error: err.message || 'Article synthesis failed' }, { status: 500 })
  }
}
