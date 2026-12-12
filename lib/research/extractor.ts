import axios from 'axios'
import * as cheerio from 'cheerio'
import { isShopResult, shopSignalCount, isSellingSentence, isShopHeading } from './shop-filter'

export interface ExtractedPrice {
  amount: number
  currencyCode: string
  rawString: string
  sellerName?: string
  confidence: number
}

export interface ExtractedHeading {
  level: number
  text: string
}

export interface ExtractedSection {
  level: number
  heading: string
  /** Text that sits under this heading on the competitor page (selling sentences removed) */
  body: string
}

export interface ExtractedContent {
  title: string
  text: string
  headings: ExtractedHeading[]
  /** heading + the text under it, in page order */
  sections?: ExtractedSection[]
  prices: ExtractedPrice[]
  specifications: Record<string, string>
  metaDescription?: string
}

export interface FetchResult {
  url: string
  status: 'SUCCESS' | 'FAILED' | 'BLOCKED' | 'TIMEOUT'
  httpStatus?: number
  domain: string
  tier: 'TIER1' | 'TIER2' | 'TIER3'
  /** INFO = review/spec/price-tracker site, SHOP = sells products (only specs are used) */
  siteType?: 'INFO' | 'SHOP'
  content?: ExtractedContent
  errorMessage?: string
}

// SSRF Protection: Deny private, loopback, and local network IPs
export function isSafeUrl(targetUrl: string): boolean {
  try {
    const parsed = new URL(targetUrl)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false

    const hostname = parsed.hostname.toLowerCase()
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname.endsWith('.local') ||
      hostname.endsWith('.internal')
    ) {
      return false
    }

    // Check IPv4 private ranges
    const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/
    const match = hostname.match(ipv4Regex)
    if (match) {
      const o1 = parseInt(match[1], 10)
      const o2 = parseInt(match[2], 10)
      if (o1 === 10) return false
      if (o1 === 172 && o2 >= 16 && o2 <= 31) return false
      if (o1 === 192 && o2 === 168) return false
      if (o1 === 169 && o2 === 254) return false // link local
    }

    return true
  } catch {
    return false
  }
}

export function classifySourceTier(domain: string): 'TIER1' | 'TIER2' | 'TIER3' {
  const d = domain.toLowerCase()

  // Tier 1: Official manufacturers and top retailers
  const tier1Patterns = [
    'apple.com',
    'samsung.com',
    'dell.com',
    'hp.com',
    'lenovo.com',
    'sony.com',
    'asus.com',
    'xiaomi.com',
    'amazon.',
    'bestbuy.com',
    'walmart.com',
    'daraz.pk',
    'flipkart.com',
    'noon.com',
  ]
  if (tier1Patterns.some((pattern) => d.includes(pattern))) return 'TIER1'

  // Tier 2: Reputable tech review publications and dedicated price trackers
  const tier2Patterns = [
    'gsmarena.com',
    'phonearena.com',
    'techradar.com',
    'theverge.com',
    'cnet.com',
    'tomsguide.com',
    'notebookcheck.net',
    'pricespy.',
    'pricena.',
    'whatmobile.com.pk',
    '91mobiles.com',
    'smartprix.com',
  ]
  if (tier2Patterns.some((pattern) => d.includes(pattern))) return 'TIER2'

  // Tier 3: General blogs, forums, smaller merchants
  return 'TIER3'
}

export function extractPricesFromText(text: string): ExtractedPrice[] {
  const results: ExtractedPrice[] = []

  // Currency patterns for PKR, INR, AED, USD, EUR, GBP
  const pricePatterns = [
    { regex: /(?:Rs\.?|PKR)\s*([0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]{2})?|[0-9]+)/gi, currency: 'PKR' },
    { regex: /(?:₹|INR|Rs\.?)\s*([0-9]{1,2}(?:,[0-9]{2})*(?:,[0-9]{3})+(?:\.[0-9]{2})?|[0-9]+)/gi, currency: 'INR' },
    { regex: /(?:AED|Dhs\.?)\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{2})?|[0-9]+)/gi, currency: 'AED' },
    { regex: /\$\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{2})?|[0-9]+)/g, currency: 'USD' },
    { regex: /€\s*([0-9]{1,3}(?:\.[0-9]{3})*(?:,[0-9]{2})?|[0-9]+)/g, currency: 'EUR' },
    { regex: /£\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{2})?|[0-9]+)/g, currency: 'GBP' },
  ]

  for (const { regex, currency } of pricePatterns) {
    let match
    while ((match = regex.exec(text)) !== null) {
      const rawNum = match[1].replace(/,/g, '')
      const amount = parseFloat(rawNum)
      if (!isNaN(amount) && amount > 0 && amount < 10000000) {
        results.push({
          amount,
          currencyCode: currency,
          rawString: match[0].trim(),
          confidence: 0.85,
        })
      }
    }
  }

  return results
}

