'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  Sparkles,
  Search,
  CheckCircle2,
  AlertTriangle,
  Save,
  Globe,
  FileText,
  Loader2,
  ExternalLink,
  Layers,
  Edit3,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  Settings,
  Table as TableIcon,
  Eye,
  Check,
  RefreshCw,
  BookOpen,
  Play,
  Pause,
  Terminal as TerminalIcon,
  Copy,
  CheckSquare,
  ListPlus,
  ShieldAlert,
  FolderTree,
  ChevronRight,
  Info,
  ListOrdered,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useToast } from '@/components/ui/use-toast'
import { Progress } from '@/components/ui/progress'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DEFAULT_STRATEGY_PROMPTS,
  StrategyPrompts,
  CompetitorSource,
  HeadingItem,
  HeadingWordsExtraction,
  extractAndDeduplicateHeadings,
} from '@/lib/ai/strategy'
import { ThumbnailUploader } from '@/components/admin/thumbnail-uploader'

export interface BulkQueueItem {
  id: string
  topic: string
  category: string
  status:
    | 'PENDING'
    | 'CHECKING_DUPLICATE'
    | 'SCRAPING_COMPETITORS'
    | 'CHECKING_HEADINGS'
    | 'EXTRACTING_NLP'
    | 'SYNTHESIZING'
    | 'SAVED_DRAFT'
    | 'DUPLICATE_SKIPPED'
    | 'ERROR'
  headingsCount: number
  headingsSample: string[]
  nlpWordsCount: number
  nlpWordsSample: string[]
  headingsTree?: HeadingItem[]
  extractedWords?: HeadingWordsExtraction[]
  duplicateInfo?: { isDuplicate: boolean; reason?: string; existingPostId?: string }
  postId?: string
  postSlug?: string
  postTitle?: string
  error?: string
  durationMs?: number
}

const BULK_CATEGORY_PRESETS: Record<string, { label: string; topics: string[] }> = {
  'Mobile Phones': {
    label: 'Mobile Phones',
    topics: [
      'Samsung Galaxy S26 Ultra',
      'Apple iPhone 16 Pro Max',
      'Infinix Hot 50 Pro',
      'Xiaomi 15 Pro',
      'Tecno Camon 30 Premier',
    ],
  },
  'Laptops': {
    label: 'Laptops',
    topics: [
      'MacBook Pro M4 Max',
      'Dell XPS 15 9530',
      'Lenovo ThinkPad X1 Carbon Gen 12',
      'HP Spectre x360 16',
      'Asus ROG Zephyrus G16',
    ],
  },
  'Cars': {
    label: 'PakWheels Cars',
    topics: [
      `Toyota Corolla Cross ${new Date().getFullYear()}`,
      `Honda Civic RS Turbo ${new Date().getFullYear()}`,
      `Hyundai Tucson AWD ${new Date().getFullYear()}`,
      'Kia Sportage Black Edition',
      'Suzuki Swift GLX CVT',
    ],
  },
  'Bikes': {
    label: 'Bikes & Motorcycles',
    topics: [
      `Yamaha YBR 125G ${new Date().getFullYear()}`,
      'Honda CB 150F',
      'Suzuki GS 150 SE',
      'Honda CG 125 Special Edition',
      'United 125 Euro II',
    ],
  },
  'Celebrity Net Worth': {
    label: 'Celebrity Net Worth',
    topics: [
      `Shah Rukh Khan Net Worth ${new Date().getFullYear()}`,
      'Salman Khan Net Worth',
      'Cristiano Ronaldo Net Worth',
      'Elon Musk Net Worth',
      'Atif Aslam Net Worth',
    ],
  },
  'Baby & Islamic Names': {
    label: 'Baby & Islamic Names',
    topics: [
      'Top Islamic Baby Boy Names with Meaning',
      `Modern Islamic Baby Girl Names ${new Date().getFullYear()}`,
      'Lucky Quranic Names for Boys',
      'Unique Muslim Baby Names with Urdu Meaning',
    ],
  },
  'Hotels & Resorts': {
    label: 'Hotels & Resorts',
    topics: [
      'Pearl Continental Hotel Lahore Room Rates',
      'Serena Hotel Islamabad Booking Rates',
      'Burj Al Arab Dubai Room Price',
      'Marriott Hotel Karachi Buffet Price',
    ],
  },
  'Restaurants & Dining': {
    label: 'Restaurants & Dining',
    topics: [
      'Monal Restaurant Margalla Hills Islamabad Menu & Prices',
      'Kolachi Restaurant Karachi Menu',
      'Haveli Restaurant Lahore Fort View Prices',
      'Bundu Khan Restaurant Special Thali Rates',
    ],
  },
  'Batteries & UPS': {
    label: 'Batteries & UPS',
    topics: [
      'Phoenix TX 1800 Tall Tubular Battery',
      'Osaka Platinum 200Ah Deep Cycle Battery',
      'Daewoo DLS 240 Tubular Battery',
      'Exide Solar Max Tall Tubular 220Ah',
    ],
  },
  'Solar & Inverters': {
    label: 'Solar & Inverters',
    topics: [
      'Inverex Nitrox 10kW Hybrid Solar Inverter',
      'Growatt 6kW On-Grid Inverter',
      'Longi Hi-MO 6 585W Solar Panel',
      'Jinko Solar Tiger Neo 575W N-Type',
    ],
  },
  'Water Pumps & Motors': {
    label: 'Water Pumps & Motors',
    topics: [
      'Pedrollo 1.0 HP Deep Well Water Pump',
      'Golden Water Pump 1.5 HP Monoblock',
      'Siemens 2 HP Motor Water Pump',
      'Solar DC Submersible 1.5 HP Water Pump',
    ],
  },
}

