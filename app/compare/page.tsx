'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import {
  ArrowRightLeft,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Smartphone,
  Laptop,
  Battery,
  Car,
  Bike,
  Droplets,
  Sun,
  Layers,
  Search,
  ExternalLink,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

interface ProductOption {
  id: string
  title: string
  slug: string
  category: string
  imageUrl?: string | null
}

const POPULAR_COMPARISONS = [
  { name: 'iPhone 16 vs iPhone 15', p1: 'iPhone 16', p2: 'iPhone 15', category: 'Mobile' },
  { name: 'S24 Ultra vs iPhone 16 Pro Max', p1: 'Samsung Galaxy S24 Ultra', p2: 'iPhone 16 Pro Max', category: 'Mobile' },
  { name: 'MacBook Pro M3 vs Dell XPS 15', p1: 'MacBook Pro M3', p2: 'Dell XPS 15', category: 'Laptop' },
  { name: 'Phoenix TX 1800 vs Osaka 200Ah', p1: 'Phoenix TX 1800 Tubular', p2: 'Osaka Platinum 200Ah', category: 'Battery' },
  { name: 'Honda CG 125 vs Yamaha YBR 125G', p1: 'Honda CG 125', p2: 'Yamaha YBR 125G', category: 'Bike' },
  { name: 'Toyota Corolla vs Honda Civic', p1: 'Toyota Corolla Altis', p2: 'Honda Civic RS', category: 'Car' },
]

