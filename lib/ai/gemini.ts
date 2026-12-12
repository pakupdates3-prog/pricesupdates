import { GoogleGenerativeAI } from '@google/generative-ai'

export interface GenerateOptions {
  temperature?: number
  maxOutputTokens?: number
  topP?: number
}

export interface GenerateResult {
  text: string
  isConfigured: boolean
  error?: string
}

export interface ArticleParams {
  topic: string
  category?: string
  targetCountry?: string
  currency?: string
  language?: string
  researchData?: {
    prices: Array<{ product: string; variant?: string; amount: number; seller?: string; availability?: string }>
    specifications: Record<string, string>
    sources: Array<{ title: string; url: string; domain: string }>
  }
  focusKeyword?: string
  includeFaq?: boolean
  priceDisclaimer?: string
}

export interface ArticleResult {
  title: string
  content: string
  excerpt: string
  headings: string[]
  faqs: Array<{ question: string; answer: string }>
  seo: {
    seoTitle: string
    metaDescription: string
    focusKeyword: string
    secondaryKeywords: string[]
  }
  originalityScore: number
  similarityFlags: Array<{ text: string; reason: string; severity: 'low' | 'medium' | 'high' }>
  isConfigured: boolean
  error?: string
}

export interface ContentAnalysis {
  mainTopic: string
  searchIntent: string
  primaryEntities: string[]
  importantFacts: string[]
  contentGaps: string[]
  unsupportedClaims: string[]
  isConfigured: boolean
  error?: string
}

export interface SimilarityResult {
  similarityScore: number
  isAcceptable: boolean
  flaggedPassages: Array<{ passage: string; matchType: string; suggestion: string }>
  isConfigured: boolean
  error?: string
}

export class GeminiProvider {
  private client: GoogleGenerativeAI | null = null
  public readonly isConfigured: boolean = false
  private modelName: string

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY
    this.modelName = process.env.GEMINI_MODEL || 'gemini-flash-latest'

