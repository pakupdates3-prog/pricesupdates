import path from 'path'
import { optimizeAndConvertToWebp } from '@/lib/media/image-processor'
import { persistUpload } from '@/lib/media/storage'
import { requireStaff } from '@/lib/require-admin'
import { autoCompareForPost } from '@/lib/compare/generate'
import { NextResponse } from 'next/server'
import axios from 'axios'
import * as cheerio from 'cheerio'
import prisma from '@/lib/db'
import { isSafeUrl } from '@/lib/research/extractor'
import {
  ProductCategory,
  detectProductCategory,
  buildSpecsFromRaw,
  generateQuickHighlightsBarHtml,
  generateFullSpecificationTablesHtml,
} from '@/lib/ai/specs-builder'
import {
  extractCompetitorHeadingsAndContent,
  CompetitorSection,
} from '@/lib/research/competitor-summarizer'
import { crawlAndExtractProduct } from '@/lib/research/universal-search'
import { generateAndStoreDeviceImage } from '@/lib/media/ai-image'
import { generateStudioThumbnail, fetchDevicePhotosAndConvertToWebp } from '@/lib/media/thumbnail-generator'
import { saveRealPhoto } from '@/lib/media/device-photo'
import { createSlug } from '@/lib/utils'
import { parseGsmarenaSpecs, normalizeGsmarenaSpecs, countRealSpecs } from '@/lib/specs/gsmarena'
import { fetchLaptopSpecs, countRealLaptopSpecs } from '@/lib/specs/laptop'
import { gsmGet, gsmCooldownLeftMs, gsmCooldownText } from '@/lib/specs/gsm-guard'
import { researchAndWrite } from '@/lib/ai/enrich'
import { mergeMissingSpecs, mergeEditorialAndPrice, hasLegacyFabrication } from '@/lib/specs/merge'
import { checkIsDuplicate, recordDuplicateNotification, normalizeTitleForComparison } from '@/lib/content/duplicate-detector'
import { extractLocalEntitiesAndWords } from '@/lib/ai/strategy'

function deduplicateString(val: string): string {
  if (!val) return ''
  let clean = val.replace(/\s+/g, ' ').trim()
  clean = clean.replace(/\b(\w+)\s+\1\b/gi, '$1')
  return clean
}

/**
 * Ensures the title is strictly the product/model name only.
 * Strips all marketing, category, and price suffixes.
 * E.g. "Infinix Hot 30 Play NFC Price in Pakistan & Specs" -> "Infinix Hot 30 Play NFC"
 * E.g. "MacBook Pro M3 Max Price in Pakistan Specs Review" -> "MacBook Pro M3 Max"
 */
const BRAND_ALIASES: Record<string, string> = {
  iphone: 'Apple', ipad: 'Apple', macbook: 'Apple', imac: 'Apple', airpods: 'Apple', galaxy: 'Samsung',
  redmi: 'Xiaomi', poco: 'Xiaomi', mi: 'Xiaomi', pixel: 'Google', rog: 'Asus', zenbook: 'Asus', vivobook: 'Asus',
  legion: 'Lenovo', thinkpad: 'Lenovo', ideapad: 'Lenovo', pavilion: 'HP', omen: 'HP', xps: 'Dell', inspiron: 'Dell',
  alienware: 'Dell', predator: 'Acer', nitro: 'Acer', aspire: 'Acer', hot: 'Infinix', note: 'Infinix', spark: 'Tecno',
  camon: 'Tecno', pova: 'Tecno', nord: 'OnePlus', reno: 'Oppo', find: 'Oppo', magic: 'Honor', nova: 'Huawei',
}

/** First word of a product title is almost always the brand; a few model-lines are mapped to their brand. */
// Phones: only a real brand may become a "Mobile Phones > Brand" sub-category. A model name such as "Y600" or "S60"
// is never a brand (it used to create junk sub-categories); the post then simply stays in Mobile Phones.
const PHONE_BRANDS = new Set(['apple', 'samsung', 'xiaomi', 'oppo', 'vivo', 'realme', 'infinix', 'tecno', 'itel', 'huawei', 'honor', 'oneplus', 'google', 'motorola', 'nokia', 'sony', 'nothing', 'lenovo', 'zte', 'qmobile', 'sparx', 'dcode', 'htc', 'lg', 'meizu', 'microsoft', 'alcatel', 'blackberry', 'haier', 'gfive', 'gright', 'calme', 'voice', 'telenor', 'mobilink', 'asus', 'tcl', 'hmd', 'nubia', 'sharp', 'panasonic', 'iqoo', 'cat', 'umidigi', 'blackview', 'doogee', 'ulefone', 'oukitel', 'cubot', 'tecno', 'wiko', 'bq', 'archos', 'energizer', 'fairphone', 'xor', 'inovo', 'rivo', 'g-five', 'sico', 'ptcl', 'zong', 'jazz'])
function detectBrandName(title: string, phones = false): string {
  const first = (title || '').trim().split(/\s+/)[0]?.replace(/[^A-Za-z0-9+]/g, '') || ''
  if (first.length < 2) return ''
  const mapped = BRAND_ALIASES[first.toLowerCase()]
  if (phones) {
    // model-only titles of Vivo phones ("Y600", "X300 FE", "S60", "X Fold6") belong to Vivo
    if (/^(y|x|s|t|v)\s?\d|^x\s?(fold|flip)/i.test((title || '').trim())) return 'Vivo'
    const b = mapped || first
    return PHONE_BRANDS.has(b.toLowerCase()) ? b.charAt(0).toUpperCase() + b.slice(1) : ''
  }
  if (mapped) return mapped
  return first.charAt(0).toUpperCase() + first.slice(1)
}

