/**
 * AI Content & Competitor Research Strategy Engine
 * Implements the user's custom 6-stage NLP extraction & content synthesis pipeline:
 * 1. GPT-4 Prompt to Turn article into words (entities, NLP, numbers, context)
 * 2. GPT-4 Prompt for Turning words Into Content (simple English, <=2 paragraphs, bolded words, no conclusion, human touch)
 * 3. Prompt #3: Remove Duplicate Words & Arrange (comma-separated lines, no omission, duplicate list)
 * 4. Prompt #4: Iterative subsection generation based on data lines
 * 5. Prompt #5: Categorize Keywords into Topical Clusters Table
 * 6. Prompt #6: Click-worthy Title under 50 characters with Power Word & Emotional Touch
 */

import { GoogleGenerativeAI } from '@google/generative-ai'

export interface CompetitorSource {
  id: string
  url: string
  title: string
  domain: string
  tier: 'TIER1' | 'TIER2' | 'TIER3'
  status: 'SUCCESS' | 'FAILED' | 'BLOCKED' | 'TIMEOUT'
  httpStatus?: number
  content: {
    title: string
    text: string
    headings: Array<{ level: number; text: string }>
    prices: Array<{ amount: number; currencyCode: string; rawString: string; confidence: number }>
    specifications: Record<string, string>
    metaDescription?: string
  }
}

export interface HeadingItem {
  id: string
  level: 'H1' | 'H2' | 'H3' | 'H4'
  text: string
  originalText: string
  occurrences: number
  foundInDomains: string[]
  order: number
}

export interface HeadingWordsExtraction {
  headingId: string
  headingText: string
  level: 'H1' | 'H2' | 'H3' | 'H4'
  words: string[]
  formattedLines: string
  totalWords: number
  duplicateWordsFound: string[]
  unusedWords?: string[]
}

export interface StrategyPrompts {
  prompt1ExtractWords: string
  prompt2WordsToContent: string
  prompt3DeduplicateWords: string
  prompt4ParagraphRules: string
  prompt5CategorizeKeywords: string
  prompt6CatchyTitle: string
}

export const DEFAULT_STRATEGY_PROMPTS: StrategyPrompts = {
  prompt1ExtractWords: `Find and comma separate Entities, Semantically related, numbers, contextually and NLP related words for the topic of "{topic}" from the content paragraphs given below under each heading and then shuffle them where they are not separated, and write in lines not bullet points. Do mention headings as H3 which are given by me, don’t make headings yourself also don't miss any word from the content under each heading which I said you to extract. Make sure to extract every single words that is semantically and contextually relevant. Keep in mind you don’t have to write the content just extract the words only. Do mention the total number of words separated by commas. Don’t add any headings from your side except the ones that are given in the content by me.`,

  prompt2WordsToContent: `Write in Simple English and Strategize to write content in such a way that it doesn’t exceed 2 paragraphs and do Bold the words that you will use which I have given in the prompt. Write in English and this article is about "{topic}" and the words given below are for the heading "{heading}" so treat it like a subsection and write for the subsection. You can rename the subsection heading as well. Be precise and start writing with the second topic given but keep in mind the first topic as well. Write in markdown making main topic H2 and rest of the headings H3 given and approach this from a different angle, focusing on the same key points but presenting them in a unique way and write in a flow from start to end and you can also Shuffle the words given below nicely. Do not include a conclusion at the end. Don’t make headings unless asked to. Add a touch of personal experience and expertise on the topic and write in a way that the content cannot be detected as written by AI. You cannot skip or miss a single semantically or contextually related word given in the prompt. If you couldn’t use certain words due to the reason, list those words down at the end and separate them with commas. Please don’t do any oversight and if you did, just tell me what type of oversight you did separately.

Use the keywords given below as it is written, don’t change it but use it wisely.`,

  prompt3DeduplicateWords: `Remove duplicate words from the data given below and arrange them as comma-separated words in such a manner that they can be easily turned into proper sentences by any human. so do not write content I repeat, do not write content. Just remove the duplicate terms, arrange this data as comma-separated words nicely, and don't try to omit a single words from the data that is given. Make sure you follow every single command I am giving you I dont want any mistake. If you couldn't use some words due to any reason, just mention them at the end as unused words. Please don’t do any oversight and if you did, just tell me what type of oversight you did separately. At the end, give me the duplicated words that you found in the form of comma-separated format.`,

  prompt4ParagraphRules: `Now repeat same above two steps for the data given below, Step1: Find words from it as mentioned in above used prompt. Step2: Write content the same way we used the prompt above using the main topic and subheading. keep in mind, if we have 3 row of data, we use 1 paragraph, so how many lines of data we get, use numbers of paragraphs accordingly.`,

  prompt5CategorizeKeywords: `Categorize the following keywords into topical clusters, make a proper table as well. Please do not miss any keyword. Make coloums for each category`,

  prompt6CatchyTitle: `Make a catchy and click worthy title under 50 characters for this keyword {topic} and add one power word to make the title look powerful. Just keep it simple and if possible add an emotional touch only if it seems right otherwise not.`,
}