/**
 * Reads one HTML page. For a SHOP page only the specification table is kept:
 * no headings, no selling text, no prices.
 */
export function parsePage(html: string, domain: string, forceShop = false): { content: ExtractedContent; siteType: 'INFO' | 'SHOP' } | null {
  const $ = cheerio.load(html)
  $('script, style, noscript, iframe, svg, nav, footer, header, select, option, form, button, .brands, #brands, .brandmenu, .makers, .sidebar, aside, .comments, #comments, .related, .advert, .ads').remove()

  const title = $('title').text().trim() || $('h1').first().text().trim()
  const metaDescription = $('meta[name="description"]').attr('content')?.trim()
  const bodyText = $('body').text().replace(/\s+/g, ' ').trim()
  if (bodyText.length < 200) return null

  // Specification tables (useful from any site, shops included)
  const specifications: Record<string, string> = {}
  $('table tr').each((_, row) => {
    const th = $(row).find('th, td:first-child').first().text().replace(/\s+/g, ' ').trim()
    const td = $(row).find('td:last-child').text().replace(/\s+/g, ' ').trim()
    if (th && td && th !== td && th.length < 50 && td.length < 200 && !isSellingSentence(td)) {
      specifications[th] = td
    }
  })

  const siteType: 'INFO' | 'SHOP' = forceShop || shopSignalCount(bodyText) >= 8 ? 'SHOP' : 'INFO'
  if (siteType === 'SHOP') {
    return {
      siteType,
      content: { title, text: '', headings: [], sections: [], prices: [], specifications, metaDescription },
    }
  }

  // Headings with the paragraph text that sits under each one
  const headings: ExtractedHeading[] = []
  const sections: ExtractedSection[] = []
  let current: ExtractedSection | null = null
  $('h1, h2, h3, h4, p, li').each((_, el) => {
    const tag = (el as any).tagName.toLowerCase()
    const text = $(el).text().replace(/\s+/g, ' ').trim()
    if (!text) return
    if (/^h[1-4]$/.test(tag)) {
      const level = parseInt(tag.slice(1), 10)
      if (text.length >= 5 && text.length <= 95 && text.split(/\s+/).length >= 2 && !isShopHeading(text)) {
        headings.push({ level, text })
        current = { level, heading: text, body: '' }
        sections.push(current)
      } else {
        current = null // do not attach selling/navigation text to the previous heading
      }
      return
    }
    if (!current || text.length < 25 || isSellingSentence(text)) return
    if (current.body.length < 1800) current.body += (current.body ? ' ' : '') + text
  })

  const infoText = sections.map((sec) => sec.body).join(' ') || bodyText
  return {
    siteType,
    content: {
      title,
      text: infoText.slice(0, 15000),
      headings: headings.slice(0, 40),
      sections: sections.filter((sec) => sec.body.length > 0).slice(0, 40),
      prices: extractPricesFromText(infoText).slice(0, 15),
      specifications,
      metaDescription,
    },
  }
}

/**
 * Fetches one competitor page. If the page cannot be read the result is FAILED:
 * nothing is invented in its place.
 */
export async function fetchAndExtractPage(
  url: string,
  timeoutMs = 15000,
  _fallbackTopic?: string,
  _category?: string
): Promise<FetchResult> {
  let domain = ''
  try {
    domain = new URL(url).hostname
  } catch {
    return { url, status: 'FAILED', domain: '', tier: 'TIER3', errorMessage: 'Invalid URL format' }
  }

  const tier = classifySourceTier(domain)

  if (!isSafeUrl(url)) {
    return {
      url,
      status: 'BLOCKED',
      domain,
      tier,
      errorMessage: 'Access to private or local address blocked for SSRF prevention.',
    }
  }

  try {
    const response = await axios.get(url, {
      timeout: timeoutMs,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      maxRedirects: 5,
      maxContentLength: 5 * 1024 * 1024,
    })

    if (typeof response.data !== 'string') {
      return { url, status: 'FAILED', httpStatus: response.status, domain, tier, errorMessage: 'Page is not HTML' }
    }
    const parsed = parsePage(response.data, domain, isShopResult(url, domain))
    if (!parsed) {
      return { url, status: 'FAILED', httpStatus: response.status, domain, tier, errorMessage: 'Page had no readable content' }
    }
    return { url, status: 'SUCCESS', httpStatus: response.status, domain, tier, siteType: parsed.siteType, content: parsed.content }
  } catch (err: any) {
    const timedOut = err?.code === 'ECONNABORTED'
    return {
      url,
      status: timedOut ? 'TIMEOUT' : err?.response?.status === 403 || err?.response?.status === 429 ? 'BLOCKED' : 'FAILED',
      httpStatus: err?.response?.status,
      domain,
      tier,
      errorMessage: err?.message || 'Fetch failed',
    }
  }
}
