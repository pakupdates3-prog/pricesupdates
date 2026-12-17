'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Cpu,
  Search,
  DownloadCloud,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Layers,
  Sparkles,
  Save,
  Globe,
  RefreshCw,
  Eye,
  Edit3,
  CheckSquare,
  Square,
  Terminal,
  Smartphone,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { PriceSourcesCard } from '@/components/admin/price-sources-card'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useToast } from '@/components/ui/toaster'

interface DiscoveredDevice {
  name: string
  url: string
  imageUrl?: string
  status?: 'IDLE' | 'PROCESSING' | 'SUCCESS' | 'ERROR' | 'DUPLICATE'
  error?: string
}

/** Rough device type from the model name, so a brand catalog can be imported type by type (no mixing). */
const TYPE_LABELS: Record<string, string> = {
  phone: 'Phones',
  tablet: 'Tablets',
  watch: 'Watches & Bands',
  audio: 'Earbuds & Audio',
  other: 'Accessories / Other',
  laptop: 'Laptops',
}
function deviceType(name: string, category = 'mobile-phones'): string {
  const n = (name || '').toLowerCase()
  if (category === 'laptops') {
    return /\b(bag|backpack|sleeve|charger|adapter|mouse|keyboard|dock|stand|cable|cooler|skin|cover|case|monitor|printer)\b/.test(n) ? 'other' : 'laptop'
  }
  if (/\b(buds\d*|airpods|earbuds|earphones?|headphones?|freebuds|pods|neckband|speaker)\b/.test(n)) return 'audio'
  if (/\b(watch|smartwatch|band|gear\s?s\d?|galaxy\s?fit|fit\d?)\b/.test(n)) return 'watch'
  if (/\b(ipad|tab|tablet|pad|matepad|mediapad)\b/.test(n)) return 'tablet'
  if (/\b(charger|case|cover|cable|adapter|airtag|pencil|keyboard|stylus|dock|stand|ring|glasses|vr|headset)\b/.test(n)) return 'other'
  return 'phone'
}

interface SavedList {
  key: string
  category: string
  url: string
  total: number
  done: number
  savedAt: string
}
const QUEUE_PREFIX = 'specs-queue:v1:'
const LIST_PAGE_SIZE = 50

