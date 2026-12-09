'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Search,
  Sparkles,
  Smartphone,
  Laptop,
  Car,
  Bike,
  BatteryCharging,
  SunMedium,
  Droplets,
  UtensilsCrossed,
  Hotel,
  Bed,
  Users,
  Baby,
  Home,
  Gamepad2,
  Cpu,
  Layers,
  ChevronRight,
  ArrowRight,
  X,
  Grid3X3,
  ListTree,
  Filter,
  CheckCircle2,
  TrendingUp,
  SlidersHorizontal,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export interface SubCategoryItem {
  id: string
  name: string
  slug: string
  parentName?: string
  parentSlug?: string
  targetLink: string
  postCount: number
}

export interface RootCategoryItem {
  id: string
  name: string
  slug: string
  description?: string | null
  sector: 'tech' | 'vehicles' | 'power' | 'hospitality' | 'lifestyle' | 'appliances'
  targetLink: string
  postCount: number
  children: SubCategoryItem[]
}

interface CategoriesDirectoryViewProps {
  rootCategories: RootCategoryItem[]
  allSubCategories: SubCategoryItem[]
  totalRoots: number
  totalSubs: number
  initialSearchQuery?: string
}

const SECTORS = [
  { key: 'all', label: 'All Sectors', icon: '🌐' },
  { key: 'tech', label: 'Tech & Electronics', icon: '📱' },
  { key: 'power', label: 'Energy & Power', icon: '⚡' },
  { key: 'vehicles', label: 'Automotive & Bikes', icon: '🚗' },
  { key: 'hospitality', label: 'Dining & Hotels', icon: '🍽️' },
  { key: 'appliances', label: 'Home Appliances', icon: '🏠' },
  { key: 'lifestyle', label: 'Celebrities & Names', icon: '🌟' },
]

// Themed icon & gradient styles for each category
function getCategoryDesign(slug: string) {
  switch (slug) {
    case 'electronics':
      return {
        icon: <Smartphone className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
        bgGlow: 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400',
        topAccent: 'from-blue-500 via-indigo-500 to-sky-400',
        badgeColor: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200',
      }
    case 'computing':
      return {
        icon: <Laptop className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />,
        bgGlow: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-400',
        topAccent: 'from-indigo-500 via-purple-500 to-blue-500',
        badgeColor: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200',
      }
    case 'gaming':
      return {
        icon: <Gamepad2 className="h-6 w-6 text-violet-600 dark:text-violet-400" />,
        bgGlow: 'bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400',
        topAccent: 'from-violet-500 via-fuchsia-500 to-indigo-500',
        badgeColor: 'bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300 border-violet-200',
      }
    case 'automotive':
      return {
        icon: <Car className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
        bgGlow: 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400',
        topAccent: 'from-rose-500 via-orange-500 to-red-500',
        badgeColor: 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border-rose-200',
      }
    case 'power':
      return {
        icon: <SunMedium className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
        bgGlow: 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400',
        topAccent: 'from-amber-500 via-orange-400 to-yellow-500',
        badgeColor: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200',
      }
    case 'batteries':
      return {
        icon: <BatteryCharging className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
        bgGlow: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400',
        topAccent: 'from-emerald-500 via-teal-400 to-green-500',
        badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200',
      }
    case 'water-pumps':
      return {
        icon: <Droplets className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />,
        bgGlow: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-600 dark:text-cyan-400',
        topAccent: 'from-cyan-500 via-blue-400 to-teal-500',
        badgeColor: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300 border-cyan-200',
      }
    case 'appliances':
      return {
        icon: <Home className="h-6 w-6 text-sky-600 dark:text-sky-400" />,
        bgGlow: 'bg-sky-500/10 border-sky-500/20 text-sky-600 dark:text-sky-400',
        topAccent: 'from-sky-500 via-teal-400 to-blue-500',
        badgeColor: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300 border-sky-200',
      }
    case 'restaurants':
      return {
        icon: <UtensilsCrossed className="h-6 w-6 text-orange-600 dark:text-orange-400" />,
        bgGlow: 'bg-orange-500/10 border-orange-500/20 text-orange-600 dark:text-orange-400',
        topAccent: 'from-orange-500 via-amber-500 to-red-400',
        badgeColor: 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300 border-orange-200',
      }
    case 'hotels':
      return {
        icon: <Hotel className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
        bgGlow: 'bg-purple-500/10 border-purple-500/20 text-purple-600 dark:text-purple-400',
        topAccent: 'from-purple-500 via-violet-500 to-indigo-400',
        badgeColor: 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border-purple-200',
      }
    case 'hostels':
      return {
        icon: <Bed className="h-6 w-6 text-teal-600 dark:text-teal-400" />,
        bgGlow: 'bg-teal-500/10 border-teal-500/20 text-teal-600 dark:text-teal-400',
        topAccent: 'from-teal-500 via-emerald-500 to-cyan-400',
        badgeColor: 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300 border-teal-200',
      }
    case 'celebrities':
      return {
        icon: <Users className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />,
        bgGlow: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600 dark:text-yellow-400',
        topAccent: 'from-yellow-500 via-amber-400 to-orange-400',
        badgeColor: 'bg-yellow-50 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200 border-yellow-200',
      }
    case 'names':
      return {
        icon: <Baby className="h-6 w-6 text-pink-600 dark:text-pink-400" />,
        bgGlow: 'bg-pink-500/10 border-pink-500/20 text-pink-600 dark:text-pink-400',
        topAccent: 'from-pink-500 via-rose-400 to-purple-400',
        badgeColor: 'bg-pink-50 text-pink-700 dark:bg-pink-950 dark:text-pink-300 border-pink-200',
      }
    default:
      return {
        icon: <Layers className="h-6 w-6 text-primary" />,
        bgGlow: 'bg-primary/10 border-primary/20 text-primary',
        topAccent: 'from-primary via-indigo-500 to-sky-400',
        badgeColor: 'bg-muted text-foreground border-border',
      }
  }
}