function cleanModelNameOnly(rawTitle: string): string {
  if (!rawTitle) return ''
  let clean = rawTitle
    .replace(
      /(?:Price\s+in\s+Pakistan|Price\s*&\s*Specs|Price\s+and\s+Specifications|Full\s+(?:phone|laptop|car|bike)\s+specifications|Specifications|Full\s+Specs|Official\s+Price|PTA\s+Tax|Review|Overview|Net\s+Worth\s+202[0-9]|Net\s+Worth|Annual\s+Salary|Biography|Age\s+Height|Meaning\s+in\s+Urdu|Baby\s+Name\s+Meaning).*/gi,
      ''
    )
    .replace(/[-|–—:]\s*(?:Price|Specs|Review|Pakistani|Official|Net\s+Worth|Salary|Biography|Meaning).*/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  return clean || rawTitle.trim()
}

/**
 * Detects Country and City hierarchy from product title, attributes, and scraped content.
 * Automatically maps cities to their parent country for Restaurants, Hotels & Hostels.
 */
function detectLocationHierarchy(title: string, specs: any, content: string): { country: string; city: string } {
  const combined = `${title} ${specs.city || ''} ${specs.country || ''} ${specs.address || ''} ${specs.hotelCityLocation || ''} ${specs.restaurantLocation || ''} ${content.slice(0, 2000)}`.toLowerCase()

  const cityCountryMap: Record<string, { city: string; country: string }> = {
    karachi: { city: 'Karachi', country: 'Pakistan' },
    lahore: { city: 'Lahore', country: 'Pakistan' },
    islamabad: { city: 'Islamabad', country: 'Pakistan' },
    rawalpindi: { city: 'Rawalpindi', country: 'Pakistan' },
    faisalabad: { city: 'Faisalabad', country: 'Pakistan' },
    multan: { city: 'Multan', country: 'Pakistan' },
    peshawar: { city: 'Peshawar', country: 'Pakistan' },
    quetta: { city: 'Quetta', country: 'Pakistan' },
    gujranwala: { city: 'Gujranwala', country: 'Pakistan' },
    sialkot: { city: 'Sialkot', country: 'Pakistan' },
    hyderabad: { city: 'Hyderabad', country: 'Pakistan' },
    murree: { city: 'Murree', country: 'Pakistan' },
    swat: { city: 'Swat', country: 'Pakistan' },
    hunza: { city: 'Hunza', country: 'Pakistan' },
    gwadar: { city: 'Gwadar', country: 'Pakistan' },
    dubai: { city: 'Dubai', country: 'United Arab Emirates' },
    'abu dhabi': { city: 'Abu Dhabi', country: 'United Arab Emirates' },
    sharjah: { city: 'Sharjah', country: 'United Arab Emirates' },
    ajman: { city: 'Ajman', country: 'United Arab Emirates' },
    riyadh: { city: 'Riyadh', country: 'Saudi Arabia' },
    jeddah: { city: 'Jeddah', country: 'Saudi Arabia' },
    makkah: { city: 'Makkah', country: 'Saudi Arabia' },
    madinah: { city: 'Madinah', country: 'Saudi Arabia' },
    london: { city: 'London', country: 'United Kingdom' },
    manchester: { city: 'Manchester', country: 'United Kingdom' },
    birmingham: { city: 'Birmingham', country: 'United Kingdom' },
    'new york': { city: 'New York', country: 'United States' },
    'los angeles': { city: 'Los Angeles', country: 'United States' },
    chicago: { city: 'Chicago', country: 'United States' },
    miami: { city: 'Miami', country: 'United States' },
    mumbai: { city: 'Mumbai', country: 'India' },
    delhi: { city: 'Delhi', country: 'India' },
    bangalore: { city: 'Bangalore', country: 'India' },
    istanbul: { city: 'Istanbul', country: 'Turkey' },
    antalya: { city: 'Antalya', country: 'Turkey' },
    toronto: { city: 'Toronto', country: 'Canada' },
    vancouver: { city: 'Vancouver', country: 'Canada' },
  }

  for (const [key, loc] of Object.entries(cityCountryMap)) {
    if (combined.includes(key)) {
      return loc
    }
  }

  if (combined.includes('uae') || combined.includes('emirates')) {
    return { country: 'United Arab Emirates', city: 'Dubai' }
  }
  if (combined.includes('saudi') || combined.includes('ksa') || combined.includes('riyal')) {
    return { country: 'Saudi Arabia', city: 'Riyadh' }
  }
  if (combined.includes('uk') || combined.includes('britain') || combined.includes('london')) {
    return { country: 'United Kingdom', city: 'London' }
  }
  if (combined.includes('usa') || combined.includes('america')) {
    return { country: 'United States', city: 'New York' }
  }

  return { country: 'Pakistan', city: 'Karachi' }
}

export async function POST(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response


  try {
    const body = await req.json()
    const {
      modelName,
      specUrl,
      imageUrl,
      category: explicitCategory,
      status = 'DRAFT',
      saveToDb = true,
    } = body

    if (!modelName && !specUrl) {
      return NextResponse.json({ error: 'modelName or specUrl is required' }, { status: 400 })
    }

    const providedSpecs: Record<string, string> | null =
      body.specs && typeof body.specs === 'object' && !Array.isArray(body.specs)
        ? Object.fromEntries(
            Object.entries(body.specs as Record<string, unknown>)
              .map(([k, v]) => [String(k).slice(0, 60), String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 600)])
              .filter(([, v]) => v)
          )
        : null

    const extraRows: { label: string; value: string }[] = Array.isArray(body.extraRows)
      ? body.extraRows
          .map((r: any) => ({ label: String(r?.label ?? '').replace(/\s+/g, ' ').trim().slice(0, 60), value: String(r?.value ?? '').replace(/\s+/g, ' ').trim().slice(0, 400) }))
          .filter((r: { label: string; value: string }) => r.label && r.value)
          .slice(0, 120)
      : []

    const cleanModelName = cleanModelNameOnly(modelName || '') || 'Product'
    const category: ProductCategory = detectProductCategory(cleanModelName, explicitCategory)

    // =========================================================================
    // DUPLICATE PROTECTION GUARD
    // Checks if a model already exists (by slug, exact title, or high similarity).
    // Prevents duplicate post clutter across Mobile, Generators, Solar, Cars, etc.
    // =========================================================================
    const { forceOverwrite = false, sourceMode = 'SINGLE' } = body
    let dupExisting: { id: string; title: string; slug: string; status: string } | null = null
    if (!forceOverwrite) {
      const dupCheck = await checkIsDuplicate(cleanModelName)
      if (dupCheck.isDuplicate && dupCheck.existingPost && body.mergeDuplicates !== false) {
        // Merge mode (default): analyse the new data and add what the existing post is missing
        dupExisting = dupCheck.existingPost
        await recordDuplicateNotification(cleanModelName, dupCheck.existingPost, sourceMode)
      } else if (dupCheck.isDuplicate && dupCheck.existingPost) {
        await recordDuplicateNotification(cleanModelName, dupCheck.existingPost, sourceMode)
        return NextResponse.json({
          success: false,
          isDuplicate: true,
          reason: dupCheck.reason,
          similarity: dupCheck.similarity,
          existingPost: dupCheck.existingPost,
          message: `Model "${cleanModelName}" already exists on your website (${dupCheck.existingPost.title}). Import was safely blocked to prevent duplicate content.`,
        })
      }
    }

    let targetUrl = specUrl
    const rawSpecs: Record<string, string> = {}
    let scrapedImage = imageUrl || ''
    let scrapedTitle = cleanModelName
    let competitorSections: CompetitorSection[] = []

    // If non-mobile or if user entered a custom product (laptop, battery, car, etc.),
    // run universal search across Google top 10 / top 20
    if (category === 'laptops' && providedSpecs) {
      // the Laptop Import page already read the real specs from a laptop page
      Object.assign(rawSpecs, providedSpecs)
    } else if (category === 'laptops') {
      const lp =await fetchLaptopSpecs(cleanModelName, specUrl || undefined)
      Object.assign(rawSpecs, lp.specs)
      if (countRealLaptopSpecs(rawSpecs) < 4) {
        return NextResponse.json(
          { success: false, error: `No real specifications could be read for "${cleanModelName}" (${lp.warnings[0] || 'pages blocked or model not found'}). Nothing was saved.` },
          { status: 422 }
        )
      }
    } else if (!providedSpecs && (category !== 'mobile-phones' || !targetUrl)) {
      const extracted = await crawlAndExtractProduct(cleanModelName, category, targetUrl)
      Object.assign(rawSpecs, extracted.rawSpecs)
      if (extracted.imageUrl && !scrapedImage) scrapedImage = extracted.imageUrl
      if (extracted.competitorSections.length > 0) {
        competitorSections = extracted.competitorSections
      }
    }

    // Specs supplied by the caller (CSV / dataset import): used as they are, no website is contacted
    if (category === 'mobile-phones' && providedSpecs) {
      Object.assign(rawSpecs, providedSpecs)
      if (rawSpecs['Internal'] && !rawSpecs['Storage']) rawSpecs['Storage'] = rawSpecs['Internal']
      if (rawSpecs['Chipset'] && !rawSpecs['Processor']) rawSpecs['Processor'] = rawSpecs['Chipset']
    } else if (category === 'mobile-phones') {
      if (!targetUrl) {
        try {
          const searchUrl = `https://www.gsmarena.com/res.php3?sSearch=${encodeURIComponent(cleanModelName)}`
          const searchRes = await gsmGet(searchUrl, {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            },
            timeout: 10000,
          })
          const $s = cheerio.load(searchRes.data)
          const firstMatch = $s('.makers ul li a').first().attr('href')
          if (firstMatch) {
            targetUrl = firstMatch.startsWith('http')
              ? firstMatch
              : `https://www.gsmarena.com/${firstMatch}`
          }
        } catch {}
      }

      if (targetUrl && isSafeUrl(targetUrl)) {
        try {
          const pageRes = await gsmGet(targetUrl, {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
              Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            },
            timeout: 15000,
          })
          const $ = cheerio.load(pageRes.data)

          const h1Title = $('h1.specs-phone-name-title, h1.page-title, h1').first().text().trim()
          if (h1Title) {
            const cleanedH1 = cleanModelNameOnly(deduplicateString(h1Title))
            if (cleanedH1) scrapedTitle = cleanedH1
          }

          const photoSrc =
            $('.specs-photo-main img').attr('src') ||
            $('.single-product-image img, .featured-image img, [class*="product-image"] img').attr('src')

          if (photoSrc && !photoSrc.includes('icon.png') && !photoSrc.includes('logo')) {
            scrapedImage = photoSrc
          }

          // Real, section-aware parse of the GSMArena tables (nothing is guessed or defaulted)
          const parsed = normalizeGsmarenaSpecs(parseGsmarenaSpecs($))
          if (countRealSpecs(parsed) < 3) {
            throw new Error('The source page returned no specification tables (blocked or wrong page); nothing was saved.')
          }
          Object.assign(rawSpecs, parsed)

          if (rawSpecs['Internal']) rawSpecs['Storage'] = rawSpecs['Internal']
          if (rawSpecs['OS']) rawSpecs['OS'] = deduplicateString(rawSpecs['OS'])
          if (rawSpecs['Sensors']) rawSpecs['Sensors'] = deduplicateString(rawSpecs['Sensors'])
          if (rawSpecs['Charging']) rawSpecs['Charging'] = deduplicateString(rawSpecs['Charging'])
          if (rawSpecs['Chipset']) rawSpecs['Processor'] = deduplicateString(rawSpecs['Chipset'])
          if (rawSpecs['Price in Pakistan']) rawSpecs['Price'] = deduplicateString(rawSpecs['Price in Pakistan'])

          const priceText = (rawSpecs['Price'] || '') + ' ' + (rawSpecs['Pricing'] || '')
          const usdMatch = priceText.match(/(?:USD|\$)\s*([\d,]+(?:\.\d+)?)/i)
          if (usdMatch) {
            const val = parseFloat(usdMatch[1].replace(/,/g, ''))
            if (val > 25 && val < 5000) rawSpecs['Price USD'] = `$${val}`
          }

          const extractedHeadings = extractCompetitorHeadingsAndContent(pageRes.data, scrapedTitle)
          if (extractedHeadings.length > 0) competitorSections = extractedHeadings
        } catch (err: any) {
          console.warn(`Scraping warning for ${targetUrl}:`, err.message)
        }
      }
    }

    if (category === 'mobile-phones' && countRealSpecs(rawSpecs) < 3) {
      if (gsmCooldownLeftMs() > 0) {
        return NextResponse.json(
          { success: false, cooldown: true, error: `GSMArena asked us to wait (about ${gsmCooldownText()} left). Nothing was saved. Import from a CSV file meanwhile, or try again later.` },
          { status: 429 }
        )
      }
      return NextResponse.json(
        { success: false, error: `No real specifications could be read for "${cleanModelName}" (source blocked or model not found). Nothing was saved.` },
        { status: 422 }
      )
    }

    // Full research pipeline (web research -> NLP words per heading -> short editorial sections, and prices
    // that several sites agree on). Runs for every import, and for repairs of existing posts.
    let researchWarnings: string[] = []
    if (category !== 'celebrities' && body.research !== false) {
      const r = await researchAndWrite(scrapedTitle, category, rawSpecs)
      researchWarnings = r.warnings
      if (r.sections.length > 0) competitorSections = r.sections
      if (r.localPrice && !rawSpecs['Price in Pakistan']) rawSpecs['Price in Pakistan'] = `PKR ${r.localPrice.toLocaleString('en-US')}`
    }

    // Deduplicate and assemble canonical specifications for the specific category
    const canonicalSpecs = buildSpecsFromRaw(scrapedTitle, rawSpecs, [], 'PKR', 'Pakistan', category)
    canonicalSpecs.competitorSections = competitorSections

    // Extract NLP Semantic Entities & Contextual Keywords
    const nlpContext = `${scrapedTitle} ${Object.entries(rawSpecs).map(([k, v]) => `${k} ${v}`).join(' ')} ${competitorSections.map(s => `${s.heading} ${s.content}`).join(' ')}`
    const nlpWords = extractLocalEntitiesAndWords(nlpContext, scrapedTitle)
    canonicalSpecs.nlpKeywords = nlpWords

    const nlpClusterHtml = nlpWords && nlpWords.length > 0 ? `
<section class="my-6 p-4 rounded-2xl border border-primary/20 bg-primary/5 space-y-3">
  <h2 class="text-sm font-bold text-foreground">Related searches</h2>
  <div class="flex flex-wrap gap-1.5">
    ${nlpWords.slice(0, 32).map(w => `<span class="px-2 py-0.5 rounded-md bg-background border text-[11px] font-medium text-foreground">${String(w).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string))}</span>`).join('')}
  </div>
</section>` : ''

    // Generate category-specific standard components using unified 11 category templates
    let tablesHtml = generateFullSpecificationTablesHtml(scrapedTitle, canonicalSpecs, 'PKR', category)

    // More specifications: rows the other sites had that the standard tables do not show
    if (extraRows.length && tablesHtml.includes('id="specifications"')) {
      const flat = (t: string) => t.toLowerCase().replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/[^a-z0-9]+/g, '')
      const have = flat(tablesHtml)
      const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string))
      const rows = extraRows.filter((r) => {
        const v = flat(r.value)
        return v.length < 4 ? !have.includes(flat(r.label) + v) : !have.includes(v)
      })
      if (rows.length) {
        const grp = `<div class="spec-group"><h3>More specifications</h3><table class="spec-table" aria-label="More specifications"><tbody>${rows.map((r) => `<tr><th scope="row">${esc(r.label)}</th><td>${esc(r.value)}</td></tr>`).join('')}</tbody></table></div>`
        const at = tablesHtml.indexOf('</section>', tablesHtml.indexOf('id="specifications"'))
        if (at > 0) tablesHtml = tablesHtml.slice(0, at) + grp + tablesHtml.slice(at)
      }
    }

    // Generate or attach official studio thumbnail & multi-angle WebP device photos
    // User constraint: Celebrities MUST NOT have photos/images (strictly financial/career intelligence)
    let thumbnailResult: any = null
    const dupOld = dupExisting
      ? await prisma.post.findUnique({
          where: { id: dupExisting.id },
          select: { id: true, title: true, content: true, excerpt: true, status: true, featuredImageId: true },
        })
      : null
    // An existing post that already has a featured image keeps it (no new image work)
    if (category !== 'celebrities' && !(dupOld && dupOld.featuredImageId)) {
      try {
        let hasRealPhoto = !!scrapedImage
        // phones and laptops show their real photo only: nothing drawn or generated
        const isDevice = category === 'mobile-phones' || category === 'laptops'
        let realPhoto: { mediaId: string; url: string } | null = null
        if (category === 'mobile-phones' || category === 'laptops') {
          const devicePhotos = await fetchDevicePhotosAndConvertToWebp(
            scrapedTitle,
            createSlug(scrapedTitle),
            category,
            scrapedImage
          )
          if (devicePhotos.hasRealPhotos) {
            realPhoto = await saveRealPhoto(devicePhotos.frontUrl, createSlug(scrapedTitle), scrapedTitle, __auth.userId)
          }
          if (devicePhotos.frontUrl) {
            hasRealPhoto = true
            tablesHtml = tablesHtml.replace(/assets\/phone\.png/g, devicePhotos.frontUrl)
            tablesHtml = tablesHtml.replace(/assets\/laptop\.png/g, devicePhotos.frontUrl)
          }
        }

        const categoryLabel =
          category === 'laptops'
            ? 'Laptops'
            : category === 'batteries'
              ? 'Batteries'
              : category === 'cars'
                ? 'Cars'
                : category === 'bikes'
                  ? 'Bikes'
                  : category === 'water-pumps'
                    ? 'Water Pumps'
                    : category === 'solar-power'
                      ? 'Solar Power'
                      : category === 'names'
                        ? 'Names'
                        : category === 'hotels'
                          ? 'Hotels'
                          : category === 'restaurants'
                            ? 'Restaurants'
                            : 'Mobile Phones'

        // No real photo of this model could be found: generate an illustration of the same model with AI
        // (needs an image-capable Gemini key; on any failure the studio card below is used instead).
        let aiImage: { mediaId: string; url: string } | null = null
        if (!hasRealPhoto && (category === 'mobile-phones' || category === 'laptops')) {
          try {
            aiImage = await generateAndStoreDeviceImage(scrapedTitle, createSlug(scrapedTitle), {
              category,
              colors: canonicalSpecs.colors,
              userId: __auth.userId,
            })
          } catch (aiErr: any) {
            console.warn('AI image skipped:', String(aiErr.message).slice(0, 120))
          }
        }

        thumbnailResult = isDevice ? realPhoto : aiImage || await generateStudioThumbnail({
          title: scrapedTitle,
          slug: createSlug(scrapedTitle),
          category: categoryLabel,
          display: canonicalSpecs.display || canonicalSpecs.powerHpWatts,
          camera: canonicalSpecs.cameraMain || canonicalSpecs.engineCapacity,
          processor: canonicalSpecs.processor || canonicalSpecs.batteryCapacityAh,
          battery: canonicalSpecs.battery || canonicalSpecs.nominalVoltage,
          pkrPrice: canonicalSpecs.priceLocal,
          usdPrice: canonicalSpecs.priceUsd,
          deviceImageUrl: scrapedImage,
        })
        // Never hotlink an outside picture: download it once and store it as WebP on our own server
        let localScraped = ''
        if (!thumbnailResult?.url && scrapedImage && /^https?:\/\//i.test(scrapedImage) && isSafeUrl(scrapedImage)) {
          try {
            const imgRes = await axios.get(scrapedImage, { responseType: 'arraybuffer', timeout: 15000, headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36' } })
            const opt = await optimizeAndConvertToWebp(Buffer.from(imgRes.data), 'device.jpg', { quality: 85, maxWidth: 1200 })
            const slugBase = createSlug(scrapedTitle)
            const fname = `${slugBase}-src.webp`
            await persistUpload(path.join(process.cwd(), 'public', 'uploads', 'devices', fname), opt.buffer)
            localScraped = `/uploads/devices/${fname}`
          } catch (convErr: any) {
            console.warn('Source image WebP conversion skipped:', convErr.message)
          }
        }
        if (thumbnailResult?.url || localScraped) {
          const finalImg = thumbnailResult?.url || localScraped
          tablesHtml = tablesHtml.replace(/\/assets\/(?:phone|laptop|car|bike|food|hotel|battery|solar|pump)\.png/g, finalImg)
          tablesHtml = tablesHtml.replace(/assets\/(?:phone|laptop|car|bike|food|hotel|battery|solar|pump)\.png/g, finalImg)
        }
      } catch (thumbErr: any) {
        console.warn('Thumbnail generation notice:', thumbErr.message)
      }
    }

    // A picture slot that never got a real image is removed instead of leaving an empty/placeholder src
    tablesHtml = tablesHtml.replace(/<figure class="product-art">\s*<img[^>]*src="(?:\/?assets\/[^"]*|)"[^>]*>\s*<\/figure>/gi, '')

    // Full standardized content body (Category Template + the keyword cluster, shown under a neutral heading)
    const fullContentHtml = `
${tablesHtml}

${nlpClusterHtml}
`.trim()

    // =====================================================================
    // DUPLICATE MERGE: the model already exists (draft or published). Instead of skipping it we
    // compare with the freshly fetched data and add what the old post is missing.
    // =====================================================================
    if (dupOld && normalizeTitleForComparison(scrapedTitle) !== normalizeTitleForComparison(dupOld.title)) {
      // The source page belongs to a different model: never merge its data into this post
      return NextResponse.json({
        success: false,
        isDuplicate: true,
        existingPost: dupExisting,
        error: `Source page is "${scrapedTitle}", not "${dupOld.title}"; the existing post was left unchanged.`,
      }, { status: 409 })
    }
    if (dupOld) {
      let mode: 'none' | 'merged' | 'regenerated' = 'none'
      let nextContent = dupOld.content
      let added: string[] = []
      if (hasLegacyFabrication(dupOld.content) && dupOld.status !== 'PUBLISHED') {
        nextContent = fullContentHtml
        mode = 'regenerated'
      } else {
        const m = mergeMissingSpecs(dupOld.content, fullContentHtml)
        const e = mergeEditorialAndPrice(m.html, fullContentHtml)
        added = [...m.added, ...m.filled, ...e.added]
        if (added.length) {
          nextContent = e.html
          mode = 'merged'
        }
      }
      const needsImage = !dupOld.featuredImageId && !!thumbnailResult?.mediaId
      if (saveToDb && (mode !== 'none' || needsImage)) {
        if (mode !== 'none') {
          await prisma.postRevision.create({
            data: {
              postId: dupOld.id,
              title: dupOld.title,
              content: dupOld.content,
              excerpt: dupOld.excerpt,
              authorId: __auth.userId,
              note: mode === 'regenerated' ? 'Before regenerating from real source data' : 'Before adding missing specs from a duplicate import',
            },
          })
        }
        await prisma.post.update({
          where: { id: dupOld.id },
          data: {
            ...(mode !== 'none' ? { content: nextContent } : {}),
            ...(needsImage ? { featuredImageId: thumbnailResult.mediaId } : {}),
            updatedAt: new Date(),
          },
        })
      }
      return NextResponse.json({
        success: true,
        isDuplicate: true,
        title: dupOld.title,
        existingPost: dupExisting,
        merged: { mode, added, count: added.length, imageAdded: needsImage, research: researchWarnings },
        message:
          mode === 'regenerated'
            ? `"${dupOld.title}" already existed with template/placeholder data; it was rebuilt from the real source specs (status unchanged).`
            : mode === 'merged'
              ? `"${dupOld.title}" already existed; ${added.length} missing spec(s) were added.`
              : `"${dupOld.title}" already existed and has every spec the source offers; nothing to add.`,
      })
    }

    // Data Scraper: only completes posts that are already on the site, never creates one
    if (body.onlyExisting) {
      return NextResponse.json({ success: false, error: `"${scrapedTitle}" did not match a post on your site; nothing was saved.` }, { status: 409 })
    }

    let savedPost: any = null
    let otherSection = false

    if (saveToDb) {
      const categoryMap: Record<ProductCategory, { name: string; slug: string; description: string }> = {
        'mobile-phones': {
          name: 'Mobile Phones',
          slug: 'mobile-phones',
          description: 'Latest mobile phone prices, reviews, and specifications',
        },
        laptops: {
          name: 'Laptops',
          slug: 'laptops',
          description: 'Laptop prices, specs, benchmarks, and buying guides',
        },
        batteries: {
          name: 'Batteries & Power',
          slug: 'batteries',
          description: 'UPS batteries, tubular batteries, solar batteries, and prices',
        },
        cars: {
          name: 'Cars',
          slug: 'cars',
          description: 'Car prices, on-road costs, mileage, and vehicle specs',
        },
        bikes: {
          name: 'Bikes',
          slug: 'bikes',
          description: 'Motorcycle prices, fuel economy, and specs',
        },
        'water-pumps': {
          name: 'Water Pumps',
          slug: 'water-pumps',
          description: 'Water pump prices, motor power, and technical specs',
        },
        'solar-power': {
          name: 'Solar Power',
          slug: 'solar-power',
          description: 'Solar panel rates, inverters, and renewable energy specs',
        },
        celebrities: {
          name: 'Celebrity Net Worth',
          slug: 'celebrities',
          description: 'Celebrity net worth, salary, earnings, and financial intelligence',
        },
        names: {
          name: 'Names & Meanings',
          slug: 'names',
          description: 'Baby names, Islamic names, Quranic meanings, lucky numbers, and origins',
        },
        hotels: {
          name: 'Hotels & Stays',
          slug: 'hotels',
          description: 'Top luxury hotels, resort room rates, amenities, and stays',
        },
        restaurants: {
          name: 'Restaurants & Dining',
          slug: 'restaurants',
          description: 'Famous restaurants, buffet rates, menu pricing, and food guides',
        },
        general: {
          name: 'General Products',
          slug: 'general',
          description: 'Verified prices and specifications for general items',
        },
      }

      const catMeta = categoryMap[category] || categoryMap['mobile-phones']

      let dbCategory = await prisma.category.findUnique({
        where: { slug: catMeta.slug },
      })
      if (!dbCategory) {
        dbCategory = await prisma.category.create({
          data: {
            name: catMeta.name,
            slug: catMeta.slug,
            description: catMeta.description,
          },
        })
      }

      // Auto-detect & Hierarchy Linking for Restaurants, Hotels & Hostels
      const categoryIdsToConnect = [dbCategory.id]

      if (category === 'restaurants' || category === 'hotels') {
        const loc = detectLocationHierarchy(scrapedTitle, canonicalSpecs, fullContentHtml)
        if (loc.country) {
          const countrySlug = `${catMeta.slug}-${createSlug(loc.country)}`
          const countryCat = await prisma.category.upsert({
            where: { slug: countrySlug },
            update: { name: loc.country, parentId: dbCategory.id },
            create: {
              name: loc.country,
              slug: countrySlug,
              description: `${catMeta.name} in ${loc.country}`,
              parentId: dbCategory.id,
              isActive: true,
            },
          })
          categoryIdsToConnect.push(countryCat.id)

          if (loc.city) {
            const citySlug = `${catMeta.slug}-${createSlug(loc.country)}-${createSlug(loc.city)}`
            const cityCat = await prisma.category.upsert({
              where: { slug: citySlug },
              update: { name: loc.city, parentId: countryCat.id },
              create: {
                name: loc.city,
                slug: citySlug,
                description: `${catMeta.name} in ${loc.city}, ${loc.country}`,
                parentId: countryCat.id,
                isActive: true,
              },
            })
            categoryIdsToConnect.push(cityCat.id)
          }
        }
      }

      // Brand sub-category for products (Mobile Phones > Apple), so every draft is filed properly
      if (!['restaurants', 'hotels', 'celebrities', 'names'].includes(category)) {
        const brandName = detectBrandName(scrapedTitle, catMeta.slug === 'mobile-phones')
        if (brandName) {
          const brandSlug = `${catMeta.slug}-${createSlug(brandName)}`
          const brandCat = await prisma.category.upsert({
            where: { slug: brandSlug },
            update: {},
            create: {
              name: brandName,
              slug: brandSlug,
              description: `${brandName} ${catMeta.name}`,
              parentId: dbCategory.id,
              isActive: true,
            },
          })
          categoryIdsToConnect.push(brandCat.id)
        }
      }

      // The category the admin picked in the importer wins: file the post there (and under its parents),
      // so a category-wise import ends up exactly in that category and nowhere else.
      // (not for the Laptop Import page, whose posts keep their brand folder: Laptops > HP)
      if (explicitCategory && typeof explicitCategory === 'string' && !(explicitCategory === 'laptops' && providedSpecs)) {
        const picked = await prisma.category.findUnique({ where: { slug: explicitCategory } })
        if (picked) {
          const chain: string[] = [picked.id]
          let parentId: string | null = picked.parentId
          for (let guard = 0; parentId && guard < 5; guard++) {
            chain.push(parentId)
            const parent: { id: string; parentId: string | null } | null = await prisma.category.findUnique({
              where: { id: parentId },
              select: { id: true, parentId: true },
            })
            parentId = parent?.parentId ?? null
          }
          categoryIdsToConnect.length = 0
          categoryIdsToConnect.push(...chain)
        }
      }

      // Keep every item in its own section. Product detection falls back to "mobile-phones", so watches, home
      // appliances and power products are recognised by name here. A category picked by the admin still wins.
      // ("Galaxy Fit S5670" is a phone, so "Galaxy Fit" only counts when a number or "e" follows.)
      const noPick = !explicitCategory || explicitCategory === 'mobile-phones'
      const SECTIONS: Array<[string, RegExp]> = [
        ['smartwatches', /\bwatch\b|smartwatch|\bgalaxy gear\b|\bgear (s\d?|fit|sport|live|2|neo)\b|\bgalaxy fit ?(\d|e)\b|\b(mi|smart|huawei|honor) band\b/i],
        ['air-conditioner', /air ?condition|\b(split|window|inverter) ac\b|\bton (inverter )?ac\b/i],
        ['refrigerator', /\brefrigerator\b|\bfridge\b|deep freezer/i],
        ['washing-machine', /washing machine/i],
        ['microwave', /\bmicrowave\b/i],
        ['air-cooler', /\b(air|room) cooler\b/i],
        ['water-dispenser', /water dispenser/i],
        ['generator', /\bgenerator\b/i],
        ['ups', /\bups\b(?! battery)/i],
      ]
      const section = noPick && ['mobile-phones', 'general', 'solar-power'].includes(category)
        ? SECTIONS.find(([, re]) => re.test(scrapedTitle))?.[0]
        : undefined
      if (section) {
        const target = await prisma.category.findUnique({ where: { slug: section }, select: { id: true, parentId: true } })
        if (target) {
          otherSection = true
          categoryIdsToConnect.length = 0
          categoryIdsToConnect.push(target.id, ...(target.parentId ? [target.parentId] : []))
        }
      }

      const defaultAuthor = await prisma.user.findFirst({
        orderBy: { createdAt: 'asc' },
      })

      const postSlug = createSlug(scrapedTitle)
      const postStatus = status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT'
      
      let seoTitle = `${scrapedTitle} Price & Full Specifications | Pricesupdates`
      let excerpt = `${scrapedTitle} official price, release details, and complete specifications with 22-country benchmark analysis.`

      if (category === 'celebrities') {
        seoTitle = `${scrapedTitle} Net Worth, Salary & Wealth Intelligence ${new Date().getFullYear()} | Pricesupdates`
        excerpt = `${scrapedTitle} verified net worth, salary, annual income, luxury assets, and global 22-currency wealth comparison.`
      } else if (category === 'names') {
        seoTitle = `${scrapedTitle} Name Meaning in Urdu & English, Lucky Number & Origin | Pricesupdates`
        excerpt = `${scrapedTitle} name meaning in Urdu and English, origin, lucky number, lucky stone, religion, and numerology details.`
      } else if (category === 'hotels') {
        seoTitle = `${scrapedTitle} Room Rates, Star Rating & Booking Details | Pricesupdates`
        excerpt = `${scrapedTitle} room tariff per night, star rating, verified amenities, dining, and worldwide currency rates.`
      } else if (category === 'restaurants') {
        seoTitle = `${scrapedTitle} Menu Prices, Buffet Rates & Dining Deals | Pricesupdates`
        excerpt = `${scrapedTitle} menu prices, buffet rates (Lunch/Dinner/Hi-Tea), average cost for two, and food specialities.`
      }

      const imageIdToSave = category === 'celebrities' ? null : (thumbnailResult?.mediaId || undefined)

      savedPost = await prisma.post.upsert({
        where: { slug: postSlug },
        update: {
          title: scrapedTitle,
          content: fullContentHtml,
          excerpt,
          status: postStatus,
          featuredImageId: category === 'celebrities' ? null : imageIdToSave,
          updatedAt: new Date(),
        },
        create: {
          title: scrapedTitle,
          slug: postSlug,
          content: fullContentHtml,
          excerpt,
          status: postStatus,
          authorId: defaultAuthor?.id || '',
          featuredImageId: category === 'celebrities' ? null : (thumbnailResult?.mediaId || null),
          publishedAt: postStatus === 'PUBLISHED' ? new Date() : null,
        },
      })

      // Link all sub-categories (Main Category, Country Sub-Category, City Sub-Category)
      for (const cid of categoryIdsToConnect) {
        await prisma.postCategory.upsert({
          where: {
            postId_categoryId: {
              postId: savedPost.id,
              categoryId: cid,
            },
          },
          update: {},
          create: {
            postId: savedPost.id,
            categoryId: cid,
          },
        })
      }

      // Update or Create SEO Metadata
      if (savedPost.seoId) {
        await prisma.seoMetadata.update({
          where: { id: savedPost.seoId },
          data: {
            seoTitle,
            metaDescription: excerpt,
            focusKeyword: category === 'celebrities' ? `${scrapedTitle} net worth` : category === 'names' ? `${scrapedTitle} meaning` : `${scrapedTitle} price`,
            robotsIndex: true,
            robotsFollow: true,
          },
        })
      } else {
        const seo = await prisma.seoMetadata.create({
          data: {
            entityType: 'POST',
            entityId: savedPost.id,
            seoTitle,
            metaDescription: excerpt,
            focusKeyword: category === 'celebrities' ? `${scrapedTitle} net worth` : category === 'names' ? `${scrapedTitle} meaning` : `${scrapedTitle} price`,
            robotsIndex: true,
            robotsFollow: true,
          },
        })
        await prisma.post.update({
          where: { id: savedPost.id },
          data: { seoId: seo.id },
        })
      }
    }

    // Comparisons for the new article (drafts unless both articles are published). Never blocks the import.
    let comparisonsMade = 0
    if (savedPost && body.autoCompare !== false && !otherSection && (category === 'mobile-phones' || category === 'laptops')) {
      comparisonsMade = await autoCompareForPost(savedPost.id, __auth.userId, 3)
    }

    return NextResponse.json({
      success: true,
      title: scrapedTitle,
      comparisonsMade,
      category,
      post: savedPost
        ? {
            id: savedPost.id,
            title: savedPost.title,
            slug: savedPost.slug,
            status: savedPost.status,
          }
        : null,
      thumbnail: thumbnailResult,
      researchWarnings,
      specs: canonicalSpecs,
      content: fullContentHtml,
    })
  } catch (err: any) {
    console.error('Error in fetch-single:', err)
    return NextResponse.json(
      { error: `Failed to fetch specs: ${err.message}` },
      { status: 500 }
    )
  }
}
