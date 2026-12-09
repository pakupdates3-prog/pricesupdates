import axios from 'axios'

export interface SearchResult {
  title: string
  url: string
  snippet: string
  domain: string
  position: number
}

export interface SearchOptions {
  country?: string
  language?: string
  maxResults?: number
}

export interface ResearchProvider {
  name: string
  search(query: string, options?: SearchOptions): Promise<SearchResult[]>
}

export class SerpApiProvider implements ResearchProvider {
  name = 'serpapi'

  async search(query: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const apiKey = process.env.SERPAPI_KEY
    if (!apiKey) throw new Error('SERPAPI_KEY is not configured.')

    const params: Record<string, any> = {
      api_key: apiKey,
      engine: 'google',
      q: query,
      num: options.maxResults || 10,
    }
    if (options.country) params.gl = options.country.toLowerCase()
    if (options.language) params.hl = options.language.toLowerCase()

    const res = await axios.get('https://serpapi.com/search.json', { params, timeout: 20000 })
    const organic = res.data?.organic_results || []

    return organic.map((item: any, idx: number) => {
      let domain = ''
      try {
        domain = new URL(item.link).hostname
      } catch {
        domain = ''
      }
      return {
        title: item.title || '',
        url: item.link || '',
        snippet: item.snippet || '',
        domain,
        position: idx + 1,
      }
    })
  }
}

export class BraveProvider implements ResearchProvider {
  name = 'brave'

  async search(query: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const apiKey = process.env.BRAVE_API_KEY
    if (!apiKey) throw new Error('BRAVE_API_KEY is not configured.')

    const res = await axios.get('https://api.search.brave.com/res/v1/web/search', {
      params: {
        q: query,
        count: options.maxResults || 10,
        country: options.country?.toLowerCase(),
        search_lang: options.language?.toLowerCase(),
      },
      headers: {
        'Accept': 'application/json',
        'X-Subscription-Token': apiKey,
      },
      timeout: 20000,
    })

    const results = res.data?.web?.results || []
    return results.map((item: any, idx: number) => {
      let domain = ''
      try {
        domain = new URL(item.url).hostname
      } catch {
        domain = ''
      }
      return {
        title: item.title || '',
        url: item.url || '',
        snippet: item.description || '',
        domain,
        position: idx + 1,
      }
    })
  }
}

export class JinaProvider implements ResearchProvider {
  name = 'jina'

  async search(query: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const apiKey = process.env.JINA_API_KEY
    const headers: Record<string, string> = {
      'Accept': 'application/json',
    }
    if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`

    const encodedQuery = encodeURIComponent(query)
    const res = await axios.get(`https://s.jina.ai/${encodedQuery}`, { headers, timeout: 25000 })

    const data = res.data?.data || []
    return data.slice(0, options.maxResults || 10).map((item: any, idx: number) => {
      let domain = ''
      try {
        domain = new URL(item.url).hostname
      } catch {
        domain = ''
      }
      return {
        title: item.title || '',
        url: item.url || '',
        snippet: item.description || item.content?.slice(0, 200) || '',
        domain,
        position: idx + 1,
      }
    })
  }
}

export class StubProvider implements ResearchProvider {
  name = 'stub'