export function CategoriesDirectoryView({
  rootCategories,
  allSubCategories,
  totalRoots,
  totalSubs,
  initialSearchQuery = '',
}: CategoriesDirectoryViewProps) {
  const [search, setSearch] = React.useState(initialSearchQuery)
  const [selectedSector, setSelectedSector] = React.useState<string>('all')
  const [activeView, setActiveView] = React.useState<'cards' | 'az'>('cards')

  const query = search.trim().toLowerCase()

  // Filter root categories
  const filteredRootCategories = React.useMemo(() => {
    return rootCategories.filter((cat) => {
      // Sector filter
      if (selectedSector !== 'all' && cat.sector !== selectedSector) {
        return false
      }

      // Search filter
      if (!query) return true

      const inName = cat.name.toLowerCase().includes(query)
      const inSlug = cat.slug.toLowerCase().includes(query)
      const inDesc = cat.description?.toLowerCase().includes(query)
      const inChildren = cat.children.some(
        (c) => c.name.toLowerCase().includes(query) || c.slug.toLowerCase().includes(query)
      )

      return inName || inSlug || inDesc || inChildren
    })
  }, [rootCategories, selectedSector, query])

  // Filter all sub-categories for A-Z index
  const filteredSubCategories = React.useMemo(() => {
    return allSubCategories.filter((sub) => {
      if (!query) return true
      const inName = sub.name.toLowerCase().includes(query)
      const inSlug = sub.slug.toLowerCase().includes(query)
      const inParent = sub.parentName?.toLowerCase().includes(query)
      return inName || inSlug || inParent
    })
  }, [allSubCategories, query])

  // Group sub-categories by first letter for A-Z directory
  const groupedAlphabetical = React.useMemo(() => {
    const map = new Map<string, SubCategoryItem[]>()
    for (const sub of filteredSubCategories) {
      const firstChar = sub.name.charAt(0).toUpperCase()
      const letter = /[A-Z]/.test(firstChar) ? firstChar : '#'
      if (!map.has(letter)) {
        map.set(letter, [])
      }
      map.get(letter)!.push(sub)
    }

    // Sort letters alphabetically, '#' at the end
    return Array.from(map.entries()).sort(([a], [b]) => {
      if (a === '#') return 1
      if (b === '#') return -1
      return a.localeCompare(b)
    })
  }, [filteredSubCategories])

  return (
    <div className="space-y-10">
      {/* ========================================================================= */}
      {/* 1. HERO BANNER WITH PROFESSIONAL SEARCH & STATS */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-b from-card via-card to-muted/20 p-6 sm:p-10 shadow-sm">
        {/* Soft Background Accents */}
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-80 h-80 rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />

        <div className="relative space-y-6 max-w-4xl mx-auto text-center">
          {/* Subtle Tag */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold tracking-wide">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Official Price Intelligence Directory</span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-foreground">
            Explore All Categories &amp; Specs Guides
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Browse verified market rates, official PTA tax tables, live benchmark specifications, calculators, and retail comparisons across <strong>{totalRoots} Core Sectors</strong> and <strong>{totalSubs} Sub-Categories</strong>.
          </p>

          {/* Modern Search Bar */}
          <div className="relative max-w-2xl mx-auto pt-2">
            <div className="relative flex items-center">
              <Search className="absolute left-4 h-5 w-5 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search smartphone, laptop, solar kWp, car model, city, restaurant..."
                className="w-full pl-12 pr-12 py-3.5 rounded-2xl border-2 border-border bg-background text-sm font-medium placeholder:text-muted-foreground shadow-sm focus:outline-hidden focus:border-primary focus:ring-4 focus:ring-primary/15 transition-all"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {search && (
              <div className="mt-2 text-xs text-muted-foreground flex items-center justify-between px-1">
                <span>
                  Found <strong>{filteredRootCategories.length}</strong> categories and <strong>{filteredSubCategories.length}</strong> sub-categories matching &quot;{search}&quot;
                </span>
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-primary font-semibold hover:underline"
                >
                  Clear Search
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. STATS & QUICK HIGHLIGHTS RIBBON */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-border/80 bg-card/60 flex items-center gap-3.5 shadow-2xs">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-black text-foreground">{totalRoots} Core Sectors</div>
            <div className="text-xs text-muted-foreground">Tech, Power, Cars, Travel</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-border/80 bg-card/60 flex items-center gap-3.5 shadow-2xs">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <ListTree className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-black text-foreground">{totalSubs}+ Sub-Categories</div>
            <div className="text-xs text-muted-foreground">Models, Brands &amp; Cities</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-border/80 bg-card/60 flex items-center gap-3.5 shadow-2xs">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-black text-foreground">Verified Specs</div>
            <div className="text-xs text-muted-foreground">22-Country Matrix Rates</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-border/80 bg-card/60 flex items-center gap-3.5 shadow-2xs">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-black text-foreground">Live Rates</div>
            <div className="text-xs text-muted-foreground">Updated Retail Pricing</div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. SECTOR FILTERS & VIEW MODE SWITCHER */}
      {/* ========================================================================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4">
        {/* Sector Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {SECTORS.map((s) => {
            const isSelected = selectedSector === s.key
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setSelectedSector(s.key)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border'
                }`}
              >
                <span>{s.icon}</span>
                <span>{s.label}</span>
              </button>
            )
          })}
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <div className="flex items-center p-1 rounded-xl bg-muted/60 border border-border">
            <button
              type="button"
              onClick={() => setActiveView('cards')}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeView === 'cards'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              <span>Category Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('az')}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeView === 'az'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <ListTree className="h-3.5 w-3.5" />
              <span>A-Z Complete Index</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. VIEW A: PROFESSIONAL CATEGORY CARDS */}
      {/* ========================================================================= */}
      {activeView === 'cards' && (
        <>
          {filteredRootCategories.length === 0 ? (
            <div className="text-center py-20 rounded-3xl border bg-card/60 space-y-4">
              <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground">No Categories Found</h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                No categories match &quot;{search}&quot; in the selected sector. Try clearing the search or switching sectors.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch('')
                  setSelectedSector('all')
                }}
                className="text-xs font-semibold"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRootCategories.map((cat) => {
                const design = getCategoryDesign(cat.slug)
                const children = cat.children || []
                const previewSubCount = 6
                const previewSubs = children.slice(0, previewSubCount)
                const remainingCount = children.length - previewSubCount

                return (
                  <div
                    key={cat.id}
                    className="relative rounded-2xl border border-border/80 bg-card hover:border-primary/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group"
                  >
                    {/* Top Subtle Gradient Accent Line */}
                    <div className={`h-1.5 w-full bg-gradient-to-r ${design.topAccent}`} />

                    <div className="p-6 space-y-4">
                      {/* Icon & Count Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className={`p-3 rounded-2xl border ${design.bgGlow} transition-transform group-hover:scale-105 duration-200`}>
                          {design.icon}
                        </div>

                        <Badge variant="outline" className={`text-xs font-bold ${design.badgeColor}`}>
                          {children.length} Sub-Categories
                        </Badge>
                      </div>

                      {/* Title & Description */}
                      <div className="space-y-1.5">
                        <h2 className="text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors flex items-center justify-between">
                          <Link href={cat.targetLink} className="hover:underline flex items-center gap-1.5">
                            <span>{cat.name}</span>
                          </Link>
                          <ChevronRight className="h-4 w-4 text-muted-foreground/60 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </h2>
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                          {cat.description ||
                            `Official specifications, retail prices, benchmark reviews, and verified details for ${cat.name}.`}
                        </p>
                      </div>

                      {/* Curated Sub-Categories Chips (Clean, no inner scrollbars) */}
                      {children.length > 0 && (
                        <div className="pt-3 border-t border-border/60 space-y-2">
                          <div className="text-[11px] font-bold text-muted-foreground tracking-wider uppercase">
                            Featured Sub-Categories:
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {previewSubs.map((sub) => (
                              <Link
                                key={sub.id}
                                href={sub.targetLink}
                                className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-muted/70 hover:bg-primary hover:text-primary-foreground border border-border/60 hover:border-primary transition-all duration-150 inline-flex items-center gap-1"
                              >
                                <span>{sub.name}</span>
                              </Link>
                            ))}

                            {remainingCount > 0 && (
                              <Link
                                href={cat.targetLink}
                                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/20 transition-all inline-flex items-center gap-1"
                              >
                                <span>+{remainingCount} more</span>
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Card Footer Button */}
                    <div className="p-6 pt-0 border-t border-border/40 mt-auto">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="w-full text-xs font-bold group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all justify-between"
                      >
                        <Link href={cat.targetLink}>
                          <span>Explore {cat.name} Directory</span>
                          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* ========================================================================= */}
      {/* 5. VIEW B: A-Z ALPHABETICAL COMPLETE DIRECTORY */}
      {/* ========================================================================= */}
      {activeView === 'az' && (
        <div className="space-y-8">
          {/* Alphabetical Quick Jump Navigation */}
          <div className="sticky top-16 z-10 p-3 rounded-2xl border border-border/80 bg-background/90 backdrop-blur-md shadow-xs flex flex-wrap items-center justify-center gap-1">
            {groupedAlphabetical.map(([letter]) => (
              <a
                key={letter}
                href={`#letter-${letter}`}
                className="w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center bg-muted/60 hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {letter}
              </a>
            ))}
          </div>

          {/* Letter Sections */}
          <div className="space-y-6">
            {groupedAlphabetical.map(([letter, items]) => (
              <div
                key={letter}
                id={`letter-${letter}`}
                className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-2xs scroll-mt-28"
              >
                {/* Letter Header */}
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-primary text-primary-foreground font-black text-sm flex items-center justify-center">
                      {letter}
                    </span>
                    <span className="text-sm font-bold text-muted-foreground">
                      {items.length} {items.length === 1 ? 'Sub-Category' : 'Sub-Categories'}
                    </span>
                  </div>
                  <a href="#" className="text-xs text-primary hover:underline font-semibold">
                    Back to Top ↑
                  </a>
                </div>

                {/* Sub-Category Links Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {items.map((sub) => (
                    <Link
                      key={sub.id}
                      href={sub.targetLink}
                      className="p-3 rounded-xl border border-border/60 bg-muted/30 hover:bg-card hover:border-primary/50 hover:shadow-xs transition-all group flex flex-col justify-between space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                          {sub.name}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all shrink-0" />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <span className="font-semibold text-primary">{sub.parentName}</span>
                        <span className="font-mono">/categories/{sub.slug}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