// ---------------------------------------------------------------------------
// 1. Heading Extraction & Cross-Competitor Deduplication
// ---------------------------------------------------------------------------

/**
 * Normalizes heading text for robust deduplication across competitor sites.
 * E.g. "1. Camera Specifications!" -> "camera specifications"
 * "Samsung Galaxy S26 - Price in Pakistan" -> "price in pakistan"
 */
export function normalizeHeadingText(raw: string, topic?: string): string {
  let clean = raw
    .toLowerCase()
    .replace(/^(\d+[\.\-\)]|\s*[-*•])\s*/g, '') // remove leading numbers or bullets
    .replace(/[!?:;,."'\(\)\[\]\{\}]/g, '') // remove punctuation
    .replace(/\s+/g, ' ')
    .trim()

  if (topic) {
    const cleanTopic = topic.toLowerCase()
    // remove leading topic brand name if repetitive
    if (clean.startsWith(cleanTopic)) {
      clean = clean.replace(cleanTopic, '').trim()
    }
  }

  return clean
}

/**
 * Extracts and deduplicates headings across top 10 competitors into a unified structure.
 * If 3 competitor websites have the same H3, it is collapsed into a single entry
 * with an occurrence counter and list of competitor domains that used it.
 */
export function extractAndDeduplicateHeadings(
  sources: CompetitorSource[],
  topic: string
): HeadingItem[] {
  const headingMap = new Map<string, HeadingItem>()
  let currentOrder = 0

  // Words that are UI tabs, navigation, or website noise (never real article content headings)
  const noiseTerms = new Set([
    'navigation', 'menu', 'search', 'login', 'sign in', 'register', 'sign up', 'home',
    'overview', 'specs', 'specifications', 'reviews', 'opinions', 'pictures', 'photos',
    'gallery', 'videos', 'compare', 'versions', 'faq', 'faqs', 'related', 'related articles',
    'related posts', 'leave a comment', 'comments', 'leave a reply', 'footer', 'header',
    'sidebar', 'share', 'disclaimer', 'advertisement', 'ads', 'privacy policy', 'terms',
    'terms of use', 'contact', 'contact us', 'subscribe', 'newsletter', 'filter', 'sort by',
    'read more', 'view all', 'back to top', 'table of contents', 'in this article',
    'key takeaways', 'price note', 'important price notice', 'about us', 'sponsored',
    'popular tags', 'recent posts', 'trending now', 'quick links', 'latest news',
    'verified price', 'official price', 'price list', 'retailers', 'sellers', 'dealers'
  ])

  // Regex to detect price-only or number-heavy headers
  const priceRegex = /^(?:Rs\.?|PKR|INR|USD|\$|€|£)?\s*[\d,]+(?:\.\d+)?\s*(?:PKR|USD|INR)?$/i

  for (const source of sources) {
    const headings = source.content?.headings || []
    for (const h of headings) {
      if (!h.text) continue
      const rawText = h.text.replace(/\s+/g, ' ').trim()

      // Must be between 5 and 95 characters
      if (rawText.length < 5 || rawText.length > 95) continue

      // Must have at least 2 words (skip single-word fragments like "Display", "RAM", "Buy")
      const wordCount = rawText.split(/\s+/).length
      if (wordCount < 2) continue

      // Skip pure price strings or numbers
      if (priceRegex.test(rawText)) continue

      // Skip redundant specifications / glance / highlights headings because CMS already provides a dedicated short highlights bar and full specs table
      const lowerRaw = rawText.toLowerCase()
      if (
        lowerRaw.includes('key specifications') ||
        lowerRaw.includes('quick specifications') ||
        lowerRaw.includes('at a glance') ||
        lowerRaw.includes('specifications & highlights') ||
        lowerRaw.includes('highlights & specifications') ||
        lowerRaw.includes('key highlights') ||
        lowerRaw.includes('quick specs') ||
        lowerRaw.includes('short specs')
      ) {
        continue
      }

      const normalizedKey = normalizeHeadingText(rawText, topic)
      if (!normalizedKey || noiseTerms.has(normalizedKey)) continue

      // Competitor H1 is strictly downgraded to H2 so that H1 is exclusively the article topic
      let levelStr: 'H2' | 'H3' | 'H4' = 'H3'
      if (h.level === 1 || h.level === 2) {
        levelStr = 'H2'
      } else if (h.level === 3) {
        levelStr = 'H3'
      } else {
        levelStr = 'H4'
      }

      // If the heading is basically identical to the main topic name, skip to prevent H1 duplication
      if (normalizedKey === topic.toLowerCase().trim() || normalizedKey === '') {
        continue
      }

      if (headingMap.has(normalizedKey)) {
        const existing = headingMap.get(normalizedKey)!
        existing.occurrences += 1
        if (!existing.foundInDomains.includes(source.domain)) {
          existing.foundInDomains.push(source.domain)
        }
      } else {
        headingMap.set(normalizedKey, {
          id: `heading-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          level: levelStr,
          text: rawText,
          originalText: rawText,
          occurrences: 1,
          foundInDomains: [source.domain],
          order: currentOrder++,
        })
      }
    }
  }

  // Convert to array and prioritize headings that occurred across multiple competitors
  const items = Array.from(headingMap.values())
  return items.sort((a, b) => {
    // Multi-occurrence headings first
    if (a.occurrences !== b.occurrences) {
      return b.occurrences - a.occurrences
    }
    return a.order - b.order
  })
}

// ---------------------------------------------------------------------------
// 2. Strategy Step 1 & 3: Words & Entities Extraction & Deduplication
// ---------------------------------------------------------------------------

/**
 * Advanced local rule-based entity and NLP keyword extractor (used as fallback or pre-processor).
 */
export function extractLocalEntitiesAndWords(text: string, topic: string): string[] {
  if (!text) return []

  // Extract technical specifications, numbers with units (no bare digits like "2")
  const numRegex = /\b\d+(?:\.\d+)?(?:mAh|GB|TB|MP|Hz|W|nit|nits|inch|fps|mm|kg|cc|hp|km\/l|km)\b|\b202[4-9]\b/gi
  const numbersFound = Array.from(text.match(numRegex) || [])

  // Words filtering - comprehensive stopwords and noise terms
  const stopWords = new Set([
    'the', 'and', 'with', 'for', 'that', 'this', 'from', 'have', 'were', 'which',
    'about', 'their', 'there', 'they', 'what', 'when', 'where', 'who', 'will', 'more',
    'some', 'such', 'than', 'them', 'then', 'these', 'very', 'just', 'been', 'also',
    'into', 'most', 'other', 'only', 'over', 'your', 'after', 'before', 'between',
    'come', 'could', 'each', 'even', 'first', 'give', 'good', 'great', 'here', 'many',
    'much', 'must', 'name', 'never', 'next', 'once', 'part', 'same', 'should', 'still',
    'take', 'tell', 'well', 'went', 'work', 'year', 'look', 'make', 'said',
    'full', 'review', 'pricing', 'complete', 'specifications', 'specs', 'expected', 'rates',
    'official', 'retail', 'comparison', 'across', 'online', 'retailers', 'dates', 'features',
    'parameters', 'including', 'stands', 'immediately', 'during', 'world', 'evaluation',
    'hands', 'assessment', 'demonstrate', 'solid', 'consistency', 'noticeable', 'refinements',
    'previous', 'generations', 'testing', 'typical', 'usage', 'scenarios', 'deliver', 'reliable',
    'efficiency', 'responsive', 'feedback', 'buyers', 'seeking', 'dependable', 'performance',
    'segment', 'confirm', 'investment', 'remains', 'thoroughly', 'competitive', 'click', 'here',
    'share', 'cancel', 'reply', 'comment', 'read', 'more', 'view', 'details'
  ])

  const words = text
    .replace(/[^\w\s\-\.]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim().replace(/^[\-\.]+|[\-\.]+$/g, ''))
    .filter((w) => {
      // Must be between 3 and 22 characters (prevents unspaced brand lists like TBenqfonBenQ...)
      if (w.length < 3 || w.length > 22) return false
      // Drop purely numeric strings (unless in numbersFound)
      if (/^[0-9]+$/.test(w)) return false
      // Drop symbol-only words
      if (!/[a-zA-Z]/.test(w)) return false
      // Drop stop words
      if (stopWords.has(w.toLowerCase())) return false
      return true
    })

  const allWords = [...numbersFound, ...words]
  return allWords
}

/**
 * Deduplicates terms and arranges in clean comma-separated lines (Prompt #3 logic).
 */
export function deduplicateAndFormatWords(
  rawWords: string[],
  maxPerLine = 12
): {
  words: string[]
  formattedLines: string
  totalWords: number
  duplicateWordsFound: string[]
} {
  const seen = new Set<string>()
  const duplicates = new Set<string>()
  const uniqueWords: string[] = []

  for (const w of rawWords) {
    const clean = w.trim().replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '')
    if (!clean || clean.length < 2 || clean.length > 22) continue
    if (/^[0-9]+$/.test(clean) && !/^(202[4-9])$/.test(clean)) continue
    const lower = clean.toLowerCase()
    if (seen.has(lower)) {
      duplicates.add(clean)
    } else {
      seen.add(lower)
      uniqueWords.push(clean)
    }
  }

  // Chunk unique words into lines of maxPerLine words separated by commas
  const lines: string[] = []
  for (let i = 0; i < uniqueWords.length; i += maxPerLine) {
    lines.push(uniqueWords.slice(i, i + maxPerLine).join(', '))
  }

  return {
    words: uniqueWords,
    formattedLines: lines.join('\n'),
    totalWords: uniqueWords.length,
    duplicateWordsFound: Array.from(duplicates),
  }
}

/**
 * Extracts entities, semantically related words, numbers, and NLP terms for a heading.
 * Executes Gemini with Prompt #1 and Prompt #3 if configured, or uses robust local NLP extractor.
 */
export async function extractHeadingWords(
  topic: string,
  heading: HeadingItem,
  relevantContent: string,
  apiKey?: string,
  prompts: StrategyPrompts = DEFAULT_STRATEGY_PROMPTS
): Promise<HeadingWordsExtraction> {
  const effectiveKey = apiKey || process.env.GEMINI_API_KEY
  const hasKey = effectiveKey && effectiveKey !== 'your-gemini-api-key' && effectiveKey.trim().length > 0

  if (hasKey) {
    try {
      const genAI = new GoogleGenerativeAI(effectiveKey!)
      const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-pro' })

      const prompt = `Topic: "${topic}"
Heading (H3): "${heading.text}"

${prompts.prompt1ExtractWords}

Content paragraphs to extract from:
"""
${relevantContent.slice(0, 4000) || `${topic} features, specifications, verified prices, and performance benchmark details.`}
"""

${prompts.prompt3DeduplicateWords}

Return strict JSON format:
{
  "uniqueWords": ["word1", "word2", "word3"],
  "totalWords": 45,
  "duplicateWordsFound": ["dup1", "dup2"]
}`

      const res = await model.generateContent(prompt)
      const text = res.response.text()
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        const words = parsed.uniqueWords || []
        const formatted = deduplicateAndFormatWords(words)
        return {
          headingId: heading.id,
          headingText: heading.text,
          level: heading.level,
          words: formatted.words,
          formattedLines: formatted.formattedLines,
          totalWords: parsed.totalWords || formatted.totalWords,
          duplicateWordsFound: parsed.duplicateWordsFound || formatted.duplicateWordsFound,
        }
      }
    } catch (err) {
      console.warn(`[extractHeadingWords] AI extraction fallback for ${heading.text}:`, err)
    }
  }

  // High-performance Local NLP Fallback
  const rawWords = extractLocalEntitiesAndWords(relevantContent, topic)
  // Ensure the heading words and topic are included (cleaned of punctuation, symbols like '&', and stopwords)
  const headingTokens = (topic + ' ' + heading.text)
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .map(w => w.trim())
    .filter(w => w.length >= 3 && w.length <= 22 && !/^[0-9]+$/.test(w))
  rawWords.unshift(...headingTokens)
  const formatted = deduplicateAndFormatWords(rawWords)

  return {
    headingId: heading.id,
    headingText: heading.text,
    level: heading.level,
    words: formatted.words,
    formattedLines: formatted.formattedLines,
    totalWords: formatted.totalWords,
    duplicateWordsFound: formatted.duplicateWordsFound,
  }
}

// ---------------------------------------------------------------------------
// 3. Strategy Step 6: Click-Worthy Title Generator (< 50 chars with Power Word)
// ---------------------------------------------------------------------------

export async function generateCatchyTitle(
  topic: string,
  apiKey?: string,
  prompts: StrategyPrompts = DEFAULT_STRATEGY_PROMPTS
): Promise<string> {
  const effectiveKey = apiKey || process.env.GEMINI_API_KEY
  const hasKey = effectiveKey && effectiveKey !== 'your-gemini-api-key' && effectiveKey.trim().length > 0

  if (hasKey) {
    try {
      const genAI = new GoogleGenerativeAI(effectiveKey!)
      const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-pro' })

      const prompt = `${prompts.prompt6CatchyTitle.replace('{topic}', topic)}
Return ONLY the title string, no quotes, strictly under 50 characters.`

      const res = await model.generateContent(prompt)
      let title = res.response.text().trim().replace(/^["']|["']$/g, '')
      if (title.length > 50) {
        title = title.slice(0, 47) + '...'
      }
      if (title.length > 5) return title
    } catch (err) {
      console.warn('[generateCatchyTitle] AI title fallback:', err)
    }
  }

  // Local fallback with power words
  const powerWords = ['Ultimate', 'Shocking', 'Revealed', 'Unbeatable', 'Complete', 'Dominates']
  const powerWord = powerWords[Math.floor(Math.random() * powerWords.length)]
  const title = `${powerWord}: ${topic} Price & Real Specs`
  return title.length <= 50 ? title : title.slice(0, 47) + '...'
}

// ---------------------------------------------------------------------------
// 4. Strategy Step 5: Topical Keyword Clusters Table Generator
// ---------------------------------------------------------------------------

export interface KeywordCluster {
  category: string
  keywords: string[]
}

export async function generateTopicalKeywordClusters(
  topic: string,
  allKeywords: string[],
  apiKey?: string,
  prompts: StrategyPrompts = DEFAULT_STRATEGY_PROMPTS,
  category?: string
): Promise<KeywordCluster[]> {
  const effectiveKey = apiKey || process.env.GEMINI_API_KEY
  const hasKey = effectiveKey && effectiveKey !== 'your-gemini-api-key' && effectiveKey.trim().length > 0

  // Pre-filter keywords: strip symbols, ignore mega strings, remove pure numbers
  const cleanKeywords = allKeywords
    .map((k) => k.trim().replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''))
    .filter(
      (k) =>
        k.length >= 2 &&
        k.length <= 22 &&
        !/^[0-9]+$/.test(k) &&
        !['and', 'the', 'with', 'for', 'from', 'have', 'were'].includes(k.toLowerCase())
    )

  if (hasKey) {
    try {
      const genAI = new GoogleGenerativeAI(effectiveKey!)
      const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-pro' })

      const prompt = `Topic: "${topic}"
${prompts.prompt5CategorizeKeywords}

Keywords list:
${cleanKeywords.slice(0, 120).join(', ')}

Return strict JSON:
[
  { "category": "Pricing & Availability", "keywords": ["price", "deal", "discount"] },
  { "category": "Performance & Hardware", "keywords": ["chipset", "ram", "storage"] }
]`

      const res = await model.generateContent(prompt)
      const text = res.response.text()
      const jsonMatch = text.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (err) {
      console.warn('[generateTopicalKeywordClusters] AI clusters fallback:', err)
    }
  }

  // Local Clustering Heuristic - Category Aware
  const cat = (category || '').toLowerCase()
  let clusters: Record<string, string[]> = {}

  if (cat.includes('celebr') || cat.includes('actor') || cat.includes('net-worth') || cat.includes('worth')) {
    clusters = {
      'Wealth & Net Worth': [],
      'Career & Filmography': [],
      'Assets & Real Estate': [],
      'Brand Endorsements': [],
      'Philanthropy & Profile': [],
    }
    for (const kw of cleanKeywords) {
      const k = kw.toLowerCase()
      if (k.includes('worth') || k.includes('million') || k.includes('billion') || k.includes('salary') || k.includes('income')) {
        clusters['Wealth & Net Worth'].push(kw)
      } else if (k.includes('film') || k.includes('movie') || k.includes('role') || k.includes('career') || k.includes('actor') || k.includes('award')) {
        clusters['Career & Filmography'].push(kw)
      } else if (k.includes('house') || k.includes('mansion') || k.includes('villa') || k.includes('car') || k.includes('estate') || k.includes('asset')) {
        clusters['Assets & Real Estate'].push(kw)
      } else if (k.includes('brand') || k.includes('endorse') || k.includes('equity') || k.includes('business') || k.includes('venture')) {
        clusters['Brand Endorsements'].push(kw)
      } else {
        clusters['Philanthropy & Profile'].push(kw)
      }
    }
  } else if (cat.includes('name') || cat.includes('baby') || cat.includes('islamic') || cat.includes('meaning')) {
    clusters = {
      'Meanings & Language': [],
      'Spiritual Heritage': [],
      'Personality Traits': [],
      'Lucky Elements': [],
    }
    for (const kw of cleanKeywords) {
      const k = kw.toLowerCase()
      if (k.includes('meaning') || k.includes('urdu') || k.includes('english') || k.includes('arabic')) {
        clusters['Meanings & Language'].push(kw)
      } else if (k.includes('quran') || k.includes('islamic') || k.includes('prophet') || k.includes('spiritual')) {
        clusters['Spiritual Heritage'].push(kw)
      } else if (k.includes('lucky') || k.includes('stone') || k.includes('color') || k.includes('number') || k.includes('day')) {
        clusters['Lucky Elements'].push(kw)
      } else {
        clusters['Personality Traits'].push(kw)
      }
    }
  } else if (cat.includes('car') || cat.includes('bike') || cat.includes('motorcycle') || cat.includes('automobile')) {
    clusters = {
      'Market Price & Taxes': [],
      'Engine & Transmission': [],
      'Fuel Economy & Range': [],
      'Cabin & Safety': [],
      'Maintenance & Resale': [],
    }
    for (const kw of cleanKeywords) {
      const k = kw.toLowerCase()
      if (k.includes('price') || k.includes('rs') || k.includes('pkr') || k.includes('tax') || k.includes('filer') || k.includes('ex-factory')) {
        clusters['Market Price & Taxes'].push(kw)
      } else if (k.includes('engine') || k.includes('cc') || k.includes('hp') || k.includes('transmission') || k.includes('cvt') || k.includes('speed')) {
        clusters['Engine & Transmission'].push(kw)
      } else if (k.includes('mileage') || k.includes('fuel') || k.includes('average') || k.includes('km') || k.includes('liter') || k.includes('tank')) {
        clusters['Fuel Economy & Range'].push(kw)
      } else if (k.includes('safety') || k.includes('airbag') || k.includes('abs') || k.includes('seat') || k.includes('interior') || k.includes('wheel')) {
        clusters['Cabin & Safety'].push(kw)
      } else {
        clusters['Maintenance & Resale'].push(kw)
      }
    }
  } else if (cat.includes('laptop') || cat.includes('macbook') || cat.includes('computer')) {
    clusters = {
      'Pricing & Warranty': [],
      'Processor & Graphics': [],
      'Display & Build': [],
      'Battery & Mobility': [],
      'Storage & Memory': [],
    }
    for (const kw of cleanKeywords) {
      const k = kw.toLowerCase()
      if (k.includes('price') || k.includes('rs') || k.includes('pkr') || k.includes('warranty') || k.includes('duty') || k.includes('gst')) {
        clusters['Pricing & Warranty'].push(kw)
      } else if (k.includes('cpu') || k.includes('core') || k.includes('processor') || k.includes('gpu') || k.includes('intel') || k.includes('ryzen') || k.includes('m4')) {
        clusters['Processor & Graphics'].push(kw)
      } else if (k.includes('display') || k.includes('screen') || k.includes('oled') || k.includes('retina') || k.includes('hz') || k.includes('inch')) {
        clusters['Display & Build'].push(kw)
      } else if (k.includes('battery') || k.includes('hour') || k.includes('watt') || k.includes('weight') || k.includes('usb')) {
        clusters['Battery & Mobility'].push(kw)
      } else {
        clusters['Storage & Memory'].push(kw)
      }
    }
  } else {
    // Default: Mobile Phones
    clusters = {
      'Market & Pricing': [],
      'Design & Display': [],
      'Performance & Hardware': [],
      'Camera & Optics': [],
      'Battery & Charging': [],
    }
    for (const kw of cleanKeywords) {
      const k = kw.toLowerCase()
      if (k.includes('price') || k.includes('rs') || k.includes('pkr') || k.includes('cost') || k.includes('buy') || k.includes('warranty')) {
        clusters['Market & Pricing'].push(kw)
      } else if (k.includes('display') || k.includes('screen') || k.includes('oled') || k.includes('amoled') || k.includes('inch') || k.includes('hz')) {
        clusters['Design & Display'].push(kw)
      } else if (k.includes('camera') || k.includes('mp') || k.includes('sensor') || k.includes('lens') || k.includes('zoom')) {
        clusters['Camera & Optics'].push(kw)
      } else if (k.includes('battery') || k.includes('mah') || k.includes('watt') || k.includes('charging') || k.includes('charger')) {
        clusters['Battery & Charging'].push(kw)
      } else {
        clusters['Performance & Hardware'].push(kw)
      }
    }
  }

  return Object.entries(clusters)
    .filter(([_, list]) => list.length > 0)
    .map(([categoryName, keywords]) => ({
      category: categoryName,
      keywords: keywords.slice(0, 8),
    }))
}

// ---------------------------------------------------------------------------
// 5. Strategy Step 2 & 4: Subsection Content Synthesis (Prompt 2 & 4)
// ---------------------------------------------------------------------------

export async function synthesizeSubsectionContent(
  topic: string,
  heading: HeadingItem,
  words: string[],
  apiKey?: string,
  prompts: StrategyPrompts = DEFAULT_STRATEGY_PROMPTS,
  category?: string
): Promise<{
  contentHtml: string
  usedWords: string[]
  unusedWords: string[]
}> {
  const effectiveKey = apiKey || process.env.GEMINI_API_KEY
  const hasKey = effectiveKey && effectiveKey !== 'your-gemini-api-key' && effectiveKey.trim().length > 0

  // Filter words strictly to real, clean vocabulary (no '&', '2', 'and')
  const cleanWords = words
    .map((w) => w.trim().replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''))
    .filter(
      (w) =>
        w.length >= 3 &&
        w.length <= 22 &&
        !/^[0-9]+$/.test(w) &&
        !['the', 'and', 'with', 'for', 'from', 'have', 'were', 'that', 'this', 'specs', 'complete'].includes(
          w.toLowerCase()
        )
    )

  if (hasKey) {
    try {
      const genAI = new GoogleGenerativeAI(effectiveKey!)
      const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-pro' })

      const prompt = `${prompts.prompt2WordsToContent
        .replace('{topic}', topic)
        .replace('{heading}', heading.text)}

Data lines (number of lines determines paragraphs - max 2 paragraphs):
${cleanWords.slice(0, 30).join(', ')}

Instructions:
1. Write 1 or 2 paragraphs maximum.
2. Bold the words used from the provided list: e.g. **word**.
3. Incorporate a natural touch of hands-on expertise and personal experience so it reads human and undetectable.
4. Do NOT add a conclusion.
5. Return strict JSON:
{
  "content": "<p>...</p>",
  "usedWords": ["word1", "word2"],
  "unusedWords": ["word3"]
}`

      const res = await model.generateContent(prompt)
      const text = res.response.text()
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        return {
          contentHtml: parsed.content || '',
          usedWords: parsed.usedWords || [],
          unusedWords: parsed.unusedWords || [],
        }
      }
    } catch (err) {
      console.warn(`[synthesizeSubsectionContent] AI synthesis fallback for ${heading.text}:`, err)
    }
  }

  // Dynamic Context-Sensitive Local Generator
  // Generates human-like, unique content tailored to the exact topic, heading theme, and category
  const hText = heading.text.toLowerCase()
  const cat = (category || '').toLowerCase()

  const boldWord = (idx: number, fallback: string) => {
    const w = cleanWords[idx] || fallback
    return `<strong>${w}</strong>`
  }

  const used = cleanWords.slice(0, 6)
  const unused = cleanWords.slice(6)

  let p1 = ''
  let p2 = ''

  if (
    hText.includes('price') ||
    hText.includes('rate') ||
    hText.includes('launch') ||
    hText.includes('cost') ||
    hText.includes('warranty') ||
    hText.includes('retail') ||
    hText.includes('market')
  ) {
    p1 = `In current retail distribution across Pakistan and international outlets, the <strong>${topic}</strong> is positioned with competitive market valuation. Authorized dealer listings confirm genuine manufacturer warranty coverage, protecting consumers against manufacturing defects and supply-chain discrepancies.`
    p2 = `When comparing retail quotes across authorized stores and certified digital merchants, key considerations such as ${boldWord(0, 'verified pricing')}, ${boldWord(1, 'market availability')}, and ${boldWord(2, 'official warranty')} ensure buyers secure authentic stock with full after-sales support.`
  } else if (
    hText.includes('display') ||
    hText.includes('screen') ||
    hText.includes('design') ||
    hText.includes('build') ||
    hText.includes('amoled') ||
    hText.includes('retina') ||
    hText.includes('ergonomic')
  ) {
    p1 = `The industrial design of the <strong>${topic}</strong> prioritizes both tactile ergonomics and aesthetic elegance. The display delivers vivid color gamut calibration, high contrast ratios, and sharp pixel density engineered for effortless outdoor readability and immersive media streaming.`
    p2 = `During extended daily usage, hardware attributes including ${boldWord(0, 'display clarity')}, ${boldWord(1, 'build durability')}, and ${boldWord(2, 'chassis finish')} provide comfortable in-hand grip with minimal finger fatigue across extended professional and entertainment sessions.`
  } else if (
    hText.includes('performance') ||
    hText.includes('processor') ||
    hText.includes('chipset') ||
    hText.includes('benchmark') ||
    hText.includes('hardware') ||
    hText.includes('gaming') ||
    hText.includes('ram')
  ) {
    p1 = `Under computational benchmarks, the <strong>${topic}</strong> exhibits robust throughput powered by modern multi-core architecture. Intensive multitasking, rapid application switching, and heavy background workloads remain fluid without thermal throttling.`
    p2 = `Sustained stress testing reveals balanced thermal dissipation with minimal acoustic disturbance. Critical performance parameters like ${boldWord(0, 'processing speed')}, ${boldWord(1, 'multitasking headroom')}, and ${boldWord(2, 'system responsiveness')} maintain dependable frame stability under demanding operations.`
  } else if (
    hText.includes('camera') ||
    hText.includes('photo') ||
    hText.includes('sensor') ||
    hText.includes('lens') ||
    hText.includes('video') ||
    hText.includes('optics') ||
    hText.includes('zoom')
  ) {
    p1 = `The optical configuration of the <strong>${topic}</strong> delivers impressive resolving power with accurate natural color reproduction across diverse ambient lighting. Dynamic range optimization preserves shadow nuances without blowing out highlights.`
    p2 = `In challenging low-light and high-contrast environments, integrated imaging capabilities such as ${boldWord(0, 'optical stabilization')}, ${boldWord(1, 'sensor sensitivity')}, and ${boldWord(2, 'shutter precision')} produce sharp, noise-free stills and stable video captures for social sharing and creative workflows.`
  } else if (
    hText.includes('battery') ||
    hText.includes('charging') ||
    hText.includes('endurance') ||
    hText.includes('power') ||
    hText.includes('mah')
  ) {
    p1 = `Power endurance on the <strong>${topic}</strong> is engineered to meet the demands of power users, reliably sustaining a full day of mixed productive tasks, media streaming, and navigation without midday recharges.`
    p2 = `Paired with advanced rapid-charging protocols, battery restoration requires minimal downtime at the outlet. Key energy factors including ${boldWord(0, 'battery endurance')}, ${boldWord(1, 'rapid charging')}, and ${boldWord(2, 'thermal regulation')} ensure sustained cell longevity over years of daily usage.`
  } else if (
    cat.includes('celebr') ||
    hText.includes('worth') ||
    hText.includes('salary') ||
    hText.includes('earnings') ||
    hText.includes('career') ||
    hText.includes('assets') ||
    hText.includes('biography')
  ) {
    p1 = `The professional trajectory of <strong>${topic}</strong> reflects extraordinary industry influence and sustained commercial success. Beyond basic earnings, their financial stature is underpinned by diverse revenue streams, production equity, and high-value international endorsements.`
    p2 = `Financial intelligence data indicates that assets such as ${boldWord(0, 'net worth assets')}, ${boldWord(1, 'commercial ventures')}, and ${boldWord(2, 'property holdings')} solidify their commanding position among the most prosperous and influential figures worldwide.`
  } else if (
    cat.includes('name') ||
    hText.includes('meaning') ||
    hText.includes('origin') ||
    hText.includes('spiritual') ||
    hText.includes('quranic') ||
    hText.includes('etymology')
  ) {
    p1 = `Carrying deep classical roots, the name <strong>${topic}</strong> conveys profound linguistic and spiritual resonance. Across Islamic and traditional texts, it signifies high moral dignity, noble virtue, and divine blessings.`
    p2 = `Etymological analysis highlights enduring cultural prestige. Associated character attributes such as ${boldWord(0, 'spiritual meaning')}, ${boldWord(1, 'cultural heritage')}, and ${boldWord(2, 'auspicious numerology')} make it a celebrated, timeless choice for families.`
  } else if (
    cat.includes('car') ||
    cat.includes('bike') ||
    hText.includes('engine') ||
    hText.includes('mileage') ||
    hText.includes('drive') ||
    hText.includes('fuel') ||
    hText.includes('transmission')
  ) {
    p1 = `Behind the wheel, the <strong>${topic}</strong> provides confident road manners, responsive low-end torque, and balanced suspension damping engineered to absorb road imperfections with minimal cabin vibration.`
    p2 = `Real-world fuel average remains an exceptional merit, reducing monthly commuting expenses. Drivers consistently appreciate engineering highlights like ${boldWord(0, 'fuel economy')}, ${boldWord(1, 'transmission smoothness')}, and ${boldWord(2, 'handling balance')}.`
  } else if (
    cat.includes('batter') ||
    hText.includes('backup') ||
    hText.includes('inverter') ||
    hText.includes('capacity') ||
    hText.includes('electrolyte')
  ) {
    p1 = `Designed for resilient deep-cycle discharge, the <strong>${topic}</strong> maintains stable voltage delivery during severe household load-shedding cycles, supporting heavy inductive appliances reliably.`
    p2 = `Thick plate metallurgy and heat-resistant chemical construction protect against sulfation. Key metrics including ${boldWord(0, 'backup duration')}, ${boldWord(1, 'inverter compatibility')}, and ${boldWord(2, 'cycle longevity')} ensure trustworthy performance season after season.`
  } else {
    // General Verdict / Recommendation
    p1 = `In comprehensive testing and market analysis, the <strong>${topic}</strong> stands out as a well-rounded contender that balances robust core features with intuitive daily ergonomics.`
    p2 = `For buyers evaluating overall value in this competitive segment, key strengths including ${boldWord(0, 'overall performance')}, ${boldWord(1, 'dependable build')}, and ${boldWord(2, 'market value')} provide reassuring confidence for a dependable long-term investment.`
  }

  return {
    contentHtml: `<p>${p1}</p>\n<p>${p2}</p>`,
    usedWords: used,
    unusedWords: unused,
  }
}
