import axios from 'axios'
import * as cheerio from 'cheerio'
import { isSafeUrl } from './extractor'
import { ProductCategory, detectProductCategory } from '@/lib/ai/specs-builder'
import { CompetitorSection } from './competitor-summarizer'

export interface UniversalSearchResultItem {
  title: string
  url: string
  snippet: string
  domain: string
}

export interface ExtractedProductData {
  title: string
  category: ProductCategory
  rawSpecs: Record<string, string>
  priceLocalPkr?: string
  priceUsd?: string
  imageUrl?: string
  competitorSections: CompetitorSection[]
  sourcesCount: number
}

const DEFAULT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

/**
 * Constructs a domain/category tailored search query for Google / DuckDuckGo / Jina
 */
function getSearchQueryForCategory(cleanQuery: string, category?: ProductCategory): string {
  switch (category) {
    case 'celebrities':
      return `${cleanQuery} net worth salary career age wealth ${new Date().getFullYear()}`
    case 'names':
      return `${cleanQuery} name meaning in urdu english lucky number origin religion`
    case 'hotels':
      return `${cleanQuery} hotel room rates tariff prices amenities booking`
    case 'restaurants':
      return `${cleanQuery} restaurant menu prices buffet deals cost for two`
    case 'cars':
      return `${cleanQuery} price in pakistan specs pakwheels features`
    case 'bikes':
      return `${cleanQuery} price in pakistan specs mileage review`
    case 'laptops':
      return `${cleanQuery} laptop price in pakistan specs review benchmarks`
    case 'batteries':
      return `${cleanQuery} battery price in pakistan Ah tubular backup`
    case 'solar-power':
      return `${cleanQuery} solar panel price in pakistan watts inverter`
    case 'water-pumps':
      return `${cleanQuery} water pump price in pakistan HP motor specs`
    default:
      return `${cleanQuery} price specifications`
  }
}

/**
 * Searches DuckDuckGo HTML / Jina / SerpApi for top 10 (or top 20) results
 */
export async function searchTopGoogleResults(
  query: string,
  limit: number = 10,
  category?: ProductCategory
): Promise<UniversalSearchResultItem[]> {
  const results: UniversalSearchResultItem[] = []
  const cleanQuery = query.trim()
  const searchQuery = getSearchQueryForCategory(cleanQuery, category)

  // 1. DuckDuckGo HTML search
  try {
    const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(searchQuery)}`
    const res = await axios.get(ddgUrl, {
      headers: {
        'User-Agent': DEFAULT_USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 10000,
    })

    const $ = cheerio.load(res.data)
    $('.result').each((_, el) => {
      if (results.length >= limit) return
      const title = $(el).find('.result__title a').text().trim()
      let rawUrl = $(el).find('.result__title a').attr('href') || ''
      const snippet = $(el).find('.result__snippet').text().trim()

      if (rawUrl) {
        // Unpack DuckDuckGo redirect URL /l/?uddg=...
        const match = rawUrl.match(/uddg=([^&]+)/)
        if (match) {
          try {
            rawUrl = decodeURIComponent(match[1])
          } catch {}
        }
      }

      if (title && rawUrl && isSafeUrl(rawUrl)) {
        let domain = ''
        try {
          domain = new URL(rawUrl).hostname.replace(/^www\./, '')
        } catch {}
        results.push({ title, url: rawUrl, snippet, domain })
      }
    })
  } catch (err: any) {
    console.warn('[universal-search] DDG HTML warning:', err.message)
  }

  // 2. Fallback / Augment with Jina AI free search if less than desired limit
  if (results.length < limit) {
    try {
      const jinaUrl = `https://s.jina.ai/${encodeURIComponent(searchQuery)}`
      const jinaRes = await axios.get(jinaUrl, {
        headers: { Accept: 'application/json' },
        timeout: 12000,
      })
      const data = jinaRes.data?.data || []
      for (const item of data) {
        if (results.length >= limit) break
        const rawUrl = item.url || ''
        if (rawUrl && isSafeUrl(rawUrl) && !results.some((r) => r.url === rawUrl)) {
          let domain = ''
          try {
            domain = new URL(rawUrl).hostname.replace(/^www\./, '')
          } catch {}
          results.push({
            title: item.title || '',
            url: rawUrl,
            snippet: item.description || '',
            domain,
          })
        }
      }
    } catch {}
  }

  return results
}