  async search(query: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const cleanQuery = query.trim()
    const country = options.country || 'Global'

    // Realistic stub mock responses for instant testing without paying for search APIs (10 competitors)
    return [
      {
        title: `${cleanQuery} Official Pricing, Specifications & Availability - ${country}`,
        url: `https://www.gsmarena.com/search.php3?sSearch=${encodeURIComponent(cleanQuery)}`,
        snippet: `Check updated specifications, official launch price, and availability for ${cleanQuery} in ${country}. Comprehensive benchmarks and technical analysis.`,
        domain: 'gsmarena.com',
        position: 1,
      },
      {
        title: `${cleanQuery} Price Comparison, Retailer Deals & Offers`,
        url: `https://pricespy.co.uk/search?search=${encodeURIComponent(cleanQuery)}`,
        snippet: `Compare real-time prices across trusted merchants for ${cleanQuery}. Lowest verified rates, stock availability, and historical price movements.`,
        domain: 'pricespy.co.uk',
        position: 2,
      },
      {
        title: `${cleanQuery} Detailed Review, Battery Life & Value Assessment`,
        url: `https://www.techradar.com/search?searchTerm=${encodeURIComponent(cleanQuery)}`,
        snippet: `Is ${cleanQuery} worth the money? Read our in-depth lab testing results, pros and cons, and whether you should buy it or wait for discounts.`,
        domain: 'techradar.com',
        position: 3,
      },
      {
        title: `${cleanQuery} Certified Store Listings & Warranty Details`,
        url: `https://www.amazon.com/s?k=${encodeURIComponent(cleanQuery)}`,
        snippet: `Browse authorized seller listings for ${cleanQuery}. Fast delivery options, customer ratings, customer feedback, and manufacturer warranty.`,
        domain: 'amazon.com',
        position: 4,
      },
      {
        title: `${cleanQuery} Local Market Price Index - Updated Today`,
        url: `https://www.daraz.pk/catalog/?q=${encodeURIComponent(cleanQuery)}`,
        snippet: `Latest retail quotes, official warranty status, and installment options for ${cleanQuery}. Verified local shop ratings and price trends.`,
        domain: 'daraz.pk',
        position: 5,
      },
      {
        title: `${cleanQuery} Hands-On Camera Test & Night Mode Analysis`,
        url: `https://www.phonearena.com/search?q=${encodeURIComponent(cleanQuery)}`,
        snippet: `Extensive camera samples, megapixels comparison, video stabilization, and zoom clarity for ${cleanQuery}. Full photography evaluation.`,
        domain: 'phonearena.com',
        position: 6,
      },
      {
        title: `${cleanQuery} Daily Updated Retail Prices in ${country}`,
        url: `https://www.whatmobile.com.pk/search.php?q=${encodeURIComponent(cleanQuery)}`,
        snippet: `Daily updated mobile market prices, PTA tax approval details, and authorized warranty rates for ${cleanQuery}.`,
        domain: 'whatmobile.com.pk',
        position: 7,
      },
      {
        title: `${cleanQuery} Benchmarks: Speed, Thermal Management & Gaming`,
        url: `https://www.tomsguide.com/search?searchTerm=${encodeURIComponent(cleanQuery)}`,
        snippet: `Geekbench and 3DMark benchmark results, thermal throttling, real-world gaming FPS, and battery endurance testing for ${cleanQuery}.`,
        domain: 'tomsguide.com',
        position: 8,
      },
      {
        title: `${cleanQuery} Buyer's Guide: Pros, Cons & Competitor Comparison`,
        url: `https://www.cnet.com/search/?query=${encodeURIComponent(cleanQuery)}`,
        snippet: `Should you upgrade to ${cleanQuery}? How it stacks up against close market rivals in terms of display, audio, software support, and value.`,
        domain: 'cnet.com',
        position: 9,
      },
      {
        title: `${cleanQuery} Hardware Teardown, Display Quality & Durability`,
        url: `https://www.notebookcheck.net/search?term=${encodeURIComponent(cleanQuery)}`,
        snippet: `Peak brightness nits, PWM flickering, color gamut accuracy, and long-term durability breakdown for ${cleanQuery}.`,
        domain: 'notebookcheck.net',
        position: 10,
      },
    ]
  }
}

export function getResearchProvider(): ResearchProvider {
  const providerType = (process.env.RESEARCH_PROVIDER || 'stub').toLowerCase()

  switch (providerType) {
    case 'serpapi':
      if (process.env.SERPAPI_KEY) return new SerpApiProvider()
      console.warn('[ResearchProvider] SERPAPI_KEY missing. Falling back to stub.')
      return new StubProvider()

    case 'brave':
      if (process.env.BRAVE_API_KEY) return new BraveProvider()
      console.warn('[ResearchProvider] BRAVE_API_KEY missing. Falling back to stub.')
      return new StubProvider()

    case 'jina':
      return new JinaProvider()

    case 'stub':
    default:
      return new StubProvider()
  }
}