export default function SpecsImporterPage() {
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const initialMode = searchParams?.get('mode') || searchParams?.get('tab') || 'single'

  // Active Tab Mode ('single' | 'bulk' | 'sources' | 'template')
  const [activeTab, setActiveTab] = React.useState(initialMode)

  // Tab 1: Single Model State
  const [selectedCategory, setSelectedCategory] = React.useState<string>('mobile-phones')
  const [singleModel, setSingleModel] = React.useState('')
  const [singleUrl, setSingleUrl] = React.useState('')
  const [singleStatus, setSingleStatus] = React.useState<'DRAFT' | 'PUBLISHED'>('DRAFT')
  const [forceOverwrite, setForceOverwrite] = React.useState(false)
  const [singleLoading, setSingleLoading] = React.useState(false)
  const [singleResult, setSingleResult] = React.useState<any>(null)

  // Tab 2: Bulk Category State
  const [bulkCategory, setBulkCategory] = React.useState<string>('mobile-phones')
  const [categoryUrl, setCategoryUrl] = React.useState('https://www.gsmarena.com/samsung-phones-9.php')
  const [bulkSources, setBulkSources] = React.useState<string[]>([])
  const [scanning, setScanning] = React.useState(false)
  const [devices, setDevices] = React.useState<DiscoveredDevice[]>([])
  const [scanPages, setScanPages] = React.useState(0) // 0 = every page of the listing
  const [typeFilter, setTypeFilter] = React.useState<string>('all')
  const [listPage, setListPage] = React.useState(1)
  React.useEffect(() => setListPage(1), [typeFilter])
  const [hideDone, setHideDone] = React.useState(true)
  const visibleDevices = React.useMemo(
    () => {
      const typed = typeFilter === 'all' ? devices : devices.filter((d) => deviceType(d.name, bulkCategory) === typeFilter)
      return hideDone ? typed.filter((d) => d.status !== 'SUCCESS' && d.status !== 'DUPLICATE') : typed
    },
    [devices, typeFilter, bulkCategory, hideDone]
  )
  const pageCount = Math.max(1, Math.ceil(visibleDevices.length / LIST_PAGE_SIZE))
  const pageDevices = React.useMemo(
    () => visibleDevices.slice((listPage - 1) * LIST_PAGE_SIZE, listPage * LIST_PAGE_SIZE),
    [visibleDevices, listPage]
  )
  const typeCounts = React.useMemo(() => {
    const c: Record<string, number> = {}
    for (const d of devices) c[deviceType(d.name, bulkCategory)] = (c[deviceType(d.name, bulkCategory)] || 0) + 1
    return c
  }, [devices])
  const [selectedUrls, setSelectedUrls] = React.useState<Set<string>>(new Set())
  const pendingSelected = React.useMemo(
    () => devices.filter((d) => selectedUrls.has(d.url) && d.status !== 'SUCCESS' && d.status !== 'DUPLICATE').length,
    [devices, selectedUrls]
  )
  const [bulkImporting, setBulkImporting] = React.useState(false)
  const [bulkProgress, setBulkProgress] = React.useState(0)
  const [bulkCurrentIndex, setBulkCurrentIndex] = React.useState(0)
  const [bulkLogs, setBulkLogs] = React.useState<string[]>([])
  const [batchSize, setBatchSize] = React.useState(50)
  const [autoContinue, setAutoContinue] = React.useState(false)
  const [intervalMin, setIntervalMin] = React.useState(3)
  const [nextRunIn, setNextRunIn] = React.useState(0)
  const cancelRef = React.useRef(false)
  const stopScanRef = React.useRef(false)
  const [scanInfo, setScanInfo] = React.useState('')
  const [savedLists, setSavedLists] = React.useState<SavedList[]>([])

  // Automatically fetch exact deep category catalog sources whenever bulkCategory changes
  React.useEffect(() => {
    fetch(`/api/specs/saved-sources?category=${bulkCategory}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.sources) && data.sources.length > 0) {
          setBulkSources(data.sources)
          if (data.sources[0]) {
            setCategoryUrl(data.sources[0])
          }
        }
      })
      .catch(() => {})
  }, [bulkCategory])

  // Tab 3: Saved Sources State
  const [categoryForSources, setCategoryForSources] = React.useState<string>('mobile-phones')
  const [sources, setSources] = React.useState<string[]>([])
  const [savingSources, setSavingSources] = React.useState(false)

  // Dynamic Database Categories State (Auto-syncs whenever any category is added)
  const [dbCategories, setDbCategories] = React.useState<any[]>([])

  React.useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (data?.categories) setDbCategories(data.categories)
      })
      .catch((err) => console.error('Failed to load categories:', err))
  }, [])

  // Group categories into parents and children for hierarchical dropdown rendering
  const categoryHierarchy = React.useMemo(() => {
    if (dbCategories.length === 0) return []

    const parents = dbCategories.filter((c) => !c.parentId)
    const childrenMap: Record<string, any[]> = {}
    for (const c of dbCategories) {
      if (c.parentId) {
        if (!childrenMap[c.parentId]) childrenMap[c.parentId] = []
        childrenMap[c.parentId].push(c)
      }
    }

    return parents.map((p) => ({
      ...p,
      subCategories: childrenMap[p.id] || [],
    }))
  }, [dbCategories])

  // Helper to render hierarchical category options
  const renderCategoryOptions = (currentSelected: string) => {
    if (categoryHierarchy.length === 0) {
      return (
        <>
          <option value="mobile-phones">📱 Mobile Phones &amp; Tablets</option>
          <option value="laptops">💻 Laptops &amp; MacBooks</option>
          <option value="cars">🚗 Cars &amp; Automobiles (PakWheels Specs)</option>
          <option value="bikes">🏍 Bikes &amp; Motorcycles</option>
          <option value="hotels">🏨 Famous Stays &amp; Hotels</option>
          <option value="hostels">🛏️ Hostels &amp; Accommodations</option>
          <option value="restaurants">🍽️ Famous Restaurants &amp; Dining</option>
          <option value="batteries">🔋 Batteries (UPS, Solar, Tubular, Car)</option>
          <option value="solar-power">☀️ Solar Panels &amp; Inverters</option>
          <option value="water-pumps">💧 Water Pumps &amp; Motors</option>
          <option value="celebrities">🌟 Celebrity Net Worth</option>
          <option value="names">👶 Baby Names &amp; Islamic Names</option>
          <option value="general">🌐 General Any Product</option>
        </>
      )
    }

    return (
      <>
        {categoryHierarchy.map((group) => (
          <optgroup
            key={group.id}
            label={`📁 ${group.name.toUpperCase()} (${group.subCategories.length} Sub-Categories)`}
          >
            <option value={group.slug} className="font-bold">
              📁 [MAIN] {group.name}
            </option>
            {group.subCategories.map((sub: any) => (
              <React.Fragment key={sub.id}>
                <option value={sub.slug}>
                  &nbsp;&nbsp;&nbsp;&nbsp;↳ {sub.name}
                </option>
                {sub.children && sub.children.length > 0 && sub.children.map((grand: any) => (
                  <option key={grand.id} value={grand.slug}>
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;• {grand.name} ({sub.name})
                  </option>
                ))}
              </React.Fragment>
            ))}
          </optgroup>
        ))}
        <optgroup label="🌐 GENERAL">
          <option value="general">🌐 General Any Product</option>
        </optgroup>
      </>
    )
  }

  // Load Saved Sources when categoryForSources changes (no arbitrary limit)
  React.useEffect(() => {
    fetch(`/api/specs/saved-sources?category=${categoryForSources}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.sources) && data.sources.length > 0) {
          setSources(data.sources)
        } else {
          setSources([''])
        }
      })
      .catch(() => {})
  }, [categoryForSources])

  // Handler: Single Model Fetch & Generate
  const handleSingleFetch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!singleModel.trim() && !singleUrl.trim()) {
      toast({
        title: 'Input Required',
        description: 'Please enter a mobile phone model or a specs URL.',
        variant: 'warning',
      })
      return
    }

    try {
      setSingleLoading(true)
      setSingleResult(null)

      const res = await fetch('/api/specs/fetch-single', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelName: singleModel.trim(),
          specUrl: singleUrl.trim() || undefined,
          category: selectedCategory,
          status: singleStatus,
          forceOverwrite,
          sourceMode: 'SINGLE',
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to fetch model specs')

      setSingleResult(data)
      setForceOverwrite(false) // Reset force flag

      if (data.isDuplicate && data.merged) {
        toast({ title: '🔁 Already on the site: checked and merged', description: data.message, variant: 'success' })
      } else if (data.isDuplicate) {
        toast({
          title: '⚠️ Duplicate Model Skipped',
          description: `"${data.existingPost?.title}" already exists on the site. View existing post or update it.`,
          variant: 'warning',
        })
      } else {
        toast({
          title: 'Post Created Successfully',
          description: `Specs for "${data.title}" have been saved as ${singleStatus.toLowerCase()}.`,
          variant: 'success',
        })
      }
    } catch (err: any) {
      toast({
        title: 'Fetch Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSingleLoading(false)
    }
  }

  // Saved lists (kept in this browser, so a long category is fetched once and finished later)
  const queueKey = (cat: string, url: string) => QUEUE_PREFIX + cat + '|' + url.trim()
  const refreshSavedLists = React.useCallback(() => {
    const out: SavedList[] = []
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || ''
        if (!k.startsWith(QUEUE_PREFIX)) continue
        const v = JSON.parse(localStorage.getItem(k) || 'null')
        if (!v || !Array.isArray(v.devices)) continue
        out.push({
          key: k,
          category: v.category,
          url: v.url,
          total: v.devices.length,
          done: v.devices.filter((d: any) => d.status === 'SUCCESS' || d.status === 'DUPLICATE').length,
          savedAt: v.savedAt,
        })
      }
    } catch {}
    setSavedLists(out.sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt))))
  }, [])

  React.useEffect(() => {
    refreshSavedLists()
  }, [refreshSavedLists])

  // keep the list saved while it changes
  React.useEffect(() => {
    if (devices.length === 0 || !categoryUrl.trim()) return
    const t = setTimeout(() => {
      try {
        localStorage.setItem(
          queueKey(bulkCategory, categoryUrl),
          JSON.stringify({
            category: bulkCategory,
            url: categoryUrl.trim(),
            savedAt: new Date().toISOString(),
            devices: devices.map((d) => ({ name: d.name, url: d.url, imageUrl: d.imageUrl, status: d.status === 'PROCESSING' ? 'IDLE' : d.status })),
          })
        )
        refreshSavedLists()
      } catch {}
    }, 800)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devices])

  const resumeSavedList = (k: string) => {
    try {
      const v = JSON.parse(localStorage.getItem(k) || 'null')
      if (!v) return
      setBulkCategory(v.category)
      setCategoryUrl(v.url)
      const list: DiscoveredDevice[] = v.devices.map((d: any) => ({ ...d, status: d.status || 'IDLE' }))
      setDevices(list)
      setTypeFilter('all')
      setListPage(1)
      setSelectedUrls(new Set(list.filter((d) => d.status !== 'SUCCESS' && d.status !== 'DUPLICATE').map((d) => d.url)))
    } catch {}
  }

  const deleteSavedList = (k: string) => {
    localStorage.removeItem(k)
    refreshSavedLists()
  }

  // Handler: Scan Category URL: every page of the listing, a few pages per request
  const handleScanCategory = async () => {
    if (!categoryUrl.trim()) {
      toast({ title: 'Category URL Required', description: 'Please enter a brand or category URL.', variant: 'warning' })
      return
    }
    setScanning(true)
    stopScanRef.current = false
    // remember what is already done: the list on screen and the list saved for this link
    const known = new Map<string, DiscoveredDevice>(devices.map((d) => [d.url, d]))
    try {
      const saved = JSON.parse(localStorage.getItem(queueKey(bulkCategory, categoryUrl)) || 'null')
      if (saved && Array.isArray(saved.devices)) for (const d of saved.devices) if (!known.has(d.url)) known.set(d.url, d)
    } catch {}
    const collected: DiscoveredDevice[] = []
    const seen = new Set<string>()
    const pageCap = scanPages === 0 ? 100 : scanPages
    let pagesDone = 0
    let url = categoryUrl.trim()
    try {
      while (url && pagesDone < pageCap) {
        const chunk = Math.min(5, pageCap - pagesDone)
        setScanInfo(`Reading pages ${pagesDone + 1}-${pagesDone + chunk}… ${collected.length} items found so far`)
        const res = await fetch('/api/specs/fetch-category', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ categoryUrl: url, category: bulkCategory, maxPages: chunk }),
        })
        const data = await res.json()
        if (!res.ok) {
          if (collected.length === 0) throw new Error(data.error || 'Failed to scan category')
          break // later pages failed: keep what we already have
        }
        let added = 0
        for (const d of data.devices as any[]) {
          if (seen.has(d.url)) continue
          seen.add(d.url)
          const old = known.get(d.url)
          collected.push({ ...d, status: old?.status && old.status !== 'PROCESSING' ? old.status : 'IDLE' })
          added++
        }
        setDevices([...collected])
        pagesDone += chunk
        if (added === 0 || !data.nextUrl || stopScanRef.current) break
        url = data.nextUrl
        await new Promise((r) => setTimeout(r, 500))
      }
      // Skip what is already on the site (checked against the database, so it works from any link or browser)
      let alreadyOnSite = 0
      try {
        const pending = collected.filter((d) => d.status !== 'SUCCESS' && d.status !== 'DUPLICATE')
        if (pending.length) {
          const r = await fetch('/api/specs/check-existing', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ names: pending.map((d) => d.name) }),
          })
          const j = await r.json()
          if (r.ok && Array.isArray(j.existing)) {
            const have = new Set<string>(j.existing)
            for (const d of collected) {
              if (d.status !== 'SUCCESS' && d.status !== 'DUPLICATE' && have.has(d.name)) {
                d.status = 'SUCCESS'
                alreadyOnSite++
              }
            }
            setDevices([...collected])
          }
        }
      } catch {}
      const fresh = collected.filter((d) => d.status !== 'SUCCESS' && d.status !== 'DUPLICATE').length
      setTypeFilter('all')
      setListPage(1)
      setSelectedUrls(new Set(collected.filter((d) => d.status !== 'SUCCESS' && d.status !== 'DUPLICATE').map((d) => d.url)))
      toast({
        title: 'Category Scanned',
        description: `Found ${collected.length} items (${pagesDone} page(s)). ${alreadyOnSite} are already on your site and are skipped; ${fresh} new ones are selected and ready.`,
        variant: 'success',
      })
    } catch (err: any) {
      toast({ title: 'Scan Error', description: err.message, variant: 'destructive' })
    } finally {
      setScanning(false)
      setScanInfo('')
    }
  }

  // Toggle selection
  const toggleSelectAll = () => {
    const allVisibleSelected = visibleDevices.length > 0 && visibleDevices.every((d) => selectedUrls.has(d.url))
    setSelectedUrls(allVisibleSelected ? new Set() : new Set(visibleDevices.map((d) => d.url)))
  }

  const toggleSelectOne = (url: string) => {
    const next = new Set(selectedUrls)
    if (next.has(url)) next.delete(url)
    else next.add(url)
    setSelectedUrls(next)
  }

  // Handler: Run Bulk Import: only `batchSize` items per batch (as Draft); the rest stay in the list.
  const handleRunBulkImport = async () => {
    const queue = devices.filter((d) => selectedUrls.has(d.url) && d.status !== 'SUCCESS' && d.status !== 'DUPLICATE')
    if (queue.length === 0) {
      toast({ title: 'Nothing to import', description: 'No pending items are selected.', variant: 'warning' })
      return
    }
    cancelRef.current = false
    setBulkImporting(true)
    setBulkProgress(0)
    setBulkCurrentIndex(0)
    setBulkLogs([`Pending: ${queue.length}. Importing ${Math.min(batchSize, queue.length)} now as Draft.`])
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
    let stopped = false
    let doneTotal = 0

    for (let start = 0; start < queue.length && !stopped; start += batchSize) {
      const batch = queue.slice(start, start + batchSize)
      for (let i = 0; i < batch.length; i++) {
        if (cancelRef.current) {
          stopped = true
          break
        }
        const dev = batch[i]
        setBulkCurrentIndex(i + 1)
        setBulkProgress(Math.round(((i + 1) / batch.length) * 100))
        setDevices((prev) => prev.map((d) => (d.url === dev.url ? { ...d, status: 'PROCESSING' } : d)))
        setBulkLogs((prev) => [`[${i + 1}/${batch.length}] ${dev.name}…`, ...prev.slice(0, 40)])
        await sleep(400)
        try {
          const res = await fetch('/api/specs/fetch-single', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              modelName: dev.name,
              specUrl: dev.url,
              imageUrl: dev.imageUrl,
              category: bulkCategory,
              status: 'DRAFT',
              sourceMode: 'BULK',
              forceOverwrite: false,
            }),
          })
          const resData = await res.json()
          if (!res.ok) {
            if (res.status === 429 || resData.cooldown) {
              setDevices((prev) => prev.map((d) => (d.url === dev.url ? { ...d, status: 'IDLE' } : d)))
              setBulkLogs((prev) => [`⛔ Source site asked us to wait. Stopped on purpose: ${resData.error || 'cooldown'}`, ...prev.slice(0, 40)])
              stopped = true
              break
            }
            throw new Error(resData.error || 'Failed to import')
          }
          if (resData.isDuplicate && resData.merged) {
            const mg = resData.merged
            setDevices((prev) => prev.map((d) => (d.url === dev.url ? { ...d, status: 'SUCCESS' } : d)))
            setBulkLogs((prev) => [`🔁 EXISTS: ${dev.name}: ${mg.mode === 'regenerated' ? 'rebuilt from real specs' : mg.mode === 'merged' ? `${mg.count} missing spec(s) added` : 'nothing missing'}${mg.imageAdded ? ' + image added' : ''}.`, ...prev.slice(0, 40)])
          } else if (resData.isDuplicate) {
            setDevices((prev) => prev.map((d) => (d.url === dev.url ? { ...d, status: 'DUPLICATE' } : d)))
            setBulkLogs((prev) => [`⚠️ SKIPPED DUPLICATE: ${dev.name} already exists as "${resData.existingPost?.title}".`, ...prev.slice(0, 40)])
          } else {
            setDevices((prev) => prev.map((d) => (d.url === dev.url ? { ...d, status: 'SUCCESS' } : d)))
            setBulkLogs((prev) => [`✓ SUCCESS: ${dev.name} saved as Draft (${resData.post?.slug || 'saved'}).`, ...prev.slice(0, 40)])
          }
        } catch (err: any) {
          setDevices((prev) => prev.map((d) => (d.url === dev.url ? { ...d, status: 'ERROR', error: err.message } : d)))
          setBulkLogs((prev) => [`✗ ERROR on ${dev.name}: ${err.message}`, ...prev.slice(0, 40)])
        }
        doneTotal++
      }
      if (stopped) break

      const remaining = queue.length - (start + batch.length)
      if (remaining <= 0) break
      if (!autoContinue) {
        setBulkLogs((prev) => [`⏸ Batch finished. ${remaining} items are still waiting in the list. Press Import again for the next ${Math.min(batchSize, remaining)}.`, ...prev.slice(0, 40)])
        break
      }
      // automatic: wait, then do the next batch
      setBulkLogs((prev) => [`⏳ Next batch of ${Math.min(batchSize, remaining)} starts in ${intervalMin} min (${remaining} waiting). Keep this tab open.`, ...prev.slice(0, 40)])
      for (let sec = intervalMin * 60; sec > 0; sec--) {
        if (cancelRef.current) {
          stopped = true
          break
        }
        setNextRunIn(sec)
        await sleep(1000)
      }
      setNextRunIn(0)
    }

    setBulkImporting(false)
    setNextRunIn(0)
    toast({
      title: stopped ? 'Bulk import stopped' : 'Batch finished',
      description: stopped
        ? 'Finished items stay saved. Press Import to continue later.'
        : `${doneTotal} item(s) processed as Draft. Check them in Posts > Drafts.`,
      variant: stopped ? 'warning' : 'success',
    })
  }

  // Handler: Save Persistent 5 Sources
  // From the price-sources card: put the chosen websites into the list below and save it at once.
  const hostOfUrl = (u: string) => { try { return new URL(u.trim()).hostname.replace(/^www\./, '').toLowerCase() } catch { return '' } }
  const addPriceSources = async (urls: string[]) => {
    const have = new Set(sources.map(hostOfUrl).filter(Boolean))
    const fresh = urls.filter((u) => { const h = hostOfUrl(u); if (!h || have.has(h)) return false; have.add(h); return true })
    if (fresh.length === 0) { toast({ title: 'Already in the list', description: 'Those websites are already in the list below.' }); return }
    const next = [...sources.filter((s) => s.trim()), ...fresh]
    setSources(next)
    try {
      const res = await fetch('/api/specs/saved-sources', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ category: categoryForSources, sources: next }) })
      if (!res.ok) throw new Error('Failed to save source websites')
      toast({ title: 'Added and saved', description: `${fresh.length} website(s) added to ${categoryForSources.replace('-', ' ')} sources.`, variant: 'success' })
    } catch (err: any) {
      toast({ title: 'Added here, but not saved', description: err.message + ' Press the Save button below.', variant: 'destructive' })
    }
  }

  const handleSaveSources = async () => {
    try {
      setSavingSources(true)
      const res = await fetch('/api/specs/saved-sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: categoryForSources, sources }),
      })

      if (!res.ok) throw new Error('Failed to save source websites')

      toast({
        title: 'Sources Saved',
        description: `Your persistent source websites for ${categoryForSources.replace('-', ' ')} have been updated in the database.`,
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Error Saving Sources',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSavingSources(false)
    }
  }

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Cpu className="h-7 w-7" />
          </div>
          <span>Mobile Specs Auto-Importer (Single Post &amp; Bulk Scanner)</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate individual posts for new phone releases, or batch-scan brand catalogs with 22-country worldwide prices and official device thumbnails.
        </p>
      </div>

      {/* Prominent Mode Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Mode 1: Single Post Generator */}
        <div
          onClick={() => setActiveTab('single')}
          className={`cursor-pointer p-5 rounded-2xl border-2 transition-all shadow-xs relative ${
            activeTab === 'single'
              ? 'border-blue-600 bg-blue-500/10 shadow-md ring-2 ring-blue-500/20'
              : 'border-border bg-card hover:border-blue-500/40 hover:bg-muted/30'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-xl ${activeTab === 'single' ? 'bg-blue-600 text-white' : 'bg-muted text-muted-foreground'}`}>
                <Smartphone className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                  <span>📱 Single Post Importer</span>
                  <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                    New Phone Launches
                  </Badge>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Fetch specs &amp; create 1 post for any newly launched model.
                </p>
              </div>
            </div>
            {activeTab === 'single' && (
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600"></span>
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground mt-3 pt-3 border-t border-border/50">
            <strong>Ideal for:</strong> Daily new releases. Just type the phone name (e.g. <code>Infinix Hot 50</code>, <code>Galaxy S25</code>) to generate an instant single post.
          </p>
        </div>

        {/* Mode 2: Bulk Category Importer */}
        <div
          onClick={() => setActiveTab('bulk')}
          className={`cursor-pointer p-5 rounded-2xl border-2 transition-all shadow-xs relative ${
            activeTab === 'bulk'
              ? 'border-purple-600 bg-purple-500/10 shadow-md ring-2 ring-purple-500/20'
              : 'border-border bg-card hover:border-purple-500/40 hover:bg-muted/30'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-xl ${activeTab === 'bulk' ? 'bg-purple-600 text-white' : 'bg-muted text-muted-foreground'}`}>
                <Layers className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                  <span>📦 Bulk Category Importer</span>
                  <Badge variant="outline" className="text-[10px] bg-purple-500/10 text-purple-600 border-purple-500/30">
                    Full Catalog Scan
                  </Badge>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Scan an entire brand or category link to import 20–50 phones at once.
                </p>
              </div>
            </div>
            {activeTab === 'bulk' && (
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-600"></span>
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground mt-3 pt-3 border-t border-border/50">
            <strong>Ideal for:</strong> Catalog population. Paste a brand link and import the entire lineup in batch.
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 max-w-3xl">
          <TabsTrigger value="single" className="text-xs font-semibold flex items-center gap-1.5">
            <Smartphone className="h-3.5 w-3.5" />
            <span>Single Post Importer</span>
          </TabsTrigger>
          <TabsTrigger value="bulk" className="text-xs font-semibold flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" />
            <span>Bulk Category Importer</span>
          </TabsTrigger>
          <TabsTrigger value="sources" className="text-xs font-semibold flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" />
            <span>Saved Sources</span>
          </TabsTrigger>
          <TabsTrigger value="template" className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Layout &amp; Worldwide Prices</span>
          </TabsTrigger>
        </TabsList>

        {/* ================= TAB 1: SINGLE MODEL IMPORTER ================= */}
        <TabsContent value="single" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Input Card */}
            <Card className="lg:col-span-5 border-2 border-blue-500/20 shadow-sm">
              <CardHeader className="bg-muted/10 border-b pb-4">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 text-[10px]">
                    Single Post Mode
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">Universal Product Importer</span>
                </div>
                <CardTitle className="text-lg font-bold flex items-center space-x-2 pt-1">
                  <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <span>Universal Product Specs Generator</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Fetch specs &amp; pricing for any Mobile, Laptop, Battery, Car, Bike, Water Pump, or Solar equipment. Searches top 10 Google results (expanding to top 20), extracts 22-country pricing, generates studio graphic, and creates the post.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleSingleFetch}>
                <CardContent className="space-y-4 pt-5">
                  {/* Category Selector */}
                  <div className="space-y-1.5">
                    <Label htmlFor="category-select" className="text-xs font-semibold">
                      Product / Entity Category <span className="text-rose-500">*</span>
                    </Label>
                    <select
                      id="category-select"
                      value={selectedCategory}
                      onChange={(e) => {
                        setSelectedCategory(e.target.value)
                        setSingleModel('')
                      }}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground font-medium shadow-xs focus:outline-hidden focus:ring-2 focus:ring-primary"
                    >
                      {renderCategoryOptions(selectedCategory)}
                    </select>
                  </div>

                  {/* Celebrity No-Photo Notice Banner */}
                  {selectedCategory === 'celebrities' && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                      <div>
                        <span className="font-bold">Information &amp; Intelligence Mode:</span>
                        <p className="text-[11px] mt-0.5 leading-relaxed">
                          Per requirement, celebrity net worth profiles do not include photos or images. The post will strictly present verified financial intelligence, 22-currency worldwide net worth, salary, real estate, and career timelines.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Quick Click Suggestions based on selected category */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-muted-foreground block">
                      Quick Fill Suggestions:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedCategory === 'celebrities'
                        ? ['Shah Rukh Khan', 'Salman Khan', 'Tom Cruise', 'Babar Azam', 'Atif Aslam', 'Mahira Khan', 'Elon Musk', 'Cristiano Ronaldo']
                        : selectedCategory === 'names'
                          ? ['Muhammad', 'Ayan', 'Zoya', 'Fatima', 'Zayd', 'Aaira', 'Meerab', 'Hamza']
                          : selectedCategory === 'hotels'
                            ? ['Serena Hotel Islamabad', 'Pearl Continental Lahore', 'Burj Al Arab Dubai', 'Marriott Karachi']
                            : selectedCategory === 'restaurants'
                              ? ['Monal Islamabad', 'Kolachi Karachi', 'Haveli Lahore', 'Bundu Khan']
                              : selectedCategory === 'laptops'
                                ? ['MacBook Pro M3 Max', 'Dell XPS 15 9530', 'Lenovo Legion Pro 7i', 'HP Pavilion 15']
                                : selectedCategory === 'batteries'
                                  ? ['Phoenix TX 1800 Tubular', 'Osaka Platinum 200Ah', 'Daewoo DLS-240 Tubular', 'Exide Solar Max']
                                  : selectedCategory === 'cars'
                                    ? ['Toyota Corolla Altis 1.6', 'Honda Civic RS Turbo', 'Suzuki Alto VXR', 'Kia Sportage FWD']
                                    : selectedCategory === 'bikes'
                                      ? ['Honda CG 125 Self Start', 'Yamaha YBR 125G', 'Suzuki GS 150', 'Honda CD 70 Dream']
                                      : selectedCategory === 'water-pumps'
                                        ? ['Pedrollo 1.0 HP Water Pump', 'Golden Pump 1.5 HP Monoblock', 'Submersible Deep Well 2 HP']
                                        : selectedCategory === 'solar-power'
                                          ? ['Longi Hi-MO 6 585W Mono PERC', 'Jinko Tiger Neo 575W N-Type', 'Inverex Nitrox 5kW Hybrid Inverter']
                                          : ['Infinix Hot 30 Play NFC', 'Samsung Galaxy S24 Ultra', 'Xiaomi Redmi Note 13 Pro', 'iPhone 16 Pro Max']
                      ).map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => setSingleModel(name)}
                          className="px-2.5 py-1 text-[10px] rounded-lg border bg-muted/40 hover:bg-muted text-foreground transition font-medium"
                        >
                          + {name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="model-name" className="text-xs font-semibold">
                      {selectedCategory === 'celebrities' ? 'Celebrity Name' : selectedCategory === 'names' ? 'Name to Research' : selectedCategory === 'hotels' ? 'Hotel / Resort Name' : selectedCategory === 'restaurants' ? 'Restaurant Name' : 'Product / Model Name'} <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      id="model-name"
                      placeholder={
                        selectedCategory === 'celebrities'
                          ? 'e.g. Shah Rukh Khan, Salman Khan, or Tom Cruise'
                          : selectedCategory === 'names'
                            ? 'e.g. Muhammad, Zoya, or Ayan'
                            : selectedCategory === 'hotels'
                              ? 'e.g. Serena Hotel Islamabad or Burj Al Arab'
                              : selectedCategory === 'restaurants'
                                ? 'e.g. Monal Restaurant Islamabad or Kolachi Karachi'
                                : selectedCategory === 'laptops'
                                  ? 'e.g. MacBook Pro M3 or Dell XPS 15'
                                  : selectedCategory === 'batteries'
                                    ? 'e.g. Phoenix TX 1800 Tubular Battery'
                                    : selectedCategory === 'cars'
                                      ? 'e.g. Toyota Corolla Altis 1.6'
                                      : selectedCategory === 'bikes'
                                        ? 'e.g. Honda CG 125 Self Start'
                                        : selectedCategory === 'water-pumps'
                                          ? 'e.g. Pedrollo 1.0 HP Water Pump'
                                          : selectedCategory === 'solar-power'
                                            ? 'e.g. Longi Hi-MO 6 585W'
                                            : 'e.g. Infinix Hot 30 Play NFC or Samsung Galaxy S24 Ultra'
                      }
                      value={singleModel}
                      onChange={(e) => setSingleModel(e.target.value)}
                      disabled={singleLoading}
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Enter the exact name only. Title and H1 will be strictly set to this name.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="spec-url" className="text-xs font-semibold">
                        Direct Specs URL (Optional)
                      </Label>
                      <button
                        type="button"
                        onClick={() => {
                          setCategoryForSources(selectedCategory)
                          setActiveTab('sources')
                        }}
                        className="text-[11px] text-blue-600 hover:underline font-semibold flex items-center gap-1"
                      >
                        + Add / Manage Sources
                      </button>
                    </div>
                    <Input
                      id="spec-url"
                      placeholder="Enter technical spec URL or product page link (optional)"
                      value={singleUrl}
                      onChange={(e) => setSingleUrl(e.target.value)}
                      disabled={singleLoading}
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Leave empty to auto-search configured sources.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Post Status</Label>
                    <div className="flex items-center space-x-4 pt-1">
                      <label className="flex items-center space-x-2 text-xs cursor-pointer">
                        <input
                          type="radio"
                          name="singleStatus"
                          value="DRAFT"
                          checked={singleStatus === 'DRAFT'}
                          onChange={() => setSingleStatus('DRAFT')}
                          className="text-primary"
                        />
                        <span className="font-medium">Save as Draft (Review First)</span>
                      </label>
                      <label className="flex items-center space-x-2 text-xs cursor-pointer">
                        <input
                          type="radio"
                          name="singleStatus"
                          value="PUBLISHED"
                          checked={singleStatus === 'PUBLISHED'}
                          onChange={() => setSingleStatus('PUBLISHED')}
                          className="text-primary"
                        />
                        <span className="font-medium">Publish Immediately</span>
                      </label>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t pt-4">
                  <Button
                    type="submit"
                    disabled={singleLoading}
                    size="lg"
                    className="w-full space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md py-6 text-sm"
                  >
                    {singleLoading ? (
                      <>
                        <RefreshCw className="h-5 w-5 animate-spin" />
                        <span>Fetching Single Phone Specs &amp; Generating Thumbnail...</span>
                      </>
                    ) : (
                      <>
                        <Smartphone className="h-5 w-5" />
                        <span>🚀 Fetch Single Mobile Specs &amp; Create Post</span>
                      </>
                    )}
                  </Button>
                </CardFooter>
              </form>
            </Card>

            {/* Live Preview Card */}
            <Card className="lg:col-span-7 flex flex-col">
              <CardHeader className="pb-3 border-b">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold">Generated Post Preview</CardTitle>
                  {singleResult?.post && (
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-emerald-600 bg-emerald-500/10">
                        {singleResult.post.status}
                      </Badge>
                      <Button variant="outline" size="xs" asChild>
                        <Link href={`/admin/posts/${singleResult.post.id}`}>
                          <Edit3 className="h-3 w-3 mr-1" />
                          <span>Edit</span>
                        </Link>
                      </Button>
                      <Button variant="outline" size="xs" asChild>
                        <Link href={`/posts/${singleResult.post.slug}?preview=true`} target="_blank">
                          <Eye className="h-3 w-3 mr-1" />
                          <span>View Page</span>
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6 flex-1 flex flex-col justify-center">
                {singleLoading ? (
                  <div className="text-center py-12 space-y-3">
                    <RefreshCw className="h-8 w-8 text-primary animate-spin mx-auto" />
                    <p className="text-sm font-semibold">Extracting Hardware Specs & Downloading Device Photo...</p>
                    <p className="text-xs text-muted-foreground">Running strict deduplication and generating 12-country price rates.</p>
                  </div>
                ) : singleResult ? (
                  singleResult.isDuplicate ? (
                    <div className="p-5 rounded-2xl border-2 border-amber-500/40 bg-amber-500/10 space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-400">
                          <AlertCircle className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 text-xs font-bold">
                              ⚠️ Duplicate Model Detected
                            </Badge>
                            <span className="text-xs font-mono text-muted-foreground">{singleResult.similarity}% Match</span>
                          </div>
                          <h4 className="text-base font-bold text-foreground mt-1">
                            &quot;{singleResult.existingPost?.title}&quot; already exists on your website!
                          </h4>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {singleResult.message}
                          </p>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-background/80 border space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Existing Model Title:</span>
                          <span className="font-bold text-foreground">{singleResult.existingPost?.title}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Post Status:</span>
                          <Badge variant="outline" className="text-[10px] text-emerald-600 bg-emerald-500/10 font-bold">
                            {singleResult.existingPost?.status}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">URL Permalink:</span>
                          <span className="font-mono text-[11px] text-blue-600 dark:text-blue-400">
                            /posts/{singleResult.existingPost?.slug}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/posts/${singleResult.existingPost?.slug}`} target="_blank">
                            <Eye className="h-3.5 w-3.5 mr-1" />
                            <span>View Live Page</span>
                          </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/admin/posts/${singleResult.existingPost?.id}`}>
                            <Edit3 className="h-3.5 w-3.5 mr-1" />
                            <span>Edit Existing Post</span>
                          </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link href="/admin/duplicates">
                            <Layers className="h-3.5 w-3.5 mr-1" />
                            <span>Duplicate Manager</span>
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="default"
                          size="sm"
                          onClick={() => {
                            setForceOverwrite(true)
                            setTimeout(() => {
                              const form = document.querySelector('form')
                              if (form) form.requestSubmit()
                            }, 50)
                          }}
                          className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs ml-auto"
                        >
                          <span>Force Overwrite / Update Existing</span>
                        </Button>
                      </div>
                    </div>
                  ) : (
                  <div className="space-y-6">
                    {/* Thumbnail Render Preview */}
                    {singleResult.thumbnail?.url && (
                      <div className="rounded-xl overflow-hidden border bg-card p-2 flex flex-col items-center">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground mb-2 tracking-wider">
                          Official Studio Device Render (WebP)
                        </span>
                        <div className="relative w-full aspect-[16/9] max-h-52 bg-slate-50 dark:bg-slate-900 rounded-lg overflow-hidden">
                          <Image
                            src={singleResult.thumbnail.url}
                            alt={singleResult.title}
                            fill
                            className="object-contain p-2"
                          />
                        </div>
                      </div>
                    )}

                    {/* Quick Specs 6-tile Preview */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <div className="p-2.5 rounded-lg border bg-muted/30 text-center">
                        <span className="text-[9px] uppercase font-bold text-muted-foreground block">RAM</span>
                        <span className="text-xs font-bold text-foreground">{singleResult.specs?.ram || '12 GB'}</span>
                      </div>
                      <div className="p-2.5 rounded-lg border bg-muted/30 text-center">
                        <span className="text-[9px] uppercase font-bold text-muted-foreground block">Battery</span>
                        <span className="text-xs font-bold text-foreground">{singleResult.specs?.battery || '5000 mAh'}</span>
                      </div>
                      <div className="p-2.5 rounded-lg border bg-muted/30 text-center">
                        <span className="text-[9px] uppercase font-bold text-muted-foreground block">Processor</span>
                        <span className="text-xs font-bold text-foreground truncate block">{singleResult.specs?.processor || 'Flagship'}</span>
                      </div>
                      <div className="p-2.5 rounded-lg border bg-muted/30 text-center">
                        <span className="text-[9px] uppercase font-bold text-muted-foreground block">Camera</span>
                        <span className="text-xs font-bold text-foreground">{singleResult.specs?.cameraMain?.slice(0, 15) || '50 MP'}</span>
                      </div>
                      <div className="p-2.5 rounded-lg border bg-muted/30 text-center">
                        <span className="text-[9px] uppercase font-bold text-muted-foreground block">Display</span>
                        <span className="text-xs font-bold text-foreground">{singleResult.specs?.display?.slice(0, 15) || '6.8 AMOLED'}</span>
                      </div>
                      <div className="p-2.5 rounded-lg border bg-emerald-500/10 border-emerald-500/20 text-center">
                        <span className="text-[9px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block">Local Price</span>
                        <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">{singleResult.specs?.priceLocal}</span>
                      </div>
                    </div>

                    {/* Summarized Competitor Content Preview */}
                    {singleResult.specs?.competitorSections && singleResult.specs.competitorSections.length > 0 && (
                      <div className="p-3.5 rounded-xl border border-blue-500/20 bg-blue-500/5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                            <span>📊</span>
                            <span>Summarized Competitor Content ({singleResult.specs.competitorSections.length} Sections)</span>
                          </span>
                          <Badge variant="outline" className="text-[10px] text-blue-600 border-blue-500/30">
                            H2, H3, H4 Summaries Under Specs
                          </Badge>
                        </div>
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
                          {singleResult.specs.competitorSections.slice(0, 6).map((sec: any, idx: number) => (
                            <div key={idx} className="p-2 rounded-lg bg-background/80 border text-left">
                              <span className="font-bold text-foreground text-[11px] block">
                                <span className="uppercase text-[9px] px-1 py-0.5 rounded bg-muted mr-1.5 font-mono text-muted-foreground">{sec.tag}</span>
                                {sec.heading}
                              </span>
                              <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{sec.content}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* NLP Semantic Entities & Search Keywords Preview */}
                    {singleResult.specs?.nlpKeywords && singleResult.specs.nlpKeywords.length > 0 && (
                      <div className="p-3.5 rounded-xl border border-primary/20 bg-primary/5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                            <span>🧠</span>
                            <span>NLP Semantic Entities &amp; Search Keywords ({singleResult.specs.nlpKeywords.length})</span>
                          </span>
                          <Badge variant="outline" className="text-[10px] text-primary border-primary/30">
                            NLP Entity Cluster
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto pr-1">
                          {singleResult.specs.nlpKeywords.slice(0, 30).map((kw: string, kidx: number) => (
                            <span key={kidx} className="px-2 py-0.5 rounded-md bg-background border text-[10px] font-medium text-foreground">
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="p-3 rounded-lg border bg-amber-500/10 text-amber-900 dark:text-amber-200 text-xs">
                      <span className="font-semibold block mb-0.5">Important Price Notice Included:</span>
                      Single standardized disclaimer, 22-country worldwide price table, and competitor summaries attached at the bottom.
                    </div>
                  </div>
                  )
                ) : (
                  <div className="text-center py-16 text-muted-foreground space-y-2">
                    <Cpu className="h-10 w-10 mx-auto opacity-30" />
                    <p className="text-sm">No phone specs fetched yet.</p>
                    <p className="text-xs">Enter a mobile model name on the left and click &quot;Fetch Specs &amp; Create Post&quot;.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ================= TAB 2: BULK CATEGORY IMPORTER ================= */}
        <TabsContent value="bulk" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="text-base font-semibold flex items-center space-x-2">
                  <Layers className="h-4 w-4 text-blue-500" />
                  <span>Bulk Category &amp; Catalog Scanner</span>
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Label htmlFor="bulk-category-select" className="text-xs font-semibold whitespace-nowrap">
                    Bulk Category:
                  </Label>
                  <select
                    id="bulk-category-select"
                    value={bulkCategory}
                    onChange={(e) => {
                      const newCat = e.target.value
                      setBulkCategory(newCat)
                      setDevices([])
                      setSelectedUrls(new Set())
                    }}
                    className="px-3 py-1.5 text-xs rounded-lg border border-border bg-background text-foreground font-semibold shadow-xs"
                  >
                    {renderCategoryOptions(bulkCategory)}
                  </select>
                </div>
              </div>
              <CardDescription className="text-xs">
                Select any category to batch-scan entire brand catalogs, models, or name lists. Discover all items and auto-import them into Draft with full specifications, 22-country rates, and NLP semantic keyword entities.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Quick Brand Presets for Selected Category */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground block">
                  Configured Deep Catalog Sources for <strong className="text-foreground uppercase">{bulkCategory.replace('-', ' ')}</strong> ({bulkSources.length} Verified Sources):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {bulkSources.map((presetUrl, idx) => {
                    let label = presetUrl
                    try {
                      const u = new URL(presetUrl)
                      const pathEnd = u.pathname.replace(/\/$/, '').split('/').pop() || ''
                      const host = u.hostname.replace('www.', '')
                      label = pathEnd && pathEnd.length > 2 ? `${host} / ${pathEnd}` : host
                    } catch {}
                    return (
                      <button
                        key={presetUrl + idx}
                        type="button"
                        onClick={() => setCategoryUrl(presetUrl)}
                        title={presetUrl}
                        className={`px-2.5 py-1 text-[10px] rounded-lg border transition font-medium ${
                          categoryUrl === presetUrl
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs font-bold'
                            : 'bg-muted/40 hover:bg-muted text-foreground'
                        }`}
                      >
                        #{idx + 1}: {label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* URL Input & Scan Action */}
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-semibold text-foreground">Catalog Link or Source Directory:</span>
                <button
                  type="button"
                  onClick={() => {
                    setCategoryForSources(bulkCategory)
                    setActiveTab('sources')
                  }}
                  className="text-[11px] text-purple-600 hover:underline font-semibold flex items-center gap-1"
                >
                  + Add / Manage Sources
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 space-y-1">
                  <Input
                    placeholder="Enter brand catalog URL or category page link"
                    value={categoryUrl}
                    onChange={(e) => setCategoryUrl(e.target.value)}
                    disabled={scanning || bulkImporting}
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Paste the category / listing page link of ANY website (the page that shows many products). All items of
                    that page are found, and every imported post is saved as Draft in your category:{' '}
                    <strong className="text-foreground">{bulkCategory}</strong> (and its parent categories).
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <Label htmlFor="scanPages" className="text-[11px] whitespace-nowrap">Pages to scan</Label>
                    <select
                      id="scanPages"
                      value={scanPages}
                      onChange={(e) => setScanPages(Number(e.target.value))}
                      disabled={scanning || bulkImporting}
                      className="h-7 rounded-md border border-border bg-background px-2 text-xs"
                    >
                      <option value={0}>All pages</option>
                      <option value={1}>1 page</option>
                      <option value={3}>3 pages</option>
                      <option value={5}>5 pages</option>
                      <option value={10}>10 pages</option>
                    </select>
                    <span className="text-[11px] text-muted-foreground">(follows the site's Next page link; the whole list is kept)</span>
                  </div>
                </div>
                <Button
                  onClick={handleScanCategory}
                  disabled={scanning || bulkImporting}
                  className="space-x-1.5 shrink-0 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  {scanning ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Scanning…</span>
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      <span>Scan Category Items</span>
                    </>
                  )}
                </Button>
              </div>

              {scanning && (
                <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-xs">
                  <span>{scanInfo}</span>
                  <Button size="sm" variant="outline" onClick={() => (stopScanRef.current = true)}>Stop scanning</Button>
                </div>
              )}

              {savedLists.length > 0 && !scanning && (
                <div className="rounded-lg border p-3 space-y-2">
                  <div className="text-xs font-semibold">Saved lists (kept in this browser, so you can finish them later)</div>
                  {savedLists.slice(0, 6).map((l) => (
                    <div key={l.key} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="truncate max-w-md" title={l.url}>{l.url}</span>
                      <span className="text-muted-foreground">{l.done} of {l.total} done · {l.category}</span>
                      <span className="flex gap-1">
                        <Button size="sm" variant="outline" onClick={() => resumeSavedList(l.key)}>Open</Button>
                        <Button size="sm" variant="ghost" onClick={() => deleteSavedList(l.key)}>Delete</Button>
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Discovered Devices Table */}
              {devices.length > 0 && (
                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center space-x-3">
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={toggleSelectAll}
                        disabled={bulkImporting}
                        className="text-xs space-x-1"
                      >
                        {visibleDevices.length > 0 && visibleDevices.every((d) => selectedUrls.has(d.url)) ? (
                          <>
                            <Square className="h-3.5 w-3.5" />
                            <span>Deselect All</span>
                          </>
                        ) : (
                          <>
                            <CheckSquare className="h-3.5 w-3.5" />
                            <span>Select All ({visibleDevices.length})</span>
                          </>
                        )}
                      </Button>
                      <Badge variant="secondary" className="font-mono text-xs">
                        {selectedUrls.size} of {visibleDevices.length} Selected
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <div className="flex items-center gap-1.5">
                        <Label htmlFor="batchSize" className="whitespace-nowrap">Draft per batch</Label>
                        <select
                          id="batchSize"
                          value={batchSize}
                          onChange={(e) => setBatchSize(Number(e.target.value))}
                          disabled={bulkImporting}
                          className="h-8 rounded-md border border-border bg-background px-2"
                        >
                          <option value={25}>25</option>
                          <option value={50}>50</option>
                          <option value={100}>100</option>
                        </select>
                      </div>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />
                        Hide items already imported
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" checked={autoContinue} onChange={(e) => setAutoContinue(e.target.checked)} disabled={bulkImporting} />
                        Auto-continue every
                        <Input
                          type="number"
                          min={1}
                          max={60}
                          value={intervalMin}
                          onChange={(e) => setIntervalMin(Math.max(1, Math.min(60, Number(e.target.value) || 3)))}
                          disabled={bulkImporting}
                          className="h-8 w-14"
                        />
                        min
                      </label>
                    </div>
                    {bulkImporting ? (
                      <Button size="sm" variant="outline" onClick={() => (cancelRef.current = true)}>
                        Stop after this item
                      </Button>
                    ) : (
                      <Button
                        onClick={handleRunBulkImport}
                        disabled={pendingSelected === 0}
                        size="sm"
                        className="space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <DownloadCloud className="h-4 w-4" />
                        <span>Import next {Math.min(batchSize, pendingSelected)} as Draft ({pendingSelected} pending)</span>
                      </Button>
                    )}
                  </div>

                  {nextRunIn > 0 && (
                    <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">
                      Next batch starts in {Math.floor(nextRunIn / 60)}:{String(nextRunIn % 60).padStart(2, '0')}. Keep this tab open.
                      Press "Stop after this item" to cancel; the list stays saved.
                    </div>
                  )}

                  {/* Progress Bar */}
                  {bulkImporting && (
                    <div className="space-y-2 p-4 rounded-xl border bg-muted/40">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>Batch: item {bulkCurrentIndex} of {Math.min(batchSize, pendingSelected + bulkCurrentIndex)}</span>
                        <span>{bulkProgress}%</span>
                      </div>
                      <Progress value={bulkProgress} className="h-2" />
                    </div>
                  )}

                  {/* Live Log Console */}
                  {bulkLogs.length > 0 && (
                    <div className="rounded-xl border bg-slate-950 p-4 font-mono text-[11px] text-slate-200 max-h-48 overflow-y-auto space-y-1">
                      <div className="flex items-center text-xs text-slate-400 font-semibold mb-2 space-x-1.5">
                        <Terminal className="h-3.5 w-3.5 text-blue-400" />
                        <span>Bulk Import Live Execution Terminal</span>
                      </div>
                      {bulkLogs.map((log, idx) => (
                        <div
                          key={idx}
                          className={
                            log.startsWith('✓')
                              ? 'text-emerald-400'
                              : log.startsWith('✗')
                              ? 'text-rose-400'
                              : 'text-slate-300'
                          }
                        >
                          {log}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Type filter: import one device type at a time so categories are never mixed */}
                  {Object.keys(typeCounts).length > 1 && (
                    <div className="rounded-xl border bg-muted/30 p-3 space-y-2">
                      <div className="text-xs font-semibold">
                        Type: this catalog contains different kinds of products. Pick one type; only that type is
                        shown and selected for import, so nothing gets mixed.
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant={typeFilter === 'all' ? 'default' : 'outline'}
                          disabled={bulkImporting}
                          onClick={() => {
                            setTypeFilter('all')
                            setSelectedUrls(new Set(devices.slice(0, 15).map((d) => d.url)))
                          }}
                        >
                          All types ({devices.length})
                        </Button>
                        {Object.entries(typeCounts).map(([t, n]) => (
                          <Button
                            key={t}
                            size="sm"
                            variant={typeFilter === t ? 'default' : 'outline'}
                            disabled={bulkImporting}
                            onClick={() => {
                              setTypeFilter(t)
                              setSelectedUrls(new Set(devices.filter((d) => deviceType(d.name, bulkCategory) === t).map((d) => d.url)))
                            }}
                          >
                            {TYPE_LABELS[t] || t} ({n})
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Device List Table */}
                  <div className="rounded-xl border overflow-hidden max-h-96 overflow-y-auto">
                    <Table>
                      <TableHeader className="sticky top-0 bg-background z-10">
                        <TableRow>
                          <TableHead className="w-12 text-center">Select</TableHead>
                          <TableHead>Device Model</TableHead>
                          <TableHead className="hidden md:table-cell">Discovered URL</TableHead>
                          <TableHead className="text-right">Import Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pageDevices.map((d) => {
                          const isSelected = selectedUrls.has(d.url)
                          return (
                            <TableRow key={d.url} className={isSelected ? 'bg-muted/30' : ''}>
                              <TableCell className="text-center">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleSelectOne(d.url)}
                                  disabled={bulkImporting}
                                  className="rounded border-gray-300 text-primary cursor-pointer"
                                />
                              </TableCell>
                              <TableCell className="font-semibold text-xs flex items-center space-x-2">
                                {d.imageUrl && (
                                  <img
                                    src={d.imageUrl}
                                    alt={d.name}
                                    className="h-8 w-8 object-contain rounded border bg-white p-0.5"
                                  />
                                )}
                                <span>{d.name}</span>
                              </TableCell>
                              <TableCell className="hidden md:table-cell text-xs text-muted-foreground truncate max-w-xs font-mono">
                                <a
                                  href={d.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="hover:underline flex items-center space-x-1"
                                >
                                  <span className="truncate">{d.url}</span>
                                  <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                </a>
                              </TableCell>
                              <TableCell className="text-right">
                                {d.status === 'PROCESSING' && (
                                  <Badge variant="outline" className="text-blue-500 animate-pulse">
                                    Processing...
                                  </Badge>
                                )}
                                {d.status === 'SUCCESS' && (
                                  <Badge variant="outline" className="text-emerald-600 bg-emerald-500/10">
                                    ✓ Saved Draft
                                  </Badge>
                                )}
                                {d.status === 'DUPLICATE' && (
                                  <Badge variant="outline" className="text-amber-600 bg-amber-500/10 border-amber-500/30">
                                    ⚠️ Already Exists (Skipped)
                                  </Badge>
                                )}
                                {d.status === 'ERROR' && (
                                  <Badge variant="outline" className="text-rose-600 bg-rose-500/10">
                                    Failed
                                  </Badge>
                                )}
                                {d.status === 'IDLE' && (
                                  <Badge variant="secondary" className="text-[10px]">
                                    Ready
                                  </Badge>
                                )}
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Showing {visibleDevices.length === 0 ? 0 : (listPage - 1) * LIST_PAGE_SIZE + 1}-{Math.min(listPage * LIST_PAGE_SIZE, visibleDevices.length)} of {visibleDevices.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" disabled={listPage <= 1} onClick={() => setListPage(listPage - 1)}>Previous 50</Button>
                      <span>Page {listPage} of {pageCount}</span>
                      <Button size="sm" variant="outline" disabled={listPage >= pageCount} onClick={() => setListPage(listPage + 1)}>Next 50</Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ================= TAB 3: SAVED SOURCES ================= */}
        <TabsContent value="sources" className="space-y-6">
          <PriceSourcesCard existingHosts={sources.map(hostOfUrl).filter(Boolean)} targetLabel={categoryForSources.replace('-', ' ')} onAdd={addPriceSources} />
          <Card className="max-w-3xl">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="text-base font-semibold flex items-center space-x-2">
                  <Globe className="h-4 w-4 text-blue-500" />
                  <span>Category-Specific Top 10 Verified Source Websites</span>
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Label htmlFor="category-sources-select" className="text-xs font-semibold whitespace-nowrap">
                    Category:
                  </Label>
                  <select
                    id="category-sources-select"
                    value={categoryForSources}
                    onChange={(e) => setCategoryForSources(e.target.value)}
                    className="px-3 py-1.5 text-xs rounded-lg border border-border bg-background text-foreground font-semibold shadow-xs"
                  >
                    {renderCategoryOptions(categoryForSources)}
                  </select>
                </div>
              </div>
              <CardDescription className="text-xs mt-1">
                Configure unlimited domain sources for each category. You can add new websites manually to crawl from. Our universal research engine searches across all your saved sources plus top Google results.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-900 dark:text-blue-200 text-xs flex items-center justify-between">
                <span>
                  Active Sources for <strong className="uppercase font-bold">{categoryForSources.replace('-', ' ')}</strong> ({sources.filter((s) => s.trim().length > 0).length} Saved)
                </span>
                <Badge variant="outline" className="text-[10px] bg-background">
                  + Google Top 10/20 Live Sync
                </Badge>
              </div>

              <div className="space-y-3">
                {sources.map((src, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold">
                        Source Website #{index + 1}
                      </Label>
                      {sources.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setSources(sources.filter((_, i) => i !== index))}
                          className="text-[11px] text-destructive hover:underline font-medium"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="https://..."
                        value={src}
                        onChange={(e) => {
                          const next = [...sources]
                          next[index] = e.target.value
                          setSources(next)
                        }}
                        disabled={savingSources}
                      />
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSources([...sources, ''])}
                  className="w-full border-dashed"
                >
                  + Add Another Source Website (Unlimited)
                </Button>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4 flex justify-between items-center">
              <span className="text-xs text-muted-foreground">
                All sources strictly deduplicate content and strip repeated lines.
              </span>
              <Button
                onClick={handleSaveSources}
                disabled={savingSources}
                size="sm"
                className="space-x-1.5"
              >
                <Save className="h-4 w-4" />
                <span>{savingSources ? 'Saving...' : `Save ${sources.filter((s) => s.trim().length > 0).length} Sources for ${categoryForSources}`}</span>
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* ================= TAB 4: TEMPLATE & WORLDWIDE PRICES ================= */}
        <TabsContent value="template" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center space-x-2">
                <Sparkles className="h-4 w-4 text-blue-500" />
                <span>Standardized Mobile Specification Layout (22-Country Worldwide Matrix)</span>
              </CardTitle>
              <CardDescription className="text-xs">
                All single and bulk imported phones automatically use this exact standardized structure: prominent official price banner, 6 quick hardware highlight badges, verified 22-country international price table, complete categorized hardware specifications, PTA tax (DIRBS) registration card, and a single Important Price Notice at the bottom.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Architecture Blueprint List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-xl border bg-muted/30 space-y-1.5">
                  <span className="font-bold text-foreground block flex items-center gap-1.5">
                    <span>🏷️</span> 1. Hero Price Banner
                  </span>
                  <p className="text-muted-foreground text-[11px] leading-relaxed">
                    Prominent price display with local currency (e.g. <code>Price in Pakistan: Rs. 23,499</code>), USD rate, and PTA verification badge.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border bg-muted/30 space-y-1.5">
                  <span className="font-bold text-foreground block flex items-center gap-1.5">
                    <span>⚡</span> 2. 6 Quick Badges
                  </span>
                  <p className="text-muted-foreground text-[11px] leading-relaxed">
                    Circular icon badges: 📷 Camera (MP), ⚡ Processor (Chipset), 💾 Storage, 🔋 Battery (mAh), 🧠 RAM (GB), and 📱 Display.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border bg-muted/30 space-y-1.5">
                  <span className="font-bold text-foreground block flex items-center gap-1.5">
                    <span>🌐</span> 3. Worldwide Prices Table
                  </span>
                  <p className="text-muted-foreground text-[11px] leading-relaxed">
                    The verified 22-country matrix: Country flags, currency codes, verified local price, USD equivalent, availability status, and market notes.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border bg-muted/30 space-y-1.5">
                  <span className="font-bold text-foreground block flex items-center gap-1.5">
                    <span>📋</span> 4. PTA Tax &amp; Specs
                  </span>
                  <p className="text-muted-foreground text-[11px] leading-relaxed">
                    Categorized hardware tables (Network, Launch, Body, Display, Memory, etc.) plus automated Passport/CNIC PTA tax calculator.
                  </p>
                </div>
              </div>

              {/* Live Mock Preview of the Output Post */}
              <div className="rounded-2xl border border-primary/20 bg-background p-4 sm:p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 text-[10px]">
                      Live Template Structure
                    </Badge>
                    <span className="text-xs text-muted-foreground">Standardized Specification Layout &amp; Global Price Intelligence</span>
                  </div>
                  <Badge variant="outline" className="text-emerald-600 text-[10px]">
                    22 Countries Included
                  </Badge>
                </div>

                {/* 1. Hero Price Banner Mock */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-blue-600/10 via-primary/5 to-emerald-600/10 border border-primary/20 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Official Verified Rate</span>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-foreground">
                      Price in Pakistan: <span className="text-blue-600 dark:text-blue-400">Rs. 23,499</span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="px-2.5 py-1 rounded-lg bg-background border text-xs font-mono font-bold text-muted-foreground">
                      USD: $150
                    </div>
                    <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-600">
                      ✓ PTA Approved Stock
                    </div>
                  </div>
                </div>

                {/* 2. 6 Quick Feature Badges Mock */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  <div className="p-2.5 rounded-lg border bg-card text-center space-y-0.5">
                    <span className="text-base block">📷</span>
                    <span className="text-[9px] font-bold uppercase text-muted-foreground block">Camera</span>
                    <span className="text-xs font-bold text-foreground">50 MP Rear</span>
                  </div>
                  <div className="p-2.5 rounded-lg border bg-card text-center space-y-0.5">
                    <span className="text-base block">⚡</span>
                    <span className="text-[9px] font-bold uppercase text-muted-foreground block">Processor</span>
                    <span className="text-xs font-bold text-foreground">Octa-Core</span>
                  </div>
                  <div className="p-2.5 rounded-lg border bg-card text-center space-y-0.5">
                    <span className="text-base block">💾</span>
                    <span className="text-[9px] font-bold uppercase text-muted-foreground block">Storage</span>
                    <span className="text-xs font-bold text-foreground">128/256GB</span>
                  </div>
                  <div className="p-2.5 rounded-lg border bg-card text-center space-y-0.5">
                    <span className="text-base block">🔋</span>
                    <span className="text-[9px] font-bold uppercase text-muted-foreground block">Battery</span>
                    <span className="text-xs font-bold text-foreground">5000 mAh</span>
                  </div>
                  <div className="p-2.5 rounded-lg border bg-card text-center space-y-0.5">
                    <span className="text-base block">🧠</span>
                    <span className="text-[9px] font-bold uppercase text-muted-foreground block">RAM</span>
                    <span className="text-xs font-bold text-foreground">8GB RAM</span>
                  </div>
                  <div className="p-2.5 rounded-lg border bg-card text-center space-y-0.5">
                    <span className="text-base block">📱</span>
                    <span className="text-[9px] font-bold uppercase text-muted-foreground block">Display</span>
                    <span className="text-xs font-bold text-foreground">6.67 inches</span>
                  </div>
                </div>

                {/* 3. Restored Worldwide Price Table Mock */}
                <div className="rounded-xl border border-border/80 overflow-hidden bg-card">
                  <div className="bg-muted/80 px-4 py-3 border-b flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-base">🌐</span>
                      <span className="font-bold text-xs uppercase tracking-wide">International Prices Across Countries (22 Markets)</span>
                    </div>
                    <Badge variant="outline" className="text-emerald-600 bg-emerald-500/10 text-[10px]">
                      22 Countries Verified
                    </Badge>
                  </div>
                  <div className="p-3 text-xs text-muted-foreground">
                    <div className="grid grid-cols-4 font-bold pb-2 border-b text-[10px] uppercase text-muted-foreground">
                      <span>Country</span>
                      <span>Currency</span>
                      <span>Verified Local Price</span>
                      <span>USD Equivalent</span>
                    </div>
                    <div className="divide-y divide-border/30 text-xs py-1">
                      <div className="grid grid-cols-4 py-1.5 font-medium"><span>🇵🇰 Pakistan</span><span className="font-mono">PKR</span><span className="font-bold text-primary">PKR 23,499</span><span className="font-mono text-muted-foreground">$150</span></div>
                      <div className="grid grid-cols-4 py-1.5 font-medium"><span>🇮🇳 India</span><span className="font-mono">INR</span><span className="font-bold text-primary">₹12,499</span><span className="font-mono text-muted-foreground">$150</span></div>
                      <div className="grid grid-cols-4 py-1.5 font-medium"><span>🇦🇪 UAE</span><span className="font-mono">AED</span><span className="font-bold text-primary">AED 549</span><span className="font-mono text-muted-foreground">$150</span></div>
                      <div className="grid grid-cols-4 py-1.5 font-medium"><span>🇺🇸 USA</span><span className="font-mono">USD</span><span className="font-bold text-primary">$150</span><span className="font-mono text-muted-foreground">$150</span></div>
                      <div className="grid grid-cols-4 py-1.5 font-medium"><span>🇬🇧 UK</span><span className="font-mono">GBP</span><span className="font-bold text-primary">£129</span><span className="font-mono text-muted-foreground">$150</span></div>
                      <div className="grid grid-cols-4 py-1.5 font-medium"><span>🇩🇪 Germany</span><span className="font-mono">EUR</span><span className="font-bold text-primary">149 €</span><span className="font-mono text-muted-foreground">$150</span></div>
                      <div className="py-1 text-center text-muted-foreground text-[11px] italic">... plus 16 additional verified worldwide markets</div>
                    </div>
                  </div>
                </div>

                {/* 4. PTA Tax Card Mock */}
                <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-500/5 space-y-2">
                  <div className="flex items-center gap-2">
                    <span>📋</span>
                    <span className="font-bold text-xs">PTA Tax (DIRBS) in Pakistan</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-background border flex justify-between">
                      <span className="text-muted-foreground">On Passport:</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">Rs. 4,300</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-background border flex justify-between">
                      <span className="text-muted-foreground">On CNIC:</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">Rs. 5,900</span>
                    </div>
                  </div>
                </div>

                {/* 5. Single Important Notice Mock */}
                <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-950 dark:text-amber-200 text-xs">
                  <span className="font-bold block mb-1">Important Price Notice (Single Box):</span>
                  Prices are subject to market conditions, currency exchange fluctuations, tax policies, and retailer stock availability. We make every effort to verify current market rates, but prices may differ from store to store. For the most accurate up-to-the-minute quote, verify with authorized local dealers before purchasing.
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