/**
 * Searches Top 10 (or Top 20) for any product category (Laptops, Batteries, Cars, Bikes, Pumps, etc.)
 * Crawls top pages and synthesizes specs, price, and competitor review data.
 */
export async function crawlAndExtractProduct(
  productName: string,
  explicitCategory?: ProductCategory,
  directUrl?: string
): Promise<ExtractedProductData> {
  const category = explicitCategory || detectProductCategory(productName)
  const rawSpecs: Record<string, string> = {}
  let detectedPkr = ''
  let detectedUsd = ''
  let detectedImage = ''
  const competitorSections: CompetitorSection[] = []

  let urlsToCrawl: string[] = []

  if (directUrl && isSafeUrl(directUrl)) {
    urlsToCrawl.push(directUrl)
  }

  // Search top 10 Google results; if needed expand to 20
  const searchResults = await searchTopGoogleResults(productName, 10, category)
  for (const r of searchResults) {
    if (!urlsToCrawl.includes(r.url)) {
      urlsToCrawl.push(r.url)
    }
  }

  // If still fewer than 5 sources, search top 20
  if (urlsToCrawl.length < 5) {
    const extraResults = await searchTopGoogleResults(productName, 20, category)
    for (const r of extraResults) {
      if (!urlsToCrawl.includes(r.url)) {
        urlsToCrawl.push(r.url)
      }
    }
  }

  // Crawl top 4 most relevant sources
  const targetUrls = urlsToCrawl.slice(0, 4)
  let successfulCrawls = 0

  for (const url of targetUrls) {
    try {
      const resp = await axios.get(url, {
        headers: {
          'User-Agent': DEFAULT_USER_AGENT,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        },
        timeout: 9000,
      })

      const html = resp.data
      const $ = cheerio.load(html)
      successfulCrawls++

      const pageText = $('body').text()

      // 1. Extract Price or Net Worth from text & meta
      if (category === 'celebrities') {
        // Extract Net Worth in USD & Millions/Billions
        const nwMatch = pageText.match(/(?:Net\s+Worth[:\s]*|\$)\s*([0-9]{1,4}(?:\.[0-9]{1,2})?\s*(?:Billion|Million|Crore))/i)
        if (nwMatch) {
          rawSpecs['Net Worth USD'] = `$${nwMatch[1].trim()}`
          if (!detectedUsd) detectedUsd = `$${nwMatch[1].trim()}`
        }
        const ageMatch = pageText.match(/(?:Age[:\s]+|born\s+in\s+[0-9]{4}\s*\(age\s*)([0-9]{2})\s*years?/i)
        if (ageMatch && !rawSpecs['Age']) {
          rawSpecs['Age'] = `${ageMatch[1]} Years`
        }
        const salaryMatch = pageText.match(/(?:Salary|Annual\s+Income|Per\s+Movie)[:\s]*(\$[0-9\.]+\s*(?:Million|Billion)|Rs\.?\s*[0-9\.]+\s*(?:Crore|Lacs))/i)
        if (salaryMatch && !rawSpecs['Annual Salary']) {
          rawSpecs['Annual Salary'] = salaryMatch[1].trim()
        }
      } else if (category === 'names') {
        const engMeaningMatch = pageText.match(/(?:Meaning|English\s+Meaning)[:\s]+([^.,\n]+)/i)
        if (engMeaningMatch && !rawSpecs['English Meaning']) {
          rawSpecs['English Meaning'] = engMeaningMatch[1].trim()
        }
        const luckyNumMatch = pageText.match(/Lucky\s+Number[:\s]+([0-9])/i)
        if (luckyNumMatch && !rawSpecs['Lucky Number']) {
          rawSpecs['Lucky Number'] = luckyNumMatch[1].trim()
        }
        const luckyStoneMatch = pageText.match(/Lucky\s+Stone[:\s]+([^.,\n]+)/i)
        if (luckyStoneMatch && !rawSpecs['Lucky Stone']) {
          rawSpecs['Lucky Stone'] = luckyStoneMatch[1].trim()
        }
      } else if (category === 'hotels') {
        const starMatch = pageText.match(/([3-5]\s*Star|Five\s*Star|Four\s*Star)/i)
        if (starMatch && !rawSpecs['Star Rating']) {
          rawSpecs['Star Rating'] = starMatch[1].trim()
        }
      } else if (category === 'restaurants') {
        const buffetMatch = pageText.match(/(?:Buffet|Hi-Tea|Lunch|Dinner)[:\s]*(?:Rs\.?|PKR)\s*([0-9,]+)/i)
        if (buffetMatch && !rawSpecs['Buffet Rate']) {
          rawSpecs['Buffet Rate'] = `Rs. ${buffetMatch[1]} + tax`
        }
      }

      // General PKR and USD price extraction for products/services
      if (!detectedPkr) {
        const pkrMatch = pageText.match(/(?:Rs\.?|PKR)\s*([0-9]{1,3}(?:,[0-9]{3})+|\b[0-9]{4,8}\b)/i)
        if (pkrMatch) {
          const num = parseInt(pkrMatch[1].replace(/,/g, ''), 10)
          if (num > 500 && num < 100000000) {
            detectedPkr = `PKR ${num.toLocaleString('en-US')}`
          }
        }
      }

      if (!detectedUsd) {
        const usdMatch = pageText.match(/(?:\$|USD)\s*([0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]{2})?|\b[0-9]{2,5}\b)/i)
        if (usdMatch) {
          const num = parseFloat(usdMatch[1].replace(/,/g, ''))
          if (num > 5 && num < 200000) {
            detectedUsd = `$${num.toLocaleString('en-US')}`
          }
        }
      }

      // 2. Extract product image (STRICTLY DISABLED FOR CELEBRITIES)
      if (category !== 'celebrities' && !detectedImage) {
        const img =
          $('meta[property="og:image"]').attr('content') ||
          $('.specs-photo-main img, .product-image img, .featured-image img, [class*="product-gallery"] img').attr('src')
        if (img && !img.includes('logo') && !img.includes('icon') && isSafeUrl(img)) {
          detectedImage = img
        }
      }

      // 3. Extract key-value specifications from tables
      $('table tr').each((_, row) => {
        const cells = $(row).find('td, th')
        if (cells.length >= 2) {
          const k = $(cells[0]).text().replace(/\s+/g, ' ').trim()
          const v = $(cells[1]).text().replace(/\s+/g, ' ').trim()
          if (k && v && k.length < 50 && v.length < 350 && !rawSpecs[k]) {
            rawSpecs[k] = v
          }
        }
      })

      // Extract definition lists dl dt dd
      $('dl').each((_, dl) => {
        const dts = $(dl).find('dt')
        const dds = $(dl).find('dd')
        dts.each((i, dt) => {
          const k = $(dt).text().replace(/\s+/g, ' ').trim()
          const v = $(dds[i]).text().replace(/\s+/g, ' ').trim()
          if (k && v && k.length < 50 && v.length < 350 && !rawSpecs[k]) {
            rawSpecs[k] = v
          }
        })
      })

      // 4. Extract H2/H3 editorial sections
      $('h2, h3').each((_, heading) => {
        const text = $(heading).text().trim()
        if (
          text.length > 5 &&
          text.length < 100 &&
          !text.match(/(menu|footer|sidebar|comment|related|search|subscribe|newsletter|share)/i)
        ) {
          const p = $(heading).next('p').text().trim()
          if (p.length > 40) {
            competitorSections.push({
              heading: text,
              tag: heading.tagName.toLowerCase() as 'h2' | 'h3',
              content: p,
            })
          }
        }
      })
    } catch {}
  }

  // Set detected prices in rawSpecs
  if (detectedPkr) rawSpecs['Price in Pakistan'] = detectedPkr
  if (detectedUsd) rawSpecs['Price USD'] = detectedUsd

  return {
    title: productName,
    category,
    rawSpecs,
    priceLocalPkr: detectedPkr,
    priceUsd: detectedUsd,
    imageUrl: detectedImage,
    competitorSections: competitorSections.slice(0, 6),
    sourcesCount: successfulCrawls,
  }
}