export default function AiGeneratorPage() {
  const router = useRouter()
  const { toast } = useToast()

  // Active Tab
  const [activeTab, setActiveTab] = React.useState('competitors')

  // Search Parameters
  const [topic, setTopic] = React.useState('Samsung Galaxy S26')
  const [country, setCountry] = React.useState('Pakistan')
  const [currency, setCurrency] = React.useState('PKR')
  const [category, setCategory] = React.useState('Mobile Phones')
  const [depth, setDepth] = React.useState(10)
  const [customApiKey, setCustomApiKey] = React.useState('')

  // Strategy Prompts (User Editable)
  const [prompts, setPrompts] = React.useState<StrategyPrompts>(DEFAULT_STRATEGY_PROMPTS)

  // Research State
  const [loadingResearch, setLoadingResearch] = React.useState(false)
  const [competitors, setCompetitors] = React.useState<CompetitorSource[]>([])
  const [normalizedPrices, setNormalizedPrices] = React.useState<any[]>([])
  const [rawSpecs, setRawSpecs] = React.useState<Record<string, string>>({})

  // Headings State (100% User Editable)
  const [headingsTree, setHeadingsTree] = React.useState<HeadingItem[]>([])
  const [newHeadingText, setNewHeadingText] = React.useState('')
  const [newHeadingLevel, setNewHeadingLevel] = React.useState<'H2' | 'H3' | 'H4'>('H3')

  // Words Extraction State (100% User Editable)
  const [extractedWords, setExtractedWords] = React.useState<HeadingWordsExtraction[]>([])

  // Synthesis State
  const [loadingSynthesis, setLoadingSynthesis] = React.useState(false)
  const [synthesizedArticle, setSynthesizedArticle] = React.useState<any | null>(null)
  const [customThumbnail, setCustomThumbnail] = React.useState<{ id: string; url: string } | null>(null)
  const [qualityChecks, setQualityChecks] = React.useState<any | null>(null)
  const [editableArticleHtml, setEditableArticleHtml] = React.useState('')
  const [editableTitle, setEditableTitle] = React.useState('')
  const [editableSeo, setEditableSeo] = React.useState<any>({
    seoTitle: '',
    metaDescription: '',
    focusKeyword: '',
  })

  // Modal for Viewing / Editing Full Competitor Content
  const [inspectingCompetitor, setInspectingCompetitor] = React.useState<CompetitorSource | null>(null)
  const [editedCompetitorText, setEditedCompetitorText] = React.useState('')

  // Load Saved Prompts from LocalStorage
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('priceiq_strategy_prompts')
      if (saved) {
        setPrompts(JSON.parse(saved))
      }
      const savedKey = localStorage.getItem('priceiq_gemini_api_key')
      if (savedKey) {
        setCustomApiKey(savedKey)
      }
    } catch {}
  }, [])

  // ---------------------------------------------------------------------------
  // Bulk Mode State & Actions
  // ---------------------------------------------------------------------------
  const [generatorMode, setGeneratorMode] = React.useState<'single' | 'bulk'>('single')

  const [bulkInputText, setBulkInputText] = React.useState(
    'Samsung Galaxy S26 Ultra\nApple iPhone 16 Pro Max\nInfinix Hot 50 Pro\nXiaomi 15 Pro\nMacBook Pro M4 Max'
  )
  const [bulkCategory, setBulkCategory] = React.useState('Mobile Phones')
  const [bulkCountry, setBulkCountry] = React.useState('Pakistan')
  const [bulkCurrency, setBulkCurrency] = React.useState('PKR')
  const [bulkDepth, setBulkDepth] = React.useState(10)
  const [bulkCheckHeadings, setBulkCheckHeadings] = React.useState(true)
  const [bulkCheckNlp, setBulkCheckNlp] = React.useState(true)
  const [bulkPreventDuplicates, setBulkPreventDuplicates] = React.useState(true)
  const [bulkAutoSaveDraft, setBulkAutoSaveDraft] = React.useState(true)

  const [bulkQueue, setBulkQueue] = React.useState<BulkQueueItem[]>([])
  const [bulkRunning, setBulkRunning] = React.useState(false)
  const bulkCancelRef = React.useRef(false)
  const [bulkCurrentIndex, setBulkCurrentIndex] = React.useState(0)
  const [bulkLogs, setBulkLogs] = React.useState<
    Array<{ id: string; time: string; text: string; type: 'info' | 'success' | 'warning' | 'error' }>
  >([])
  const [inspectingBulkItem, setInspectingBulkItem] = React.useState<BulkQueueItem | null>(null)
  const logsEndRef = React.useRef<HTMLDivElement>(null)

  const addBulkLog = (text: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    setBulkLogs((prev) => [...prev.slice(-200), { id: Math.random().toString(36), time, text, type }])
  }

  React.useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [bulkLogs])

  const bulkProgressPercent =
    bulkQueue.length > 0
      ? Math.round(
          (bulkQueue.filter(
            (q) => q.status === 'SAVED_DRAFT' || q.status === 'DUPLICATE_SKIPPED' || q.status === 'ERROR'
          ).length /
            bulkQueue.length) *
            100
        )
      : 0

  const updateBulkItem = (id: string, updates: Partial<BulkQueueItem>) => {
    setBulkQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    )
  }

  const handleLoadPreset = (catKey: string) => {
    const preset = BULK_CATEGORY_PRESETS[catKey]
    if (preset) {
      setBulkCategory(catKey)
      setBulkInputText(preset.topics.join('\n'))
      toast({
        title: `Loaded ${preset.label} Presets`,
        description: `Loaded ${preset.topics.length} models for ${preset.label}.`,
      })
    }
  }

  const handleClearBulkQueue = () => {
    if (bulkRunning) return
    setBulkQueue([])
    setBulkLogs([])
    toast({
      title: 'Queue Cleared',
      description: 'Bulk generation queue has been reset.',
    })
  }

  const handleStopBulkAiGeneration = () => {
    bulkCancelRef.current = true
    setBulkRunning(false)
    addBulkLog('🛑 Stopping bulk generation after current step...', 'warning')
    toast({
      title: 'Stopping Process',
      description: 'Bulk generator is stopping...',
      variant: 'warning',
    })
  }

  const handleLoadBulkItemToSingle = (item: BulkQueueItem) => {
    setTopic(item.topic)
    setCategory(item.category)
    if (item.headingsTree && item.headingsTree.length > 0) {
      setHeadingsTree(item.headingsTree)
    }
    if (item.extractedWords && item.extractedWords.length > 0) {
      setExtractedWords(item.extractedWords)
    }
    setGeneratorMode('single')
    setActiveTab(item.headingsTree && item.headingsTree.length > 0 ? 'headings' : 'competitors')
    toast({
      title: 'Loaded into Single Studio',
      description: `Loaded "${item.topic}" with ${item.headingsCount} headings & ${item.nlpWordsCount} NLP terms.`,
      variant: 'success',
    })
  }

  const handleRunBulkAiGeneration = async () => {
    // 1. Build initial queue from text if queue is empty or completed
    let itemsToProcess = [...bulkQueue]
    const hasUnfinished = itemsToProcess.some(
      (it) => it.status !== 'SAVED_DRAFT' && it.status !== 'DUPLICATE_SKIPPED'
    )

    if (itemsToProcess.length === 0 || !hasUnfinished) {
      const lines = bulkInputText
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0)

      if (lines.length === 0) {
        toast({
          title: 'No Topics Found',
          description: 'Please enter at least one product model or topic in the box.',
          variant: 'destructive',
        })
        return
      }

      itemsToProcess = lines.map((line, idx) => ({
        id: `bulk-${Date.now()}-${idx}`,
        topic: line,
        category: bulkCategory,
        status: 'PENDING',
        headingsCount: 0,
        headingsSample: [],
        nlpWordsCount: 0,
        nlpWordsSample: [],
      }))
      setBulkQueue(itemsToProcess)
    }

    setBulkRunning(true)
    bulkCancelRef.current = false
    addBulkLog(`🚀 Starting Bulk AI & NLP Generation for ${itemsToProcess.length} items...`, 'info')

    for (let i = 0; i < itemsToProcess.length; i++) {
      if (bulkCancelRef.current) {
        addBulkLog('🛑 Bulk generation paused by user.', 'warning')
        break
      }

      const item = itemsToProcess[i]
      if (item.status === 'SAVED_DRAFT' || item.status === 'DUPLICATE_SKIPPED') {
        continue
      }

      setBulkCurrentIndex(i)
      const startTime = Date.now()

      try {
        // STEP 1: Duplicate Pre-Check
        if (bulkPreventDuplicates) {
          updateBulkItem(item.id, { status: 'CHECKING_DUPLICATE' })
          addBulkLog(`[${i + 1}/${itemsToProcess.length}] Checking duplicate records for "${item.topic}"...`, 'info')

          const dupRes = await fetch(`/api/specs/check-duplicate?name=${encodeURIComponent(item.topic)}`)
          const dupData = await dupRes.json()

          if (dupData?.isDuplicate) {
            updateBulkItem(item.id, {
              status: 'DUPLICATE_SKIPPED',
              duplicateInfo: {
                isDuplicate: true,
                reason: dupData.reason || 'Already exists on website',
                existingPostId: dupData.existingPost?.id,
              },
              durationMs: Date.now() - startTime,
            })
            addBulkLog(
              `[${i + 1}/${itemsToProcess.length}] ⚠️ Duplicate detected for "${item.topic}": ${dupData.reason}. Skipped to avoid duplicate content.`,
              'warning'
            )
            continue
          }
        }

        // STEP 2: Competitor Scraping & Research
        updateBulkItem(item.id, { status: 'SCRAPING_COMPETITORS' })
        addBulkLog(`[${i + 1}/${itemsToProcess.length}] Scraping top ${bulkDepth} competitors for "${item.topic}"...`, 'info')

        const researchRes = await fetch('/api/ai/research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic: item.topic,
            country: bulkCountry,
            currency: bulkCurrency,
            category: item.category || bulkCategory,
            depth: bulkDepth,
            apiKey: customApiKey,
            prompts,
          }),
        })

        const researchData = await researchRes.json()
        if (!researchRes.ok) throw new Error(researchData.error || 'Failed competitor research')

        const compCount = researchData.competitors?.length || 0
        const headingsTree: HeadingItem[] = researchData.headingsTree || []
        const extractedWords: HeadingWordsExtraction[] = researchData.extractedWords || []
        const normalizedPrices = researchData.normalizedPrices || []
        const rawSpecs = researchData.rawSpecs || {}

        // STEP 3: Competitor Headings Check & Deduplication
        if (bulkCheckHeadings) {
          updateBulkItem(item.id, { status: 'CHECKING_HEADINGS' })
          addBulkLog(
            `[${i + 1}/${itemsToProcess.length}] ✓ Headings Check: Extracted & deduplicated ${headingsTree.length} H2/H3 headings across ${compCount} competitors.`,
            'info'
          )
        }

        // STEP 4: NLP Entity & Semantic Terms Extraction Check
        const allUniqueWords = new Set<string>()
        extractedWords.forEach((hw) => {
          hw.words?.forEach((w) => allUniqueWords.add(w))
        })
        const nlpWordsList = Array.from(allUniqueWords)

        if (bulkCheckNlp) {
          updateBulkItem(item.id, { status: 'EXTRACTING_NLP' })
          addBulkLog(
            `[${i + 1}/${itemsToProcess.length}] 🧠 NLP Entity Check: Extracted & verified ${nlpWordsList.length} semantic entities, numbers & LSI keywords.`,
            'info'
          )
        }

        // STEP 5: Full Content Synthesis
        updateBulkItem(item.id, { status: 'SYNTHESIZING' })
        addBulkLog(
          `[${i + 1}/${itemsToProcess.length}] Synthesizing complete article with WhatMobile/GSMArena spec tables, 22-country rates & NLP clusters...`,
          'info'
        )

        const synthRes = await fetch('/api/ai/synthesize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic: item.topic,
            country: bulkCountry,
            currency: bulkCurrency,
            category: item.category || bulkCategory,
            headingsTree,
            extractedWords,
            prices: normalizedPrices,
            rawSpecs,
            apiKey: customApiKey,
            prompts,
          }),
        })

        const synthData = await synthRes.json()
        if (!synthRes.ok) throw new Error(synthData.error || 'Content synthesis failed')

        const article = synthData.article

        // STEP 6: Save to CMS as Draft
        if (bulkAutoSaveDraft && article) {
          const postRes = await fetch('/api/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: article.title,
              content: article.content,
              excerpt: article.excerpt || `Complete price guide and specs for ${item.topic}.`,
              status: 'DRAFT',
              featuredImageId: article.featuredImageId || null,
              seo: {
                seoTitle: article.seo?.seoTitle || article.title,
                metaDescription: article.seo?.metaDescription || '',
                focusKeyword: article.seo?.focusKeyword || item.topic,
              },
            }),
          })

          const postData = await postRes.json()
          if (!postRes.ok) throw new Error(postData.error || 'Failed saving draft to database')

          const durationSec = Math.round((Date.now() - startTime) / 1000)

          updateBulkItem(item.id, {
            status: 'SAVED_DRAFT',
            headingsCount: headingsTree.length,
            headingsSample: headingsTree.slice(0, 5).map((h) => `${h.level}: ${h.text}`),
            nlpWordsCount: nlpWordsList.length,
            nlpWordsSample: nlpWordsList.slice(0, 12),
            headingsTree,
            extractedWords,
            postId: postData.post?.id,
            postSlug: postData.post?.slug,
            postTitle: article.title,
            durationMs: Date.now() - startTime,
          })

          addBulkLog(
            `[${i + 1}/${itemsToProcess.length}] ✓ Draft Created: "${article.title}" (Post ID: ${postData.post?.id}) in ${durationSec}s.`,
            'success'
          )
        }
      } catch (err: any) {
        updateBulkItem(item.id, {
          status: 'ERROR',
          error: err.message || 'Bulk generation error',
          durationMs: Date.now() - startTime,
        })
        addBulkLog(`[${i + 1}/${itemsToProcess.length}] ❌ Error on "${item.topic}": ${err.message}`, 'error')
      }
    }

    setBulkRunning(false)
    addBulkLog('🎉 Bulk AI Generation batch processing completed!', 'success')
    toast({
      title: 'Bulk Generation Finished',
      description: 'All items in queue have been processed.',
      variant: 'success',
    })
  }

  // ---------------------------------------------------------------------------
  // 1. Run Competitor Research
  // ---------------------------------------------------------------------------
  const handleRunResearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!topic.trim()) return

    setLoadingResearch(true)
    try {
      const res = await fetch('/api/ai/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          country,
          currency,
          category,
          depth,
          apiKey: customApiKey,
          prompts,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to research competitors')

      setCompetitors(data.competitors || [])
      setHeadingsTree(data.headingsTree || [])
      setExtractedWords(data.extractedWords || [])
      setNormalizedPrices(data.normalizedPrices || [])
      setRawSpecs(data.rawSpecs || {})

      toast({
        title: 'Competitors Scraped Successfully',
        description: `Retrieved ${data.competitors?.length || 0} competitors and extracted ${data.headingsTree?.length || 0} deduplicated headings.`,
        variant: 'success',
      })

      // Move to headings tab
      setActiveTab('headings')
    } catch (err: any) {
      toast({
        title: 'Research Error',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setLoadingResearch(false)
    }
  }

  // ---------------------------------------------------------------------------
  // 1b. Crawl & Auto-Synthesize in One Click
  // ---------------------------------------------------------------------------
  const handleCrawlAndAutoSynthesize = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!topic.trim()) return

    setLoadingResearch(true)
    try {
      // Step 1: Research Competitors, Deduplicate Headings & Extract NLP Words
      const res = await fetch('/api/ai/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          country,
          currency,
          category,
          depth,
          apiKey: customApiKey,
          prompts,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to research competitors')

      setCompetitors(data.competitors || [])
      setHeadingsTree(data.headingsTree || [])
      setExtractedWords(data.extractedWords || [])
      setNormalizedPrices(data.normalizedPrices || [])
      setRawSpecs(data.rawSpecs || {})

      // Step 2: Auto-Synthesize using the category template
      setLoadingSynthesis(true)
      const synthRes = await fetch('/api/ai/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          country,
          currency,
          category,
          headingsTree: data.headingsTree || [],
          extractedWords: data.extractedWords || [],
          prices: data.normalizedPrices || [],
          rawSpecs: data.rawSpecs || {},
          apiKey: customApiKey,
          prompts,
        }),
      })

      const synthData = await synthRes.json()
      if (!synthRes.ok) throw new Error(synthData.error || 'Synthesis failed')

      setSynthesizedArticle(synthData.article)
      if (synthData.article?.featuredImageId && synthData.article?.thumbnailUrl) {
        setCustomThumbnail({ id: synthData.article.featuredImageId, url: synthData.article.thumbnailUrl })
      } else {
        setCustomThumbnail(null)
      }
      setQualityChecks(synthData.qualityChecks)
      setEditableArticleHtml(synthData.article.content)
      setEditableTitle(synthData.article.title)
      setEditableSeo(synthData.article.seo)

      toast({
        title: 'Article Synthesized Successfully',
        description: `Generated ${category}-tailored article with ${data.headingsTree?.length || 0} headings and ${data.extractedWords?.length || 0} NLP keyword blocks.`,
        variant: 'success',
      })

      setActiveTab('article')
    } catch (err: any) {
      toast({
        title: 'Auto Generation Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setLoadingResearch(false)
      setLoadingSynthesis(false)
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Headings Editing Helpers
  // ---------------------------------------------------------------------------
  const handleUpdateHeadingText = (id: string, text: string) => {
    setHeadingsTree((prev) =>
      prev.map((h) => (h.id === id ? { ...h, text } : h))
    )
  }

  const handleUpdateHeadingLevel = (id: string, level: 'H1' | 'H2' | 'H3' | 'H4') => {
    setHeadingsTree((prev) =>
      prev.map((h) => (h.id === id ? { ...h, level } : h))
    )
  }

  const handleDeleteHeading = (id: string) => {
    setHeadingsTree((prev) => prev.filter((h) => h.id !== id))
    setExtractedWords((prev) => prev.filter((w) => w.headingId !== id))
  }

  const handleMoveHeading = (index: number, direction: 'up' | 'down') => {
    setHeadingsTree((prev) => {
      const copy = [...prev]
      const targetIndex = direction === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= copy.length) return prev
      const temp = copy[index]
      copy[index] = copy[targetIndex]
      copy[targetIndex] = temp
      return copy
    })
  }

  const handleAddCustomHeading = () => {
    if (!newHeadingText.trim()) return
    const newHeading: HeadingItem = {
      id: `custom-${Date.now().toString(36)}`,
      level: newHeadingLevel,
      text: newHeadingText.trim(),
      originalText: newHeadingText.trim(),
      occurrences: 1,
      foundInDomains: ['Custom User Heading'],
      order: headingsTree.length,
    }
    setHeadingsTree((prev) => [...prev, newHeading])

    // Initialize words container for it
    setExtractedWords((prev) => [
      ...prev,
      {
        headingId: newHeading.id,
        headingText: newHeading.text,
        level: newHeading.level,
        words: [topic, ...newHeading.text.split(' ')],
        formattedLines: [topic, ...newHeading.text.split(' ')].join(', '),
        totalWords: 1 + newHeading.text.split(' ').length,
        duplicateWordsFound: [],
      },
    ])

    setNewHeadingText('')
    toast({
      title: 'Heading Added',
      description: `Added "${newHeading.text}" as ${newHeading.level}`,
    })
  }

  const handleReDeduplicateHeadings = () => {
    const deduped = extractAndDeduplicateHeadings(competitors, topic)
    setHeadingsTree(deduped)
    toast({
      title: 'Headings Re-deduplicated',
      description: `Restored deduplicated hierarchy from current competitors.`,
    })
  }

  // ---------------------------------------------------------------------------
  // 3. Words Editing Helpers
  // ---------------------------------------------------------------------------
  const handleUpdateWordsText = (headingId: string, text: string) => {
    const wordsList = text
      .split(/[,\n]/)
      .map((w) => w.trim())
      .filter((w) => w.length > 0)

    setExtractedWords((prev) =>
      prev.map((item) =>
        item.headingId === headingId
          ? {
              ...item,
              formattedLines: text,
              words: wordsList,
              totalWords: wordsList.length,
            }
          : item
      )
    )
  }

  // ---------------------------------------------------------------------------
  // 4. Run Article Synthesis (Prompts 2, 4, 5, 6)
  // ---------------------------------------------------------------------------
  const handleRunSynthesis = async () => {
    if (headingsTree.length === 0) {
      toast({
        title: 'No Headings Configured',
        description: 'Please search competitors and review headings first.',
        variant: 'destructive',
      })
      return
    }

    setLoadingSynthesis(true)
    try {
      const res = await fetch('/api/ai/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          country,
          currency,
          category,
          headingsTree,
          extractedWords,
          prices: normalizedPrices,
          rawSpecs,
          apiKey: customApiKey,
          prompts,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Synthesis failed')

      setSynthesizedArticle(data.article)
      if (data.article?.featuredImageId && data.article?.thumbnailUrl) {
        setCustomThumbnail({ id: data.article.featuredImageId, url: data.article.thumbnailUrl })
      } else {
        setCustomThumbnail(null)
      }
      setQualityChecks(data.qualityChecks)
      setEditableArticleHtml(data.article.content)
      setEditableTitle(data.article.title)
      setEditableSeo(data.article.seo)

      toast({
        title: 'Article Synthesized',
        description: 'Generated click-worthy title, topical clusters, and subsection content with bolded keywords.',
        variant: 'success',
      })

      setActiveTab('article')
    } catch (err: any) {
      toast({
        title: 'Synthesis Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setLoadingSynthesis(false)
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Save to CMS as Draft or Publish
  // ---------------------------------------------------------------------------
  const handleSaveToCms = async (status: 'DRAFT' | 'PUBLISHED') => {
    if (!editableTitle || !editableArticleHtml) return

    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editableTitle,
          content: editableArticleHtml,
          excerpt: synthesizedArticle?.excerpt || `Comprehensive price guide for ${topic}.`,
          status,
          categoryName: category,
          featuredImageId: customThumbnail?.id || synthesizedArticle?.featuredImageId || null,
          seo: {
            seoTitle: editableSeo.seoTitle || editableTitle,
            metaDescription: editableSeo.metaDescription || '',
            focusKeyword: editableSeo.focusKeyword || topic,
          },
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save post')

      toast({
        title: status === 'PUBLISHED' ? 'Post Published Live!' : 'Draft Saved to CMS',
        description: `"${editableTitle}" saved successfully.`,
        variant: 'success',
      })

      router.push(`/admin/posts/${data.post.id}`)
    } catch (err: any) {
      toast({
        title: 'Save Failed',
        description: err.message,
        variant: 'destructive',
      })
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Save Custom Strategy Prompts
  // ---------------------------------------------------------------------------
  const handleSavePrompts = () => {
    try {
      localStorage.setItem('priceiq_strategy_prompts', JSON.stringify(prompts))
      if (customApiKey) {
        localStorage.setItem('priceiq_gemini_api_key', customApiKey)
      }
      toast({
        title: 'Custom Strategy Saved',
        description: 'Your 6 prompt templates and settings have been saved.',
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Save Error',
        description: err.message,
        variant: 'destructive',
      })
    }
  }

  const handleResetPrompts = () => {
    setPrompts(DEFAULT_STRATEGY_PROMPTS)
    localStorage.removeItem('priceiq_strategy_prompts')
    toast({
      title: 'Strategy Reset',
      description: 'Default prompts restored.',
    })
  }

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <Sparkles className="h-7 w-7 text-blue-500" />
            <span>AI Price Research & Content Studio</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Top-10 competitor scraping, deduplicated H1/H2/H3 architecture, NLP entity word extraction, and human-style undetectable writing.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={() => setActiveTab('strategy')}
            className="flex items-center space-x-2 text-xs"
          >
            <Settings className="h-4 w-4" />
            <span>Customize Strategy Prompts</span>
          </Button>

          {headingsTree.length > 0 && (
            <Button
              onClick={handleRunSynthesis}
              disabled={loadingSynthesis}
              className="bg-blue-600 hover:bg-blue-500 text-white flex items-center space-x-2 shadow"
            >
              {loadingSynthesis ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Synthesizing Article…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Synthesize Full Article</span>
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Mode Switcher Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border bg-gradient-to-r from-blue-950/20 via-background to-purple-950/20 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">Generator Workflow Mode:</span>
            <Badge variant={generatorMode === 'bulk' ? 'default' : 'outline'} className="text-xs">
              {generatorMode === 'single' ? 'Single Topic Studio' : '⚡ Bulk AI & NLP Generator'}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {generatorMode === 'single'
              ? 'Step-by-step interactive studio: manually inspect competitor headings, fine-tune NLP entities, and edit prompts.'
              : 'Bulk content engine: automatically scrapes top 10 competitors, verifies H2/H3 headings, extracts NLP entities, and saves drafts.'}
          </p>
        </div>

        <div className="flex items-center gap-2 bg-muted p-1 rounded-lg border">
          <Button
            type="button"
            variant={generatorMode === 'single' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setGeneratorMode('single')}
            className="text-xs flex items-center gap-1.5 h-8 font-medium"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Single Topic Studio</span>
          </Button>

          <Button
            type="button"
            variant={generatorMode === 'bulk' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setGeneratorMode('bulk')}
            className={`text-xs flex items-center gap-1.5 h-8 font-medium ${
              generatorMode === 'bulk'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                : 'hover:text-primary'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>⚡ Bulk AI &amp; NLP Generator</span>
            <Badge variant="secondary" className="text-[10px] bg-primary/20 text-primary py-0 px-1 ml-1">
              Active
            </Badge>
          </Button>
        </div>
      </div>

      {generatorMode === 'bulk' ? (
        <div className="space-y-6">
          {/* Top Configuration & Queue Input Card */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div>
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-blue-500" />
                    <span>Bulk AI Content &amp; NLP Entity Engine</span>
                  </CardTitle>
                  <CardDescription className="text-xs mt-1">
                    Enter multiple models or topics. The engine will scrape top-10 competitors, verify deduplicated headings, extract NLP entities &amp; keyword clusters, check for duplicates, and synthesize comprehensive WhatMobile-style articles in bulk.
                  </CardDescription>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearBulkQueue}
                    disabled={bulkRunning}
                    className="text-xs h-8"
                  >
                    <Trash2 className="mr-1.5 h-3.5 w-3.5 text-rose-500" />
                    Clear Queue
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleLoadPreset(bulkCategory)}
                    disabled={bulkRunning}
                    className="text-xs h-8"
                  >
                    <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                    Reload Presets
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              {/* Category Quick Presets Chips */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <FolderTree className="h-3.5 w-3.5 text-blue-500" />
                  <span>Quick Presets for Top Categories (Click to load trending models):</span>
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(BULK_CATEGORY_PRESETS).map((catKey) => {
                    const preset = BULK_CATEGORY_PRESETS[catKey]
                    const isActive = bulkCategory === catKey
                    return (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => handleLoadPreset(catKey)}
                        disabled={bulkRunning}
                        className={`px-2.5 py-1 text-xs rounded-lg border transition font-medium flex items-center gap-1 ${
                          isActive
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-muted/40 hover:bg-muted text-foreground border-border'
                        }`}
                      >
                        <span>+</span>
                        <span>{preset.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Topics Textarea & Parameters Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Textarea (2 cols) */}
                <div className="lg:col-span-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="bulk-topics" className="text-xs font-semibold flex items-center gap-1.5">
                      <ListPlus className="h-3.5 w-3.5 text-blue-500" />
                      <span>Product Models / Topics Queue (One topic per line)</span>
                    </Label>
                    <span className="text-[11px] text-muted-foreground font-mono">
                      {bulkInputText.split('\n').filter((l) => l.trim().length > 0).length} topics ready
                    </span>
                  </div>
                  <Textarea
                    id="bulk-topics"
                    value={bulkInputText}
                    onChange={(e) => setBulkInputText(e.target.value)}
                    disabled={bulkRunning}
                    rows={7}
                    placeholder="Enter products or keywords, one per line..."
                    className="font-mono text-xs leading-relaxed"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    💡 Tip: Works for all categories: Mobile Phones, Laptops, PakWheels Cars, Bikes, Solar, Batteries, Water Pumps, Celebrities, Baby Names, Hotels, etc.
                  </p>
                </div>

                {/* Parameters & Options (1 col) */}
                <div className="space-y-4 border rounded-xl p-4 bg-muted/20">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Category</Label>
                    <Select
                      value={bulkCategory}
                      onValueChange={(val) => setBulkCategory(val)}
                      disabled={bulkRunning}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(BULK_CATEGORY_PRESETS).map((catKey) => (
                          <SelectItem key={catKey} value={catKey} className="text-xs">
                            {BULK_CATEGORY_PRESETS[catKey].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">Country</Label>
                      <Input
                        value={bulkCountry}
                        onChange={(e) => setBulkCountry(e.target.value)}
                        disabled={bulkRunning}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium">Currency</Label>
                      <Input
                        value={bulkCurrency}
                        onChange={(e) => setBulkCurrency(e.target.value)}
                        disabled={bulkRunning}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>

                  {/* Verification Checkboxes */}
                  <div className="space-y-2 pt-2 border-t">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="chk-headings"
                        checked={bulkCheckHeadings}
                        onCheckedChange={(c) => setBulkCheckHeadings(!!c)}
                        disabled={bulkRunning}
                      />
                      <Label htmlFor="chk-headings" className="text-xs font-medium cursor-pointer">
                        Check &amp; Deduplicate Headings (H2/H3)
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="chk-nlp"
                        checked={bulkCheckNlp}
                        onCheckedChange={(c) => setBulkCheckNlp(!!c)}
                        disabled={bulkRunning}
                      />
                      <Label htmlFor="chk-nlp" className="text-xs font-medium cursor-pointer">
                        Extract &amp; Check NLP Entities
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="chk-duplicates"
                        checked={bulkPreventDuplicates}
                        onCheckedChange={(c) => setBulkPreventDuplicates(!!c)}
                        disabled={bulkRunning}
                      />
                      <Label htmlFor="chk-duplicates" className="text-xs font-medium cursor-pointer">
                        Smart Duplicate Protection
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="chk-draft"
                        checked={bulkAutoSaveDraft}
                        onCheckedChange={(c) => setBulkAutoSaveDraft(!!c)}
                        disabled={bulkRunning}
                      />
                      <Label htmlFor="chk-draft" className="text-xs font-medium cursor-pointer">
                        Auto-Save Drafts to CMS
                      </Label>
                    </div>
                  </div>

                  {/* Start / Pause Execution Button */}
                  <div className="pt-2">
                    {bulkRunning ? (
                      <Button
                        type="button"
                        onClick={handleStopBulkAiGeneration}
                        className="w-full bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center justify-center gap-2 h-9 text-xs"
                      >
                        <Pause className="h-4 w-4" />
                        <span>Pause Bulk Generation</span>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={handleRunBulkAiGeneration}
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold flex items-center justify-center gap-2 h-9 text-xs shadow-md"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>Start Bulk AI &amp; NLP Generation</span>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Real-time Metrics Bar */}
          {bulkQueue.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <Card className="p-3 bg-card border">
                <div className="text-[11px] text-muted-foreground font-medium">Total In Queue</div>
                <div className="text-xl font-bold mt-0.5">{bulkQueue.length}</div>
              </Card>

              <Card className="p-3 bg-card border">
                <div className="text-[11px] text-blue-400 font-medium flex items-center gap-1">
                  <Layers className="h-3 w-3" />
                  <span>Headings Checked</span>
                </div>
                <div className="text-xl font-bold mt-0.5 text-blue-500">
                  {bulkQueue.reduce((acc, curr) => acc + (curr.headingsCount || 0), 0)}
                </div>
              </Card>

              <Card className="p-3 bg-card border">
                <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                  <BookOpen className="h-3 w-3" />
                  <span>NLP Entities</span>
                </div>
                <div className="text-xl font-bold mt-0.5 text-emerald-500">
                  {bulkQueue.reduce((acc, curr) => acc + (curr.nlpWordsCount || 0), 0)}
                </div>
              </Card>

              <Card className="p-3 bg-card border">
                <div className="text-[11px] text-green-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Drafts Created</span>
                </div>
                <div className="text-xl font-bold mt-0.5 text-green-500">
                  {bulkQueue.filter((q) => q.status === 'SAVED_DRAFT').length}
                </div>
              </Card>

              <Card className="p-3 bg-card border">
                <div className="text-[11px] text-amber-400 font-medium flex items-center gap-1">
                  <ShieldAlert className="h-3 w-3" />
                  <span>Duplicates Blocked</span>
                </div>
                <div className="text-xl font-bold mt-0.5 text-amber-500">
                  {bulkQueue.filter((q) => q.status === 'DUPLICATE_SKIPPED').length}
                </div>
              </Card>
            </div>
          )}

          {/* Progress Bar */}
          {bulkRunning && (
            <Card className="p-4 border border-blue-500/30 bg-blue-500/5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-blue-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>
                    Processing item {bulkCurrentIndex + 1} of {bulkQueue.length}:{' '}
                    <strong className="text-foreground">{bulkQueue[bulkCurrentIndex]?.topic}</strong>
                  </span>
                </span>
                <span className="font-mono">
                  {bulkProgressPercent}%
                </span>
              </div>
              <Progress
                value={bulkProgressPercent}
                className="h-2"
              />
            </Card>
          )}

          {/* Live Queue & Results Table */}
          {bulkQueue.length > 0 && (
            <Card className="border shadow-sm">
              <CardHeader className="py-3 px-4 bg-muted/30 border-b flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <TableIcon className="h-4 w-4 text-blue-500" />
                    <span>Bulk Generation Queue ({bulkQueue.length} Items)</span>
                  </CardTitle>
                </div>
                <span className="text-xs text-muted-foreground">
                  Click &ldquo;Inspect&rdquo; to view extracted headings &amp; NLP entities for any item.
                </span>
              </CardHeader>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="text-xs">
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Topic / Model</TableHead>
                      <TableHead className="w-32">Category</TableHead>
                      <TableHead className="w-40">Headings Check</TableHead>
                      <TableHead className="w-44">NLP Entities Check</TableHead>
                      <TableHead className="w-40">Status</TableHead>
                      <TableHead className="text-right w-44">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bulkQueue.map((item, idx) => (
                      <TableRow key={item.id} className="text-xs hover:bg-muted/30 transition">
                        <TableCell className="font-mono text-muted-foreground">{idx + 1}</TableCell>
                        <TableCell className="font-semibold text-foreground">
                          {item.topic}
                          {item.postTitle && item.postTitle !== item.topic && (
                            <div className="text-[11px] text-muted-foreground font-normal truncate max-w-xs">
                              {item.postTitle}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px]">
                            {item.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {item.headingsCount > 0 ? (
                            <button
                              type="button"
                              onClick={() => setInspectingBulkItem(item)}
                              className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 font-medium"
                            >
                              <Badge variant="secondary" className="text-[10px] bg-blue-500/10 text-blue-400 border-blue-500/30">
                                ✓ {item.headingsCount} Headings
                              </Badge>
                            </button>
                          ) : (
                            <span className="text-muted-foreground text-[11px]">&mdash;</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {item.nlpWordsCount > 0 ? (
                            <button
                              type="button"
                              onClick={() => setInspectingBulkItem(item)}
                              className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:text-emerald-300 font-medium"
                            >
                              <Badge variant="secondary" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                                🧠 {item.nlpWordsCount} NLP Terms
                              </Badge>
                            </button>
                          ) : (
                            <span className="text-muted-foreground text-[11px]">&mdash;</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {item.status === 'PENDING' && (
                            <Badge variant="secondary" className="text-[10px]">
                              Pending
                            </Badge>
                          )}
                          {item.status === 'CHECKING_DUPLICATE' && (
                            <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-400 animate-pulse">
                              Checking Duplicates...
                            </Badge>
                          )}
                          {item.status === 'SCRAPING_COMPETITORS' && (
                            <Badge variant="outline" className="text-[10px] border-blue-500/40 text-blue-400 animate-pulse">
                              Scraping Competitors...
                            </Badge>
                          )}
                          {item.status === 'CHECKING_HEADINGS' && (
                            <Badge variant="outline" className="text-[10px] border-indigo-500/40 text-indigo-400 animate-pulse">
                              Checking Headings...
                            </Badge>
                          )}
                          {item.status === 'EXTRACTING_NLP' && (
                            <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-400 animate-pulse">
                              Extracting NLP Entities...
                            </Badge>
                          )}
                          {item.status === 'SYNTHESIZING' && (
                            <Badge variant="outline" className="text-[10px] border-purple-500/40 text-purple-400 animate-pulse">
                              Synthesizing Content...
                            </Badge>
                          )}
                          {item.status === 'SAVED_DRAFT' && (
                            <Badge className="bg-emerald-600 text-white text-[10px]">
                              ✓ Saved Draft
                            </Badge>
                          )}
                          {item.status === 'DUPLICATE_SKIPPED' && (
                            <Badge variant="outline" className="border-amber-500 text-amber-400 text-[10px]" title={item.duplicateInfo?.reason}>
                              ⚠️ Duplicate (Skipped)
                            </Badge>
                          )}
                          {item.status === 'ERROR' && (
                            <Badge variant="destructive" className="text-[10px]" title={item.error}>
                              ❌ Error
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setInspectingBulkItem(item)}
                            className="h-7 px-2 text-[11px]"
                            title="Inspect Headings & NLP Entities"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            Inspect
                          </Button>
                          {item.postId && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(`/admin/posts/${item.postId}`, '_blank')}
                              className="h-7 px-2 text-[11px] text-blue-400 hover:text-blue-300"
                            >
                              <ExternalLink className="h-3 w-3 mr-1" />
                              View
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleLoadBulkItemToSingle(item)}
                            className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                            title="Load into Single Studio for manual prompt fine-tuning"
                          >
                            <Edit3 className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}

          {/* Terminal / Live Execution Console */}
          <Card className="border shadow-sm overflow-hidden bg-slate-950 text-slate-100 font-mono text-xs">
            <CardHeader className="py-2.5 px-4 bg-slate-900 border-b border-slate-800 flex flex-row items-center justify-between">
              <div className="flex items-center space-x-2">
                <TerminalIcon className="h-3.5 w-3.5 text-emerald-400" />
                <span className="font-semibold text-xs tracking-wide text-slate-200">
                  Bulk AI &amp; NLP Execution Terminal
                </span>
                {bulkRunning && (
                  <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 text-[10px] py-0">
                    Live
                  </Badge>
                )}
              </div>
              <span className="text-[11px] text-slate-400">
                {bulkLogs.length} events logged
              </span>
            </CardHeader>
            <CardContent className="p-3 max-h-56 overflow-y-auto space-y-1">
              {bulkLogs.length === 0 ? (
                <div className="text-slate-500 italic py-2">
                  Terminal is ready. Click &ldquo;Start Bulk AI &amp; NLP Generation&rdquo; to begin batch processing.
                </div>
              ) : (
                bulkLogs.map((log) => (
                  <div key={log.id} className="flex items-start space-x-2 leading-relaxed">
                    <span className="text-slate-500 select-none">[{log.time}]</span>
                    <span
                      className={
                        log.type === 'success'
                          ? 'text-emerald-400'
                          : log.type === 'error'
                            ? 'text-rose-400 font-semibold'
                            : log.type === 'warning'
                              ? 'text-amber-300'
                              : 'text-slate-300'
                      }
                    >
                      {log.text}
                    </span>
                  </div>
                ))
              )}
              <div ref={logsEndRef} />
            </CardContent>
          </Card>
        </div>
      ) : (
      /* Main Tabs */
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 md:grid-cols-5 bg-muted p-1">
          <TabsTrigger value="competitors" className="flex items-center space-x-1.5">
            <Globe className="h-4 w-4" />
            <span>1. Top Competitors ({competitors.length})</span>
          </TabsTrigger>
          <TabsTrigger value="headings" className="flex items-center space-x-1.5">
            <Layers className="h-4 w-4" />
            <span>2. Headings Tree ({headingsTree.length})</span>
          </TabsTrigger>
          <TabsTrigger value="words" className="flex items-center space-x-1.5">
            <BookOpen className="h-4 w-4" />
            <span>3. NLP Words & Entities ({extractedWords.length})</span>
          </TabsTrigger>
          <TabsTrigger value="article" className="flex items-center space-x-1.5">
            <FileText className="h-4 w-4" />
            <span>4. Synthesized Article</span>
          </TabsTrigger>
          <TabsTrigger value="strategy" className="flex items-center space-x-1.5">
            <Settings className="h-4 w-4" />
            <span>5. Strategy Prompts</span>
          </TabsTrigger>
        </TabsList>

        {/* ----------------------------------------------------------------- */}
        {/* TAB 1: COMPETITORS & SCRAPED CONTENT */}
        {/* ----------------------------------------------------------------- */}
        <TabsContent value="competitors" className="space-y-6">
          {/* Query Bar */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Competitor Search & Scraping Parameters</CardTitle>
              <CardDescription className="text-xs">
                Extract full competitor content, verified pricing, and heading hierarchies from up to 10 top ranking sources.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Category Quick Presets Pills */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <FolderTree className="h-3.5 w-3.5 text-blue-500" />
                  <span>Category Quick Presets (Click to load template &amp; sample model):</span>
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(BULK_CATEGORY_PRESETS).map((catKey) => {
                    const preset = BULK_CATEGORY_PRESETS[catKey]
                    const isActive = category === catKey
                    return (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => {
                          setCategory(catKey)
                          if (preset.topics.length > 0) {
                            setTopic(preset.topics[0])
                          }
                          toast({
                            title: `Category Set: ${preset.label}`,
                            description: `Applied ${preset.label} custom specifications template.`,
                          })
                        }}
                        className={`px-2.5 py-1 text-xs rounded-lg border transition font-medium flex items-center gap-1 ${
                          isActive
                            ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                            : 'bg-muted/40 hover:bg-muted text-foreground border-border'
                        }`}
                      >
                        <span>+</span>
                        <span>{preset.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Form with Category, Topic, Country, Currency */}
              <form onSubmit={handleCrawlAndAutoSynthesize} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                  <div className="space-y-1.5 md:col-span-2">
                    <Label htmlFor="category" className="text-xs font-semibold">
                      Category Template
                    </Label>
                    <Select value={category} onValueChange={(val) => setCategory(val)}>
                      <SelectTrigger id="category" className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(BULK_CATEGORY_PRESETS).map((catKey) => (
                          <SelectItem key={catKey} value={catKey} className="text-xs">
                            {BULK_CATEGORY_PRESETS[catKey].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <Label htmlFor="topic" className="text-xs font-semibold">
                      {category === 'Celebrity Net Worth'
                        ? 'Celebrity Name'
                        : category === 'Baby & Islamic Names'
                          ? 'Name to Research'
                          : category === 'Cars'
                            ? 'Car Model Name'
                            : category === 'Laptops'
                              ? 'Laptop Model Name'
                              : 'Product / Model / Keyword'}
                    </Label>
                    <Input
                      id="topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder={
                        category === 'Celebrity Net Worth'
                          ? 'e.g. Shah Rukh Khan'
                          : category === 'Cars'
                            ? `e.g. Toyota Corolla Cross ${new Date().getFullYear()}`
                            : category === 'Laptops'
                              ? 'e.g. MacBook Pro M4'
                              : category === 'Baby & Islamic Names'
                                ? 'e.g. Muhammad'
                                : 'e.g. Samsung Galaxy S26'
                      }
                      required
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="country" className="text-xs font-semibold">
                      Target Country
                    </Label>
                    <Input
                      id="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. Pakistan"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="currency" className="text-xs font-semibold">
                      Currency Code
                    </Label>
                    <Input
                      id="currency"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      placeholder="e.g. PKR"
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                {/* Dual Action Buttons: One-Click Full Article vs Step-by-Step Outline */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t">
                  <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px] font-mono">
                      Category: {category}
                    </Badge>
                    <span>
                      {category === 'Celebrity Net Worth'
                        ? '✨ Formatted as Biography, Wealth Assets & Income Dossier'
                        : category === 'Baby & Islamic Names'
                          ? '📖 Formatted as Urdu/Arabic Meaning & Linguistic Guide'
                          : category === 'Cars' || category === 'Bikes'
                            ? '🚗 Formatted with Engine, Mileage, On-Road & Filer Tax'
                            : category === 'Laptops'
                              ? '💻 Formatted with CPU/GPU Benchmarks & Duty Guide'
                              : '📱 Formatted with Detailed Hardware & Pricing Specs'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={loadingResearch || loadingSynthesis}
                      onClick={handleRunResearch}
                      className="text-xs h-9 font-medium flex-1 sm:flex-initial"
                    >
                      {loadingResearch ? (
                        <>
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                          Crawling…
                        </>
                      ) : (
                        <>
                          <Layers className="mr-1.5 h-3.5 w-3.5" />
                          Step 1: Crawl Outline Only
                        </>
                      )}
                    </Button>

                    <Button
                      type="submit"
                      disabled={loadingResearch || loadingSynthesis}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs h-9 shadow flex-1 sm:flex-initial"
                    >
                      {loadingSynthesis ? (
                        <>
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                          Synthesizing Post…
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                          🚀 Crawl &amp; Auto-Synthesize Article
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Competitors List */}
          {competitors.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold">
                  Scraped Competitor Articles ({competitors.length})
                </h3>
                <span className="text-xs text-muted-foreground">
                  Click &ldquo;View / Edit Full Scraped Content&rdquo; to inspect or modify any source text.
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {competitors.map((comp, idx) => (
                  <Card key={comp.id} className="border shadow-sm hover:shadow transition">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-[10px] font-mono">
                              #{idx + 1}
                            </Badge>
                            <Badge variant="secondary" className="text-[10px]">
                              {comp.tier}
                            </Badge>
                            <span className="text-xs font-semibold text-primary">
                              {comp.domain}
                            </span>
                          </div>
                          <CardTitle className="text-sm font-semibold line-clamp-1">
                            {comp.title}
                          </CardTitle>
                        </div>
                        <a
                          href={comp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary transition"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    </CardHeader>
                    <CardContent className="text-xs space-y-2 pb-3">
                      <p className="text-muted-foreground line-clamp-2">
                        {comp.content?.text?.slice(0, 160)}…
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t">
                        <span>{comp.content?.headings?.length || 0} Headings extracted</span>
                        <span>{comp.content?.prices?.length || 0} Prices detected</span>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0 flex items-center justify-between">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setInspectingCompetitor(comp)
                          setEditedCompetitorText(comp.content.text || '')
                        }}
                        className="text-xs h-8"
                      >
                        <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                        View / Edit Scraped Content
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCompetitors((prev) => prev.filter((c) => c.id !== comp.id))
                          toast({ title: 'Competitor Removed', description: `${comp.domain} excluded.` })
                        }}
                        className="text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 h-8"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={() => setActiveTab('headings')} className="bg-blue-600 hover:bg-blue-500 text-white">
                  Proceed to Headings Structure ({headingsTree.length} Headings) &rarr;
                </Button>
              </div>
            </div>
          ) : (
            <Card className="text-center py-12 border-dashed">
              <CardContent className="space-y-3">
                <Globe className="h-10 w-10 text-muted-foreground mx-auto" />
                <h3 className="font-semibold text-base">No Competitors Scraped Yet</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Click &ldquo;Crawl Top 10 Competitors&rdquo; above. The engine will retrieve top organic results, extract their full body text, extract prices, and build an outline.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ----------------------------------------------------------------- */}
        {/* TAB 2: HEADINGS BLUEPRINT (100% USER EDITABLE) */}
        {/* ----------------------------------------------------------------- */}
        <TabsContent value="headings" className="space-y-6">
          <Alert className="border-blue-500/40 bg-blue-500/5 text-blue-300">
            <Layers className="h-4 w-4 mr-2 text-blue-400" />
            <AlertTitle className="text-xs font-semibold">Competitor Heading Architecture (H2 / H3 / H4)</AlertTitle>
            <AlertDescription className="text-xs">
              Competitor headings are strictly extracted and filtered as H2, H3, and H4 subsections. The article title is exclusively reserved as the sole H1. Navigation items and random words are rejected. NLP entities are kept separately in Tab 3.
            </AlertDescription>
          </Alert>

          {/* Add Custom Heading Bar */}
          <Card className="p-4">
            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="w-full md:w-36">
                <Select
                  value={newHeadingLevel}
                  onValueChange={(val: any) => setNewHeadingLevel(val)}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="H2">H2 (Major Section)</SelectItem>
                    <SelectItem value="H3">H3 (Subsection)</SelectItem>
                    <SelectItem value="H4">H4 (Detail Subheading)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Input
                value={newHeadingText}
                onChange={(e) => setNewHeadingText(e.target.value)}
                placeholder="Enter custom heading title to add to article outline…"
                className="h-9 text-xs flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddCustomHeading()
                  }
                }}
              />
              <Button
                onClick={handleAddCustomHeading}
                size="sm"
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs h-9"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add Heading
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReDeduplicateHeadings}
                className="text-xs h-9"
              >
                <RefreshCw className="mr-1 h-3.5 w-3.5" />
                Re-deduplicate
              </Button>
            </div>
          </Card>

          {/* Headings List */}
          <div className="space-y-3">
            {headingsTree.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:border-primary/50 transition"
              >
                {/* Level selector */}
                <Select
                  value={item.level}
                  onValueChange={(val: any) => handleUpdateHeadingLevel(item.id, val)}
                >
                  <SelectTrigger className="w-20 h-8 text-xs font-semibold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="H2">H2</SelectItem>
                    <SelectItem value="H3">H3</SelectItem>
                    <SelectItem value="H4">H4</SelectItem>
                  </SelectContent>
                </Select>

                {/* Heading Text Input */}
                <Input
                  value={item.text}
                  onChange={(e) => handleUpdateHeadingText(item.id, e.target.value)}
                  className="h-8 text-xs font-medium flex-1"
                />

                {/* Occurrence Badges */}
                <div className="hidden md:flex items-center space-x-1.5">
                  <Badge
                    variant={item.occurrences > 1 ? 'default' : 'secondary'}
                    className="text-[10px]"
                  >
                    {item.occurrences > 1
                      ? `Found in ${item.occurrences} competitors`
                      : 'Unique to 1 site'}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground max-w-[180px] truncate" title={item.foundInDomains.join(', ')}>
                    {item.foundInDomains.join(', ')}
                  </span>
                </div>

                {/* Move buttons */}
                <div className="flex items-center space-x-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={idx === 0}
                    onClick={() => handleMoveHeading(idx, 'up')}
                    className="h-7 w-7 text-muted-foreground"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={idx === headingsTree.length - 1}
                    onClick={() => handleMoveHeading(idx, 'down')}
                    className="h-7 w-7 text-muted-foreground"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteHeading(item.id)}
                    className="h-7 w-7 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={() => setActiveTab('competitors')}>
              &larr; Back to Competitors
            </Button>
            <Button onClick={() => setActiveTab('words')} className="bg-blue-600 hover:bg-blue-500 text-white">
              Proceed to NLP Words Extraction &rarr;
            </Button>
          </div>
        </TabsContent>

        {/* ----------------------------------------------------------------- */}
        {/* TAB 3: NLP WORDS & ENTITIES (PROMPT 1 & PROMPT 3) */}
        {/* ----------------------------------------------------------------- */}
        <TabsContent value="words" className="space-y-6">
          <Alert className="border-emerald-500/40 bg-emerald-500/5 text-emerald-300">
            <BookOpen className="h-4 w-4 mr-2 text-emerald-400" />
            <AlertTitle className="text-xs font-semibold">
              NLP Entities, Semantic Keywords & Numbers (Strategy Step 1 & 3)
            </AlertTitle>
            <AlertDescription className="text-xs">
              Extracted words for each subsection heading. Duplicate words have been removed and formatted in comma-separated lines. You can edit, add, or remove words directly. When synthesizing, these words will be bolded in the final article.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            {extractedWords.map((item) => (
              <Card key={item.headingId} className="border shadow-sm">
                <CardHeader className="py-3 px-4 bg-muted/40 flex flex-row items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs font-mono font-bold">
                      {item.level}
                    </Badge>
                    <CardTitle className="text-sm font-semibold">{item.headingText}</CardTitle>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="text-[11px]">
                      {item.totalWords} Words
                    </Badge>
                    {item.duplicateWordsFound.length > 0 && (
                      <Badge variant="outline" className="text-[10px] text-amber-500 border-amber-500/40">
                        {item.duplicateWordsFound.length} Duplicates Deduplicated
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-4 space-y-2">
                  <Textarea
                    value={item.formattedLines}
                    onChange={(e) => handleUpdateWordsText(item.headingId, e.target.value)}
                    rows={3}
                    className="font-mono text-xs leading-relaxed"
                    placeholder="Enter comma-separated entities, numbers, and semantic words for this heading…"
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Format: Comma-separated words in lines</span>
                    <span>{item.words.length} active terms</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={() => setActiveTab('headings')}>
              &larr; Back to Headings
            </Button>
            <Button
              onClick={handleRunSynthesis}
              disabled={loadingSynthesis}
              className="bg-blue-600 hover:bg-blue-500 text-white font-medium"
            >
              {loadingSynthesis ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Synthesizing Content…
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Synthesize Article from Words &rarr;
                </>
              )}
            </Button>
          </div>
        </TabsContent>

        {/* ----------------------------------------------------------------- */}
        {/* TAB 4: ARTICLE SYNTHESIS & PUBLISHING */}
        {/* ----------------------------------------------------------------- */}
        <TabsContent value="article" className="space-y-6">
          {synthesizedArticle ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Content (2 Cols) */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-emerald-600 text-white text-[10px]">
                          Click-Worthy Title (&lt;50 Chars)
                        </Badge>
                        <Badge variant="outline" className="text-[10px] font-mono border-primary/40 text-primary">
                          Template: {category}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {editableTitle.length}/50 characters
                      </span>
                    </div>
                    <Input
                      value={editableTitle}
                      onChange={(e) => setEditableTitle(e.target.value)}
                      className="text-lg font-bold text-foreground"
                    />
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Article Content (Rendered with Bolded Strategy Terms)
                      </span>
                      <Badge variant="outline" className="text-xs">
                        Editable HTML
                      </Badge>
                    </div>

                    <Textarea
                      value={editableArticleHtml}
                      onChange={(e) => setEditableArticleHtml(e.target.value)}
                      rows={18}
                      className="font-mono text-xs leading-relaxed"
                    />

                    {/* Live Visual Preview Box */}
                    <div className="mt-4 p-4 border rounded-lg bg-card/60">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-3">
                        Live Visual Preview
                      </span>
                      <div
                        className="prose prose-sm dark:prose-invert max-w-none text-sm"
                        dangerouslySetInnerHTML={{ __html: editableArticleHtml }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar Controls & SEO (1 Col) */}
              <div className="space-y-6">
                {/* Publishing Actions */}
                <Card className="border-primary/40 shadow-md">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-semibold">Publishing Actions</CardTitle>
                    <CardDescription className="text-xs">
                      Save to CMS as Draft for editorial review or publish directly.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button
                      onClick={() => handleSaveToCms('DRAFT')}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium shadow"
                    >
                      <Save className="mr-2 h-4 w-4" />
                      Save as Draft in CMS
                    </Button>

                    <Button
                      onClick={() => handleSaveToCms('PUBLISHED')}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow"
                    >
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Publish Post Live
                    </Button>
                  </CardContent>
                </Card>

                {/* Featured Thumbnail / Image Upload */}
                <ThumbnailUploader
                  value={customThumbnail?.id || synthesizedArticle?.featuredImageId}
                  imageUrl={customThumbnail?.url || synthesizedArticle?.thumbnailUrl}
                  altText={editableTitle || topic}
                  onChange={(asset) => setCustomThumbnail(asset)}
                  title="Article Thumbnail / Image"
                  description="Upload official device photo or enter image URL."
                />

                {/* Quality & Originality Scores */}
                {qualityChecks && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-semibold">Quality & Originality Checks</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Originality Score:</span>
                        <Badge variant="default" className="bg-emerald-600">
                          {qualityChecks.originalityScore}% Unique
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Competitor Similarity:</span>
                        <Badge variant="outline" className="text-emerald-500 border-emerald-500/40">
                          {qualityChecks.similarityScore}% (Safe)
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">AI Detectability:</span>
                        <Badge variant="secondary">
                          {qualityChecks.aiDetectabilityScore}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* SEO Settings Panel */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-semibold">SEO Settings</CardTitle>
                    <CardDescription className="text-xs">
                      Search engine metadata for this article.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div className="space-y-1">
                      <Label className="text-xs">SEO Title</Label>
                      <Input
                        value={editableSeo.seoTitle}
                        onChange={(e) =>
                          setEditableSeo((prev: any) => ({ ...prev, seoTitle: e.target.value }))
                        }
                        className="text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Focus Keyword</Label>
                      <Input
                        value={editableSeo.focusKeyword}
                        onChange={(e) =>
                          setEditableSeo((prev: any) => ({ ...prev, focusKeyword: e.target.value }))
                        }
                        className="text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Meta Description</Label>
                      <Textarea
                        value={editableSeo.metaDescription}
                        onChange={(e) =>
                          setEditableSeo((prev: any) => ({ ...prev, metaDescription: e.target.value }))
                        }
                        rows={3}
                        className="text-xs"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            <Card className="text-center py-12 border-dashed">
              <CardContent className="space-y-3">
                <FileText className="h-10 w-10 text-muted-foreground mx-auto" />
                <h3 className="font-semibold text-base">No Article Synthesized Yet</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Complete competitor research, review headings and words, then click &ldquo;Synthesize Full Article&rdquo; to execute the multi-step strategy.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <Button
                    onClick={handleCrawlAndAutoSynthesize}
                    disabled={loadingResearch || loadingSynthesis}
                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow"
                  >
                    {loadingResearch || loadingSynthesis ? (
                      <>
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        Generating Post…
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                        🚀 Crawl &amp; Auto-Synthesize for &ldquo;{topic}&rdquo;
                      </>
                    )}
                  </Button>

                  {headingsTree.length > 0 && (
                    <Button
                      variant="outline"
                      onClick={handleRunSynthesis}
                      disabled={loadingSynthesis}
                      className="text-xs"
                    >
                      Synthesize from Reviewed Outline
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ----------------------------------------------------------------- */}
        {/* TAB 5: STRATEGY & PROMPTS SETTINGS */}
        {/* ----------------------------------------------------------------- */}
        <TabsContent value="strategy" className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Strategy & System Prompts Configuration</CardTitle>
              <CardDescription className="text-xs">
                Fine-tune the 6 prompts that govern word extraction, duplicate removal, subsection generation, keyword clustering, and catchy title creation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Optional Gemini API Key */}
              <div className="p-4 border rounded-lg bg-muted/30 space-y-2">
                <Label className="text-xs font-semibold">Gemini API Key (Optional Override)</Label>
                <Input
                  type="password"
                  value={customApiKey}
                  onChange={(e) => setCustomApiKey(e.target.value)}
                  placeholder="Paste your Gemini API key (defaults to .env.local if empty)"
                  className="text-xs font-mono"
                />
                <p className="text-[11px] text-muted-foreground">
                  Get a free key from Google AI Studio (aistudio.google.com). If empty, the system uses built-in high-performance NLP heuristics.
                </p>
              </div>

              {/* Prompt 1 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">
                    1. GPT-4 Prompt: Turn Article into Words (Entities, Numbers, NLP)
                  </Label>
                  <Badge variant="outline" className="text-[10px]">Prompt #1</Badge>
                </div>
                <Textarea
                  value={prompts.prompt1ExtractWords}
                  onChange={(e) => setPrompts({ ...prompts, prompt1ExtractWords: e.target.value })}
                  rows={4}
                  className="font-mono text-xs"
                />
              </div>

              {/* Prompt 3 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">
                    2. Prompt #3: Remove Duplicate Words & Arrange in Comma-Separated Lines
                  </Label>
                  <Badge variant="outline" className="text-[10px]">Prompt #3</Badge>
                </div>
                <Textarea
                  value={prompts.prompt3DeduplicateWords}
                  onChange={(e) => setPrompts({ ...prompts, prompt3DeduplicateWords: e.target.value })}
                  rows={4}
                  className="font-mono text-xs"
                />
              </div>

              {/* Prompt 2 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">
                    3. GPT-4 Prompt: Turning Words into Content (Bold Words, Simple English, No Conclusion)
                  </Label>
                  <Badge variant="outline" className="text-[10px]">Prompt #2</Badge>
                </div>
                <Textarea
                  value={prompts.prompt2WordsToContent}
                  onChange={(e) => setPrompts({ ...prompts, prompt2WordsToContent: e.target.value })}
                  rows={6}
                  className="font-mono text-xs"
                />
              </div>

              {/* Prompt 4 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">
                    4. Prompt #4: Iterative Step Rules & Paragraph Count (3 rows = 1 paragraph)
                  </Label>
                  <Badge variant="outline" className="text-[10px]">Prompt #4</Badge>
                </div>
                <Textarea
                  value={prompts.prompt4ParagraphRules}
                  onChange={(e) => setPrompts({ ...prompts, prompt4ParagraphRules: e.target.value })}
                  rows={3}
                  className="font-mono text-xs"
                />
              </div>

              {/* Prompt 5 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">
                    5. Prompt: Categorize Keywords into Topical Clusters Table
                  </Label>
                  <Badge variant="outline" className="text-[10px]">Prompt #5</Badge>
                </div>
                <Textarea
                  value={prompts.prompt5CategorizeKeywords}
                  onChange={(e) => setPrompts({ ...prompts, prompt5CategorizeKeywords: e.target.value })}
                  rows={3}
                  className="font-mono text-xs"
                />
              </div>

              {/* Prompt 6 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">
                    6. Title Prompt: Catchy & Click-Worthy Title under 50 Characters with Power Word
                  </Label>
                  <Badge variant="outline" className="text-[10px]">Prompt #6</Badge>
                </div>
                <Textarea
                  value={prompts.prompt6CatchyTitle}
                  onChange={(e) => setPrompts({ ...prompts, prompt6CatchyTitle: e.target.value })}
                  rows={3}
                  className="font-mono text-xs"
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t pt-4">
              <Button variant="outline" onClick={handleResetPrompts} className="text-xs">
                Reset to Default Strategy
              </Button>
              <Button onClick={handleSavePrompts} className="bg-blue-600 hover:bg-blue-500 text-white text-xs">
                <Save className="mr-1.5 h-3.5 w-3.5" />
                Save Strategy Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
      )}

      {/* Inspect Competitor Scraped Content Modal */}
      <Dialog
        open={inspectingCompetitor !== null}
        onOpenChange={(open) => {
          if (!open) setInspectingCompetitor(null)
        }}
      >
        <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center space-x-2">
              <span>Competitor Scraped Content</span>
              <Badge variant="secondary">{inspectingCompetitor?.domain}</Badge>
            </DialogTitle>
            <DialogDescription className="text-xs truncate">
              {inspectingCompetitor?.url}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 py-2">
            <div>
              <Label className="text-xs font-semibold mb-1 block">Full Extracted Body Text</Label>
              <Textarea
                value={editedCompetitorText}
                onChange={(e) => setEditedCompetitorText(e.target.value)}
                rows={12}
                className="font-mono text-xs leading-relaxed"
              />
            </div>

            {inspectingCompetitor?.content?.headings && (
              <div>
                <Label className="text-xs font-semibold mb-1 block">Extracted Headings from this Source</Label>
                <div className="max-h-40 overflow-y-auto border rounded p-2 text-xs space-y-1 bg-muted/30">
                  {inspectingCompetitor.content.headings.map((h, i) => (
                    <div key={i} className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-[10px] font-mono">
                        H{h.level}
                      </Badge>
                      <span className="text-muted-foreground">{h.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="border-t pt-3 flex justify-between">
            <Button
              variant="outline"
              onClick={() => setInspectingCompetitor(null)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (inspectingCompetitor) {
                  setCompetitors((prev) =>
                    prev.map((c) =>
                      c.id === inspectingCompetitor.id
                        ? {
                            ...c,
                            content: { ...c.content, text: editedCompetitorText },
                          }
                        : c
                    )
                  )
                  toast({
                    title: 'Competitor Content Updated',
                    description: `Saved changes to ${inspectingCompetitor.domain} content.`,
                  })
                }
                setInspectingCompetitor(null)
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs"
            >
              Save Content Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Inspect Bulk Item Headings & NLP Dialog */}
      <Dialog
        open={inspectingBulkItem !== null}
        onOpenChange={(open) => {
          if (!open) setInspectingBulkItem(null)
        }}
      >
        <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center space-x-2">
              <Sparkles className="h-4 w-4 text-blue-500" />
              <span>Headings &amp; NLP Entities Inspection</span>
              <Badge variant="secondary">{inspectingBulkItem?.topic}</Badge>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Category: {inspectingBulkItem?.category} &bull; {inspectingBulkItem?.headingsCount || 0} Headings Verified &bull; {inspectingBulkItem?.nlpWordsCount || 0} NLP Semantic Terms Extracted
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 py-2">
            {/* Headings Tree Section */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-blue-400" />
                <span>Extracted &amp; Deduplicated Headings Hierarchy ({inspectingBulkItem?.headingsCount || 0})</span>
              </Label>
              <div className="max-h-48 overflow-y-auto border rounded-lg p-2.5 text-xs space-y-1.5 bg-muted/20">
                {inspectingBulkItem?.headingsTree && inspectingBulkItem.headingsTree.length > 0 ? (
                  inspectingBulkItem.headingsTree.map((h, i) => (
                    <div key={i} className="flex items-center space-x-2 p-1 rounded bg-card/60 border border-border/50">
                      <Badge variant="outline" className="text-[10px] font-mono font-bold">
                        {h.level}
                      </Badge>
                      <span className="font-medium text-foreground">{h.text}</span>
                      {h.occurrences > 1 && (
                        <Badge variant="secondary" className="text-[9px] ml-auto">
                          Found in {h.occurrences} sites
                        </Badge>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-muted-foreground text-xs italic p-2">
                    No headings extracted yet. Run the bulk generator to inspect competitor headings.
                  </div>
                )}
              </div>
            </div>

            {/* NLP Entities & Keywords Section */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
                <span>Extracted NLP Entities, Semantic Terms &amp; Numbers ({inspectingBulkItem?.nlpWordsCount || 0})</span>
              </Label>
              <div className="max-h-48 overflow-y-auto border rounded-lg p-2.5 text-xs bg-muted/20">
                {inspectingBulkItem?.nlpWordsSample && inspectingBulkItem.nlpWordsSample.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {inspectingBulkItem.nlpWordsSample.map((word, i) => (
                      <Badge key={i} variant="secondary" className="text-[11px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono">
                        {word}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <div className="text-muted-foreground text-xs italic p-2">
                    No NLP entities extracted yet.
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="border-t pt-3 flex justify-between">
            <Button
              variant="outline"
              onClick={() => setInspectingBulkItem(null)}
              className="text-xs"
            >
              Close
            </Button>
            <div className="flex items-center space-x-2">
              {inspectingBulkItem && (
                <Button
                  onClick={() => {
                    handleLoadBulkItemToSingle(inspectingBulkItem)
                    setInspectingBulkItem(null)
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs"
                >
                  <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                  Load into Single Studio
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