export default function ComparePage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const p1Param = searchParams.get('p1') || searchParams.get('item1') || 'iPhone 16'
  const p2Param = searchParams.get('p2') || searchParams.get('item2') || 'iPhone 15'

  const [inputP1, setInputP1] = React.useState(p1Param)
  const [inputP2, setInputP2] = React.useState(p2Param)

  const [availableProducts, setAvailableProducts] = React.useState<ProductOption[]>([])
  const [loading, setLoading] = React.useState(true)
  const [comparing, setComparing] = React.useState(false)
  const [compareData, setCompareData] = React.useState<any>(null)

  // Load available products for dropdown
  React.useEffect(() => {
    fetch('/api/compare')
      .then((res) => res.json())
      .then((data) => {
        if (data.products) setAvailableProducts(data.products)
      })
      .catch(() => {})
  }, [])

  // Execute comparison when parameters change
  const executeComparison = React.useCallback(async (item1: string, item2: string) => {
    if (!item1 || !item2) return
    setComparing(true)
    try {
      const res = await fetch(
        `/api/compare?p1=${encodeURIComponent(item1)}&p2=${encodeURIComponent(item2)}`
      )
      const data = await res.json()
      if (data.item1 && data.item2) {
        setCompareData(data)
      }
    } catch (err) {
      console.error('Failed to compare:', err)
    } finally {
      setComparing(false)
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    if (p1Param && p2Param) {
      setInputP1(p1Param)
      setInputP2(p2Param)
      executeComparison(p1Param, p2Param)
    }
  }, [p1Param, p2Param, executeComparison])

  const handleCompareSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputP1.trim() || !inputP2.trim()) return
    router.push(`/compare?p1=${encodeURIComponent(inputP1.trim())}&p2=${encodeURIComponent(inputP2.trim())}`)
  }

  const item1 = compareData?.item1
  const item2 = compareData?.item2
  const comparison = compareData?.comparison

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <FrontendHeader />

      <main className="flex-1 py-8 sm:py-12">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
          {/* Breadcrumbs */}
          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">Compare Products</span>
          </div>

          {/* Page Hero */}
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 font-bold">
              Side-by-Side Product Comparison
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
              Compare Any 2 Products Side-by-Side
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Compare specifications, verified prices in Pakistan and USD, hardware differences, and find out which one offers superior value for money.
            </p>
          </div>

          {/* Interactive Comparison Selector Form */}
          <form onSubmit={handleCompareSubmit} className="p-5 rounded-2xl border-2 border-primary/20 bg-card shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
              {/* Product 1 Input */}
              <div className="md:col-span-5 space-y-1.5">
                <label className="text-xs font-bold text-foreground flex items-center justify-between">
                  <span>Product 1 (First Device / Model)</span>
                  <span className="text-[10px] text-muted-foreground font-normal">Pick or Type</span>
                </label>
                <div className="relative">
                  <Input
                    value={inputP1}
                    onChange={(e) => setInputP1(e.target.value)}
                    placeholder="e.g. iPhone 16 or MacBook Pro M3"
                    className="pr-8 text-xs font-semibold"
                    list="products-list-1"
                    required
                  />
                  <datalist id="products-list-1">
                    {availableProducts.map((p) => (
                      <option key={p.id} value={p.title} />
                    ))}
                  </datalist>
                </div>
              </div>

              {/* VS Divider Icon */}
              <div className="md:col-span-1 flex items-center justify-center pt-3 md:pt-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 text-primary font-black text-xs flex items-center justify-center">
                  VS
                </div>
              </div>

              {/* Product 2 Input */}
              <div className="md:col-span-5 space-y-1.5">
                <label className="text-xs font-bold text-foreground flex items-center justify-between">
                  <span>Product 2 (Second Device / Model)</span>
                  <span className="text-[10px] text-muted-foreground font-normal">Pick or Type</span>
                </label>
                <div className="relative">
                  <Input
                    value={inputP2}
                    onChange={(e) => setInputP2(e.target.value)}
                    placeholder="e.g. iPhone 15 or Dell XPS 15"
                    className="pr-8 text-xs font-semibold"
                    list="products-list-2"
                    required
                  />
                  <datalist id="products-list-2">
                    {availableProducts.map((p) => (
                      <option key={p.id} value={p.title} />
                    ))}
                  </datalist>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {/* Category Pills */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[11px] font-bold text-muted-foreground mr-1">Popular Comparisons:</span>
                {POPULAR_COMPARISONS.map((pop) => (
                  <button
                    key={pop.name}
                    type="button"
                    onClick={() => {
                      setInputP1(pop.p1)
                      setInputP2(pop.p2)
                      router.push(`/compare?p1=${encodeURIComponent(pop.p1)}&p2=${encodeURIComponent(pop.p2)}`)
                    }}
                    className="px-2.5 py-1 text-[11px] rounded-lg border bg-muted/40 hover:bg-muted text-foreground transition font-medium"
                  >
                    {pop.name}
                  </button>
                ))}
              </div>

              <Button
                type="submit"
                disabled={comparing}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl px-6 shadow-xs flex items-center gap-1.5"
              >
                <ArrowRightLeft className="h-4 w-4" />
                <span>{comparing ? 'Comparing...' : 'Compare Now'}</span>
              </Button>
            </div>
          </form>

          {/* Comparison Output */}
          {comparing ? (
            <div className="py-16 text-center space-y-3">
              <div className="inline-block animate-spin text-2xl">⏳</div>
              <p className="text-sm font-bold text-foreground">
                Analyzing specifications and computing price differences...
              </p>
              <p className="text-xs text-muted-foreground">
                Retrieving verified hardware specs, battery ratings, and 22-country pricing.
              </p>
            </div>
          ) : item1 && item2 ? (
            <div className="space-y-6">
              {/* Product Header Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Product 1 Header */}
                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs flex items-center gap-4">
                  {item1.imageUrl ? (
                    <img
                      src={item1.imageUrl}
                      alt={item1.title}
                      className="w-20 h-20 object-contain rounded-xl bg-muted/30 p-1 shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold text-2xl shrink-0">
                      📱
                    </div>
                  )}
                  <div className="space-y-1 min-w-0">
                    <Badge variant="outline" className="text-[10px] font-bold">
                      {item1.category}
                    </Badge>
                    <h2 className="text-lg font-black text-foreground truncate">
                      {item1.title}
                    </h2>
                    <div className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                      {item1.specs.priceLocal || 'PKR Rate Available'}
                    </div>
                    {item1.specs.priceUsd && (
                      <span className="text-[11px] text-muted-foreground block">
                        USD: {item1.specs.priceUsd}
                      </span>
                    )}
                  </div>
                </div>

                {/* Product 2 Header */}
                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs flex items-center gap-4">
                  {item2.imageUrl ? (
                    <img
                      src={item2.imageUrl}
                      alt={item2.title}
                      className="w-20 h-20 object-contain rounded-xl bg-muted/30 p-1 shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold text-2xl shrink-0">
                      📱
                    </div>
                  )}
                  <div className="space-y-1 min-w-0">
                    <Badge variant="outline" className="text-[10px] font-bold">
                      {item2.category}
                    </Badge>
                    <h2 className="text-lg font-black text-foreground truncate">
                      {item2.title}
                    </h2>
                    <div className="text-sm font-extrabold text-purple-600 dark:text-purple-400">
                      {item2.specs.priceLocal || 'PKR Rate Available'}
                    </div>
                    {item2.specs.priceUsd && (
                      <span className="text-[11px] text-muted-foreground block">
                        USD: {item2.specs.priceUsd}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Price Difference Summary Box */}
              {comparison?.priceDiffPkr > 0 && (
                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div>
                      <span className="text-xs font-bold block">
                        Price Difference: <strong>Rs. {comparison.priceDiffPkr.toLocaleString('en-US')}</strong> ({comparison.priceDiffPercent}%)
                      </span>
                      <span className="text-[11px] opacity-90">
                        <strong>{comparison.cheaperProduct}</strong> is the more budget-friendly option in this comparison.
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Side-by-Side Detailed Specs Matrix */}
              <div className="rounded-2xl border border-border overflow-hidden bg-card shadow-xs">
                <div className="bg-muted/80 px-4 py-3 border-b flex items-center justify-between font-bold text-xs uppercase tracking-wider text-foreground">
                  <span className="w-1/3">Specification Feature</span>
                  <span className="w-1/3 text-blue-600 dark:text-blue-400 font-extrabold">{item1.title}</span>
                  <span className="w-1/3 text-purple-600 dark:text-purple-400 font-extrabold">{item2.title}</span>
                </div>

                <div className="divide-y divide-border/60 text-xs">
                  {/* Price */}
                  <div className="flex items-center p-3.5 bg-muted/10 font-bold">
                    <span className="w-1/3 text-muted-foreground">Price in Pakistan</span>
                    <span className="w-1/3 text-blue-600 dark:text-blue-400">{item1.specs.priceLocal || 'Check price'}</span>
                    <span className="w-1/3 text-purple-600 dark:text-purple-400">{item2.specs.priceLocal || 'Check price'}</span>
                  </div>

                  {/* USD Price */}
                  <div className="flex items-center p-3.5">
                    <span className="w-1/3 text-muted-foreground font-semibold">USD Price</span>
                    <span className="w-1/3 text-foreground">{item1.specs.priceUsd || '—'}</span>
                    <span className="w-1/3 text-foreground">{item2.specs.priceUsd || '—'}</span>
                  </div>

                  {/* Processor / CPU */}
                  <div className="flex items-center p-3.5">
                    <span className="w-1/3 text-muted-foreground font-semibold">Processor / Motor</span>
                    <span className="w-1/3 text-foreground">{item1.specs.processor || item1.specs.engineCapacity || item1.specs.powerHpWatts || '—'}</span>
                    <span className="w-1/3 text-foreground">{item2.specs.processor || item2.specs.engineCapacity || item2.specs.powerHpWatts || '—'}</span>
                  </div>

                  {/* RAM / Memory */}
                  <div className="flex items-center p-3.5">
                    <span className="w-1/3 text-muted-foreground font-semibold">RAM / Capacity</span>
                    <span className="w-1/3 text-foreground">{item1.specs.ram || item1.specs.batteryCapacityAh || '—'}</span>
                    <span className="w-1/3 text-foreground">{item2.specs.ram || item2.specs.batteryCapacityAh || '—'}</span>
                  </div>

                  {/* Storage */}
                  <div className="flex items-center p-3.5">
                    <span className="w-1/3 text-muted-foreground font-semibold">Internal Storage</span>
                    <span className="w-1/3 text-foreground">{item1.specs.storage || item1.specs.fuelTankCapacity || '—'}</span>
                    <span className="w-1/3 text-foreground">{item2.specs.storage || item2.specs.fuelTankCapacity || '—'}</span>
                  </div>

                  {/* Display / Specs */}
                  <div className="flex items-center p-3.5">
                    <span className="w-1/3 text-muted-foreground font-semibold">Display / Dimensions</span>
                    <span className="w-1/3 text-foreground">{item1.specs.display || item1.specs.dimensions || '—'}</span>
                    <span className="w-1/3 text-foreground">{item2.specs.display || item2.specs.dimensions || '—'}</span>
                  </div>

                  {/* Camera / Features */}
                  <div className="flex items-center p-3.5">
                    <span className="w-1/3 text-muted-foreground font-semibold">Camera / Transmission</span>
                    <span className="w-1/3 text-foreground">{item1.specs.cameraMain || item1.specs.transmissionType || '—'}</span>
                    <span className="w-1/3 text-foreground">{item2.specs.cameraMain || item2.specs.transmissionType || '—'}</span>
                  </div>

                  {/* Battery & Charging */}
                  <div className="flex items-center p-3.5">
                    <span className="w-1/3 text-muted-foreground font-semibold">Battery &amp; Backup</span>
                    <span className="w-1/3 text-foreground">{item1.specs.battery || item1.specs.backupHours || '—'}</span>
                    <span className="w-1/3 text-foreground">{item2.specs.battery || item2.specs.backupHours || '—'}</span>
                  </div>

                  {/* Warranty / Compliance */}
                  <div className="flex items-center p-3.5">
                    <span className="w-1/3 text-muted-foreground font-semibold">Warranty &amp; Support</span>
                    <span className="w-1/3 text-foreground">{item1.specs.warrantyPeriod || '1 Year Official Warranty'}</span>
                    <span className="w-1/3 text-foreground">{item2.specs.warrantyPeriod || '1 Year Official Warranty'}</span>
                  </div>
                </div>
              </div>

              {/* Buying Verdict Summary */}
              <div className="p-5 rounded-2xl border border-border bg-card space-y-3">
                <h3 className="text-base font-extrabold text-foreground flex items-center gap-2">
                  <span>💡</span>
                  <span>Buying Advice &amp; Verdict</span>
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  When choosing between <strong>{item1.title}</strong> and <strong>{item2.title}</strong>, consider your budget and everyday performance needs. {comparison?.cheaperProduct ? `If saving money is your top priority, ${comparison.cheaperProduct} provides superior cost efficiency.` : ''} Both models feature official warranty coverage and verified market availability across Pakistani authorized distributors.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </main>

      <FrontendFooter />
    </div>
  )
}