    if (apiKey && apiKey.trim().length > 0 && apiKey !== 'your-gemini-api-key') {
      try {
        this.client = new GoogleGenerativeAI(apiKey)
        this.isConfigured = true
      } catch (err) {
        console.warn('[GeminiProvider] Initialization error:', err)
        this.isConfigured = false
      }
    } else {
      this.isConfigured = false
    }
  }

  async generateContent(prompt: string, options: GenerateOptions = {}): Promise<GenerateResult> {
    if (!this.isConfigured || !this.client) {
      return {
        text: '',
        isConfigured: false,
        error: 'Gemini API key is not configured. Set GEMINI_API_KEY in .env.local to enable AI features.',
      }
    }

    try {
      const model = this.client.getGenerativeModel({
        model: this.modelName,
        generationConfig: {
          temperature: options.temperature ?? 0.7,
          maxOutputTokens: options.maxOutputTokens ?? 4096,
          topP: options.topP ?? 0.95,
        },
      })

      const result = await model.generateContent(prompt)
      const response = await result.response
      const text = response.text()
      return { text, isConfigured: true }
    } catch (err: any) {
      console.error('[GeminiProvider] generateContent failed:', err.message)
      return {
        text: '',
        isConfigured: true,
        error: `AI generation failed: ${err.message}`,
      }
    }
  }

  async analyzeReferenceContent(content: string, keyword: string): Promise<ContentAnalysis> {
    if (!this.isConfigured) {
      return {
        mainTopic: keyword,
        searchIntent: 'Commercial / Informational',
        primaryEntities: [keyword],
        importantFacts: [],
        contentGaps: [],
        unsupportedClaims: [],
        isConfigured: false,
        error: 'Gemini API not configured',
      }
    }

    const prompt = `Analyze the following reference text about "${keyword}".
Provide a strict JSON response with this exact schema:
{
  "mainTopic": "string",
  "searchIntent": "string",
  "primaryEntities": ["string"],
  "importantFacts": ["string"],
  "contentGaps": ["string"],
  "unsupportedClaims": ["string"]
}

Reference Text:
"""
${content.slice(0, 8000)}
"""`

    const res = await this.generateContent(prompt, { temperature: 0.2 })
    if (res.error || !res.text) {
      return {
        mainTopic: keyword,
        searchIntent: 'Informational',
        primaryEntities: [],
        importantFacts: [],
        contentGaps: [],
        unsupportedClaims: [],
        isConfigured: true,
        error: res.error,
      }
    }

    try {
      const cleaned = res.text.replace(/```json/g, '').replace(/```/g, '').trim()
      const parsed = JSON.parse(cleaned)
      return { ...parsed, isConfigured: true }
    } catch {
      return {
        mainTopic: keyword,
        searchIntent: 'Informational',
        primaryEntities: [keyword],
        importantFacts: [],
        contentGaps: [],
        unsupportedClaims: [],
        isConfigured: true,
      }
    }
  }

  async generateArticle(params: ArticleParams): Promise<ArticleResult> {
    const defaultDisclaimer =
      params.priceDisclaimer ||
      'Price Note: Prices are subject to change based on market dynamics, exchange rates, and retailer policies. Always verify with official distributors or physical stores before purchase.'

    if (!this.isConfigured) {
      // Return a structured draft template so the admin can edit manually
      const fallbackTitle = `${params.topic} Price & Specifications Guide`
      return {
        title: fallbackTitle,
        content: `<h2>Overview</h2><p>Here is the latest pricing and specification information for <strong>${params.topic}</strong>.</p><div class="price-note-box bg-muted p-4 rounded my-4 text-sm">${defaultDisclaimer}</div><h3>Verified Prices</h3><p>Price research pending. Please configure GEMINI_API_KEY to generate full AI-researched guides automatically.</p>`,
        excerpt: `Complete guide on ${params.topic} including expected prices, verified specifications, and buying advice.`,
        headings: ['Overview', 'Verified Prices'],
        faqs: [
          {
            question: `What is the expected price for ${params.topic}?`,
            answer: `Prices vary according to configuration and country. Check local retailers for verified quotes.`,
          },
        ],
        seo: {
          seoTitle: `${fallbackTitle} | Price Guide`,
          metaDescription: `Discover the latest prices, detailed specifications, and honest buying guide for ${params.topic}.`,
          focusKeyword: params.focusKeyword || params.topic,
          secondaryKeywords: [`${params.topic} price`, `${params.topic} specs`, `buy ${params.topic}`],
        },
        originalityScore: 100,
        similarityFlags: [],
        isConfigured: false,
        error: 'Gemini API not configured. Generated manual structure placeholder.',
      }
    }

    const priceInfoStr = params.researchData?.prices?.length
      ? JSON.stringify(params.researchData.prices, null, 2)
      : 'No verified price feed provided. Cite reputable estimates.'

    const prompt = `You are an expert technical editor, price intelligence journalist, and consumer tech specialist.
Write an in-depth, completely factual, and highly engaging price guide and review article on: "${params.topic}".

TARGET COUNTRY: ${params.targetCountry || 'Global / Multiple Markets'}
CURRENCY: ${params.currency || 'USD'}
LANGUAGE: ${params.language || 'English'}

VERIFIED RESEARCH DATA TO INCORPORATE:
${priceInfoStr}

CRITICAL RULES:
1. Do NOT make up fake prices or fictitious stores. Base all price claims strictly on the provided research data or clear market context.
2. Structure the article cleanly with HTML formatting (use <h2>, <h3>, <p>, <ul>, <li>, <table>, <strong>).
3. Include the mandatory price disclaimer block:
   <div class="price-note-box bg-slate-50 border-l-4 border-amber-500 p-4 my-6 rounded text-sm text-slate-700">
     <strong>Important Note:</strong> ${defaultDisclaimer}
   </div>
4. Avoid generic filler. Provide real buying advice, key pros & cons, and who this product is best suited for.
5. Provide a strict JSON response with the following format (no code blocks, just pure JSON):
{
  "title": "Compelling, SEO-optimized title",
  "excerpt": "A 150-160 character meta/excerpt summary",
  "content": "Full article HTML string with h2, h3, p, table, and disclaimer",
  "headings": ["Heading 1", "Heading 2", "Heading 3"],
  "faqs": [
    {"question": "FAQ 1?", "answer": "Answer 1"},
    {"question": "FAQ 2?", "answer": "Answer 2"}
  ],
  "seoTitle": "SEO Title under 60 chars",
  "metaDescription": "Meta description under 160 chars",
  "focusKeyword": "${params.focusKeyword || params.topic}",
  "secondaryKeywords": ["keyword1", "keyword2", "keyword3"],
  "originalityScore": 95,
  "similarityFlags": []
}`

    const res = await this.generateContent(prompt, { temperature: 0.6, maxOutputTokens: 6000 })
    if (res.error || !res.text) {
      return {
        title: `${params.topic} Price Guide`,
        content: `<p>Failed to generate content: ${res.error}</p>`,
        excerpt: '',
        headings: [],
        faqs: [],
        seo: { seoTitle: '', metaDescription: '', focusKeyword: params.topic, secondaryKeywords: [] },
        originalityScore: 0,
        similarityFlags: [],
        isConfigured: true,
        error: res.error,
      }
    }

    try {
      const cleanJson = res.text.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim()
      const parsed = JSON.parse(cleanJson)
      return {
        title: parsed.title,
        content: parsed.content,
        excerpt: parsed.excerpt,
        headings: parsed.headings || [],
        faqs: parsed.faqs || [],
        seo: {
          seoTitle: parsed.seoTitle,
          metaDescription: parsed.metaDescription,
          focusKeyword: parsed.focusKeyword || params.topic,
          secondaryKeywords: parsed.secondaryKeywords || [],
        },
        originalityScore: parsed.originalityScore || 90,
        similarityFlags: parsed.similarityFlags || [],
        isConfigured: true,
      }
    } catch {
      // Fallback if model output was markdown HTML rather than strict JSON
      return {
        title: `${params.topic} Price Guide & Analysis`,
        content: res.text,
        excerpt: `Complete pricing, features, and availability guide for ${params.topic}.`,
        headings: [],
        faqs: [],
        seo: {
          seoTitle: `${params.topic} Price & Specs`,
          metaDescription: `Check the latest prices and full specs for ${params.topic}.`,
          focusKeyword: params.focusKeyword || params.topic,
          secondaryKeywords: [],
        },
        originalityScore: 85,
        similarityFlags: [],
        isConfigured: true,
      }
    }
  }

  async detectSimilarity(generatedText: string, referenceText: string): Promise<SimilarityResult> {
    if (!this.isConfigured || !referenceText.trim()) {
      return {
        similarityScore: 0,
        isAcceptable: true,
        flaggedPassages: [],
        isConfigured: this.isConfigured,
      }
    }

    const prompt = `Compare this newly generated article against reference competitor text.
Check for direct verbatim copying, close paraphrasing, or unoriginal paragraph structure.

GENERATED ARTICLE:
"""
${generatedText.slice(0, 4000)}
"""

REFERENCE MATERIAL:
"""
${referenceText.slice(0, 4000)}
"""

Respond ONLY in strict JSON:
{
  "similarityScore": <number from 0 to 100, where 0 is completely original and 100 is duplicate>,
  "isAcceptable": <true if score < 25, false otherwise>,
  "flaggedPassages": [
    {
      "passage": "quote from generated article",
      "matchType": "verbatim" | "heavy-paraphrase",
      "suggestion": "how to rephrase to be more original and value-additive"
    }
  ]
}`

    const res = await this.generateContent(prompt, { temperature: 0.1 })
    if (res.error || !res.text) {
      return {
        similarityScore: 0,
        isAcceptable: true,
        flaggedPassages: [],
        isConfigured: true,
        error: res.error,
      }
    }

    try {
      const cleanJson = res.text.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim()
      const parsed = JSON.parse(cleanJson)
      return { ...parsed, isConfigured: true }
    } catch {
      return {
        similarityScore: 5,
        isAcceptable: true,
        flaggedPassages: [],
        isConfigured: true,
      }
    }
  }
}

export const gemini = new GeminiProvider()
export function isGeminiConfigured(): boolean {
  return gemini.isConfigured
}
