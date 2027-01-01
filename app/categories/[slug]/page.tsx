import { notFound } from 'next/navigation'
import Link from 'next/link'
import { BrandGrid } from '@/components/frontend/brand-grid'
import { iconFor } from '@/components/frontend/category-icons'
import Image from 'next/image'
import type { Metadata } from 'next'
import { cookies, headers } from 'next/headers'
import prisma from '@/lib/db'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { AdBanner } from '@/components/frontend/ad-banner'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Folder,
  FolderTree,
  ChevronRight,
  Filter,
  DollarSign,
  Cpu,
  Zap,
  Flame,
  Globe2,
  X,
  Search,
  Tag,
} from 'lucide-react'
import { getMarketConfig, COUNTRIES_LIST } from '@/lib/localization/country-context'
import { findCountryBySlug, hreflangFor } from '@/lib/localization/country-seo'
import { GlobalCountrySwitcher } from '@/components/frontend/global-country-switcher'

interface CategoryPageProps {
  params: { slug: string }
  searchParams?: {
    brand?: string
    price?: string
    ram?: string
    capacity?: string
    fuel?: string
    country?: string
  }
}

/**
 * The country in the address wins (a visitor from Google sees the country that was searched, wherever they are);
 * without one the visitor's own country is used.
 */
function countryOf(searchParams?: { country?: string }) {
  const asked = typeof searchParams?.country === 'string' ? findCountryBySlug(searchParams.country)?.code : undefined
  return { asked, code: (asked || cookies().get('user_country')?.value || headers().get('x-user-country') || 'PK').toUpperCase() }
}

const MOBILE_BRANDS = [
  { name: 'Samsung', slug: 'samsung' },
  { name: 'Apple', slug: 'apple' },
  { name: 'Xiaomi', slug: 'xiaomi' },
  { name: 'Vivo', slug: 'vivo' },
  { name: 'Oppo', slug: 'oppo' },
  { name: 'Realme', slug: 'realme' },
  { name: 'Infinix', slug: 'infinix' },
  { name: 'Tecno', slug: 'tecno' },
  { name: 'OnePlus', slug: 'oneplus' },
  { name: 'Google Pixel', slug: 'pixel' },
  { name: 'Motorola', slug: 'motorola' },
  { name: 'Honor', slug: 'honor' },
  { name: 'Huawei', slug: 'huawei' },
  { name: 'ZTE', slug: 'zte' },
]

const MOBILE_RAM_OPTIONS = ['4GB', '6GB', '8GB', '12GB', '16GB']

const GENERATOR_CAPACITIES = [
  { label: '1 kVA - 3 kVA (Home Small & Inverter)', slug: '1-3kva' },
  { label: '5 kVA - 8 kVA (Full Home & Heavy Load)', slug: '5-8kva' },
  { label: '10 kVA - 20 kVA (Offices & Commercial)', slug: '10-20kva' },
  { label: '25+ kVA (Industrial Heavy Duty)', slug: '25kva-plus' },
]

const GENERATOR_FUELS = [
  { label: 'Gas (Sui Gas / LPG)', slug: 'gas' },
  { label: 'Petrol (Gasoline)', slug: 'petrol' },
  { label: 'Diesel (Heavy Commercial)', slug: 'diesel' },
  { label: 'Dual Fuel / Hybrid', slug: 'dual-fuel' },
]

const SOLAR_PANEL_WATTS = [
  { label: '150W - 300W (Small Backup)', slug: '150-300w' },
  { label: '540W - 550W (Standard Mono PERC)', slug: '540-550w' },
  { label: '580W - 600W+ (Bifacial N-Type)', slug: '580-600w' },
]

const SOLAR_INVERTERS = [
  { label: '3 kW / 3.2 kW (Single Phase)', slug: '3kw' },
  { label: '5 kW / 6 kW (Hybrid On/Off-Grid)', slug: '5-6kw' },
  { label: '10 kW / 12 kW (Three Phase Net Metering)', slug: '10-12kw' },
]

export async function generateMetadata({ params, searchParams }: CategoryPageProps): Promise<Metadata> {
  const { code } = countryOf(searchParams)
  const market = getMarketConfig(code)
  // one address per country, each naming the others
  const alternates = {
    canonical: `/categories/${params.slug}?country=${code.toLowerCase()}`,
    languages: Object.fromEntries(COUNTRIES_LIST.map((c) => [hreflangFor(c.code), `/categories/${params.slug}?country=${c.code.toLowerCase()}`])),
  }

  const isMobile = ['mobile-phones', 'mobiles', 'smartphones'].includes(params.slug)
  if (isMobile) {
    return {
      title: `${market.labels.mobileTitle} - ${market.name} Price Index | Pricesupdates`,
      description: `Explore verified mobile phone prices in ${market.name} across Samsung, Apple, Xiaomi, Vivo, Oppo. Local ${market.currency} rates and 22-country global price benchmarks.`,
      robots: { index: true, follow: true },
      alternates,
    }
  }

  const category = await prisma.category.findUnique({ where: { slug: params.slug } })
  const name = category?.name || params.slug.replace(/-/g, ' ')
  return {
    title: `${name} Prices & Rates in ${market.name} | Pricesupdates`,
    description: `Verified market rates, technical specifications, and buyer guides for ${name} in ${market.name}.`,
    robots: { index: true, follow: true },
    alternates,
  }
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const slug = params.slug
  const isMobile = ['mobile-phones', 'mobiles', 'smartphones'].includes(slug)
  const isGenerator = ['generators', 'generators-ups', 'power'].includes(slug)
  const isSolar = ['solar-power', 'solar', 'solar-panels'].includes(slug)

  // 1. Country: from the address, otherwise the visitor's own
  const { asked, code: countryCode } = countryOf(searchParams)
  const market = getMarketConfig(countryCode)
  // someone looking at a chosen country stays in it when they open a phone, a brand or a filter
  const keep = (url: string) => (asked ? `${url}${url.includes('?') ? '&' : '?'}country=${asked.toLowerCase()}` : url)

  // 2. Fetch category record with parent and children
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      parent: {
        include: {
          children: {
            where: { isActive: true },
            orderBy: { name: 'asc' },
          },
        },
      },
      children: {
        where: { isActive: true },
        orderBy: { name: 'asc' },
        include: {
          children: {
            where: { isActive: true },
          },
          _count: { select: { posts: true } },
        },
      },
    },
  })

  // 3. Collect all category IDs (current category + all sub-categories) so parent categories show all descendant posts
  const allCategoryIds = category
    ? [
        category.id,
        ...category.children.map((c) => c.id),
        ...category.children.flatMap((c) => c.children.map((sub) => sub.id)),
      ]
    : []

  let posts: any[] = []
  if (allCategoryIds.length > 0) {
    posts = await prisma.post.findMany({
      where: {
        status: 'PUBLISHED',
        categories: {
          some: {
            categoryId: { in: allCategoryIds },
          },
        },
      },
      include: {
        featuredImage: true,
        categories: { include: { category: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 60,
    })
  }

  if (posts.length === 0) {
    const allMatching = await prisma.post.findMany({
      where: {
        status: 'PUBLISHED',
        ...(isMobile
          ? {
              OR: [
                { categories: { some: { category: { slug: { in: ['mobile-phones', 'mobiles', 'smartphones'] } } } } },
                { title: { contains: 'Samsung' } },
                { title: { contains: 'Xiaomi' } },
                { title: { contains: 'Galaxy' } },
                { title: { contains: 'iPhone' } },
              ],
            }
          : isGenerator
          ? {
              OR: [
                { title: { contains: 'Generator' } },
                { content: { contains: 'kVA' } },
              ],
            }
          : isSolar
          ? {
              OR: [
                { title: { contains: 'Solar' } },
                { title: { contains: 'Inverter' } },
              ],
            }
          : {}),
      },
      include: {
        featuredImage: true,
        categories: { include: { category: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 60,
    })
    posts = allMatching
  }

  // 4. Filter posts based on active searchParams
  const activeBrand = searchParams?.brand?.toLowerCase()
  const activePriceSlug = searchParams?.price?.toLowerCase()
  const activeRam = searchParams?.ram?.toUpperCase()
  const activeCapacity = searchParams?.capacity?.toLowerCase()
  const activeFuel = searchParams?.fuel?.toLowerCase()

  let filteredPosts = posts.filter((p) => {
    const text = (p.title + ' ' + (p.excerpt || '') + ' ' + p.content).toLowerCase()

    if (activeBrand && !text.includes(activeBrand)) {
      return false
    }

    if (activeRam) {
      const ramPattern = new RegExp(`\\b${activeRam.toLowerCase()}\\b`, 'i')
      if (!ramPattern.test(text)) return false
    }

    if (activeCapacity) {
      if (activeCapacity === '1-3kva' && !/(1\s*kva|2\s*kva|3\s*kva)/i.test(text)) return false
      if (activeCapacity === '5-8kva' && !/(5\s*kva|6\s*kva|7\s*kva|8\s*kva)/i.test(text)) return false
      if (activeCapacity === '10-20kva' && !/(10\s*kva|12\s*kva|15\s*kva|20\s*kva)/i.test(text)) return false
    }

    if (activeFuel) {
      if (activeFuel === 'gas' && !text.includes('gas') && !text.includes('lpg')) return false
      if (activeFuel === 'petrol' && !text.includes('petrol') && !text.includes('gasoline')) return false
      if (activeFuel === 'diesel' && !text.includes('diesel')) return false
    }

    return true
  })

  const categoryName = category?.name || (isMobile ? 'Mobile Phones' : slug.replace(/-/g, ' '))

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <FrontendHeader />

      <main className="flex-1 py-8 sm:py-12">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center text-xs text-muted-foreground space-x-1.5 flex-wrap">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/categories" className="hover:text-foreground">Categories</Link>
            {category?.parent && (
              <>
                <ChevronRight className="h-3 w-3" />
                <Link href={keep(`/categories/${category.parent.slug}`)} className="hover:text-foreground">
                  {category.parent.name}
                </Link>
              </>
            )}
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-semibold">{categoryName}</span>
          </nav>

          <GlobalCountrySwitcher
            currentCountryCode={countryCode}
            currentCountryName={market.name}
            currentFlag={market.flag}
            currentCurrency={market.currency}
            currentSymbol={market.currencySymbol}
          />

          {/* ================= HERO SECTION (DYNAMICALLY ADAPTED BY COUNTRY) ================= */}
          {isMobile ? (
            <div className="rounded-2xl border border-border/80 bg-gradient-to-br from-card via-card to-muted/30 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold">
                  <Tag className="h-3.5 w-3.5" />
                  <span>{market.labels.mobileSubtitle}</span>
                </div>

                {/* DYNAMIC H1 TITLE BY COUNTRY */}
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                  {market.labels.mobileTitle}
                </h1>

                {/* DYNAMIC EDITORIAL DESCRIPTION BY COUNTRY & LANGUAGE */}
                <div className="text-sm leading-relaxed text-muted-foreground space-y-3 max-w-4xl pt-1">
                  <p>{market.labels.editorialPara1}</p>
                  <p>{market.labels.editorialPara2}</p>
                </div>

                {/* WORLDWIDE BENCHMARK CARD */}
                <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-foreground mt-4">
                  <div className="flex items-center space-x-2 font-medium text-foreground">
                    <Globe2 className="h-4 w-4 text-blue-500 shrink-0" />
                    <span>{market.labels.worldwideBenchmark}</span>
                  </div>
                  <Badge variant="outline" className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 border-blue-500/30 whitespace-nowrap shrink-0">
                    22 Countries Tracked
                  </Badge>
                </div>
              </div>

              {/* POPULAR BRANDS: tile grid (filters the devices below) */}
              <div className="border-t pt-5 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                  {market.labels.browseBrands}
                </span>
                <BrandGrid
                  tiles={[
                    { name: market.labels.allBrands, href: keep(`/categories/${slug}`), active: !activeBrand },
                    ...MOBILE_BRANDS.map((b) => ({ name: b.name, href: keep(`/categories/${slug}?brand=${b.slug}`), active: activeBrand === b.slug })),
                  ]}
                />
              </div>
            </div>
          ) : isGenerator ? (
            <div className="rounded-2xl border border-border/80 bg-gradient-to-br from-card to-muted/30 p-6 sm:p-8 space-y-4">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Generator Prices in {market.name} &amp; Power Solutions
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-4xl">
                Compare verified prices of gas, petrol, and diesel generators in {market.name}. From small 1 kVA home inverters to 25+ kVA heavy commercial diesel generators, find fuel-efficient models with authorized warranty and local parts support.
              </p>
            </div>
          ) : isSolar ? (
            <div className="rounded-2xl border border-border/80 bg-gradient-to-br from-card to-muted/30 p-6 sm:p-8 space-y-4">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Solar Panel &amp; Inverter Prices in {market.name}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-4xl">
                Daily per-watt solar panel rates and net-metering inverter prices in {market.currency}. Compare Tier-1 Bifacial N-Type solar panels (Longi, Jinko, Canadian) and hybrid inverters with real market quotes.
              </p>
            </div>
          ) : (
            (() => {
              const HeroIcon = iconFor(`/categories/${slug}`)
              const subs = category?.children?.length || 0
              return (
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 p-6 sm:p-9 text-white shadow-lg">
                  <div className="pointer-events-none absolute -right-10 -top-12 h-52 w-52 rounded-full bg-white/10" />
                  <div className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/5" />
                  <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
                      <HeroIcon className="h-8 w-8" />
                    </span>
                    <div className="space-y-2">
                      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                        {categoryName} Prices in {market.name}
                      </h1>
                      <p className="max-w-3xl text-sm leading-relaxed text-blue-100">
                        {category?.description || `Browse verified market rates, specs, and price comparison guides for ${categoryName} in ${market.name}.`}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
                        {subs > 0 && <span className="rounded-full bg-white/15 px-3 py-1">{subs} categories</span>}
                        <span className="rounded-full bg-white/15 px-3 py-1">Updated daily</span>
                        <span className="rounded-full bg-white/15 px-3 py-1">Prices in {market.currency}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })()
          )}

          {/* ================= SUB-CATEGORIES SECTION (FOR PARENT CATEGORIES) ================= */}
          {isMobile && category?.children && category.children.length > 0 && (() => {
            const popular = new Set([...MOBILE_BRANDS.map((b) => b.slug), 'google'])
            const more = category.children
              .filter((c) => !popular.has(c.slug.replace(/^mobile-phones-/, '')))
              .sort((x, y) => x.name.localeCompare(y.name))
            if (!more.length) return null
            return (
              <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-border/60 pb-3">
                  <FolderTree className="h-4 w-4 text-primary" />
                  <h2 className="text-sm sm:text-base font-bold text-foreground">More Phone Brands (A-Z)</h2>
                </div>
                <BrandGrid size="sm" tiles={more.map((c) => ({ name: c.name, href: keep(`/categories/${c.slug}`) }))} />
              </div>
            )
          })()}

          {!isMobile && category?.children && category.children.length > 0 && (
            <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <FolderTree className="h-4 w-4 text-primary" />
                  <h2 className="text-sm sm:text-base font-bold text-foreground">
                    Sub-Categories &amp; Types in {categoryName} ({category.children.length})
                  </h2>
                </div>
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  Select a specific sub-category to view tailored prices
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-3 lg:grid-cols-4">
                {category.children.map((sub) => {
                  const subUrl =
                    category.slug === 'restaurants' && sub.slug.startsWith('restaurants-')
                      ? `/restaurants?country=${encodeURIComponent(sub.name)}`
                      : category.slug === 'hotels' && sub.slug.startsWith('hotels-')
                      ? `/hotels?country=${encodeURIComponent(sub.name)}`
                      : category.slug === 'hostels' && sub.slug.startsWith('hostels-')
                      ? `/hostels?country=${encodeURIComponent(sub.name)}`
                      : keep(`/categories/${sub.slug}`)

                  const SubIcon = iconFor(subUrl)

                  return (
                    <Link
                      key={sub.id}
                      href={subUrl}
                      className="group flex items-center gap-3 rounded-xl border border-border bg-background p-3 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-950/50 dark:text-blue-300">
                        <SubIcon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-foreground">{sub.name}</span>
                        <span className="block text-[11px] text-muted-foreground">
                          {sub._count?.posts > 0 ? `${sub._count.posts} models` : 'Coming soon'}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 opacity-30 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {/* ================= SIBLING SUB-CATEGORIES (FOR CHILD CATEGORIES) ================= */}
          {category?.parent?.children && category.parent.children.length > 1 && (
            <div className="rounded-2xl border border-border/60 bg-muted/20 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                  Other in {category.parent.name}:
                </span>
                <Link
                  href={keep(`/categories/${category.parent.slug}`)}
                  className="text-xs text-primary hover:underline font-semibold"
                >
                  View All {category.parent.name} →
                </Link>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {category.parent.children.map((sibling) => {
                  const isCurrent = sibling.id === category.id
                  return (
                    <Link
                      key={sibling.id}
                      href={keep(`/categories/${sibling.slug}`)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        isCurrent
                          ? 'bg-primary text-primary-foreground border-primary font-bold shadow-sm'
                          : 'bg-background hover:bg-muted text-foreground border-border hover:border-primary/40'
                      }`}
                    >
                      {sibling.name}
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {/* Category Top Ad */}
          <AdBanner placement="category-page-ad" />

          {/* ================= MAIN CONTENT + DYNAMIC SIDEBAR ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: POSTS GRID (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Active Filter Pills Bar */}
              {(activeBrand || activePriceSlug || activeRam || activeCapacity || activeFuel) && (
                <div className="flex items-center justify-between p-3 rounded-xl border bg-muted/30 text-xs">
                  <div className="flex items-center space-x-2 flex-wrap gap-1.5">
                    <span className="font-semibold text-muted-foreground flex items-center gap-1">
                      <Filter className="h-3.5 w-3.5" />
                      <span>Active Filters:</span>
                    </span>
                    {activeBrand && (
                      <Badge variant="secondary" className="capitalize text-xs">
                        Brand: {activeBrand}
                      </Badge>
                    )}
                    {activeRam && (
                      <Badge variant="secondary" className="text-xs">
                        RAM: {activeRam}
                      </Badge>
                    )}
                    {activePriceSlug && (
                      <Badge variant="secondary" className="text-xs">
                        Price: {activePriceSlug}
                      </Badge>
                    )}
                    {activeCapacity && (
                      <Badge variant="secondary" className="text-xs">
                        Capacity: {activeCapacity}
                      </Badge>
                    )}
                    {activeFuel && (
                      <Badge variant="secondary" className="capitalize text-xs">
                        Fuel: {activeFuel}
                      </Badge>
                    )}
                  </div>
                  <Button variant="ghost" size="xs" asChild className="h-7 text-xs">
                    <Link href={keep(`/categories/${slug}`)} className="flex items-center space-x-1">
                      <X className="h-3 w-3" />
                      <span>{market.labels.clearAll}</span>
                    </Link>
                  </Button>
                </div>
              )}

              {/* Result Count */}
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{market.labels.showing} (<strong>{filteredPosts.length}</strong>)</span>
                <span className="font-mono text-[11px]">{market.labels.updatedDaily}</span>
              </div>

              {/* Posts Cards Grid */}
              {filteredPosts.length === 0 ? (
                <div className="py-20 text-center border border-dashed rounded-2xl p-8 space-y-3 bg-muted/10">
                  <Search className="h-10 w-10 text-muted-foreground/40 mx-auto" />
                  <h3 className="text-base font-semibold">No models matched this specific filter</h3>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    Try selecting a different brand, price bracket, or clearing active filters to see all available models.
                  </p>
                  <Button variant="outline" size="sm" asChild className="mt-2">
                    <Link href={keep(`/categories/${slug}`)}>View All {categoryName}</Link>
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {filteredPosts.map((post) => (
                    <Card
                      key={post.id}
                      className="group flex flex-col justify-between overflow-hidden border border-border/70 hover:border-border transition duration-200 hover:shadow-md bg-card"
                    >
                      {/* Thumbnail */}
                      <div className="relative aspect-[16/9] w-full bg-slate-50 dark:bg-slate-900 border-b overflow-hidden">
                        {post.featuredImage?.url ? (
                          <Image
                            src={post.featuredImage.url}
                            alt={post.featuredImage.altText || post.title}
                            fill
                            className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-muted-foreground/30 font-mono text-xs">
                            Official Device Render
                          </div>
                        )}
                        <div className="absolute top-2.5 right-2.5">
                          <Badge variant="outline" className="bg-background/90 backdrop-blur text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-sm">
                            {market.labels.verifiedSpecs}
                          </Badge>
                        </div>
                      </div>

                      {/* Content */}
                      <CardHeader className="p-4 pb-2 space-y-1.5 flex-1">
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
                        </span>
                        <h2 className="text-base font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                          <Link href={keep(`/posts/${post.slug}`)}>{post.title}</Link>
                        </h2>
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                          {post.excerpt || post.content.replace(/<[^>]*>/g, '').slice(0, 110) + '...'}
                        </p>
                      </CardHeader>

                      <CardFooter className="p-4 pt-2 border-t flex items-center justify-between">
                        <Link
                          href={keep(`/posts/${post.slug}`)}
                          className="text-xs font-semibold text-primary group-hover:underline flex items-center space-x-1"
                        >
                          <span>Full Specs &amp; Prices</span>
                          <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          {market.currency} Verified
                        </span>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT: DYNAMIC CATEGORY-SPECIFIC SIDEBAR (4 cols) */}
            <aside className="lg:col-span-4 space-y-6">
              {/* MOBILE SPECIFIC SIDEBAR FILTERS (DYNAMIC TO USER'S COUNTRY CURRENCY) */}
              {isMobile && (
                <div className="space-y-6">
                  {/* Search Mobile By Prices (In User's Country Currency) */}
                  <Card className="shadow-sm">
                    <CardHeader className="p-4 pb-2 border-b">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center space-x-2">
                        <DollarSign className="h-4 w-4 text-emerald-500" />
                        <span>{market.labels.searchByPrice}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 space-y-0.5">
                      {market.priceBrackets.map((br) => {
                        const isSelected = activePriceSlug === br.slug
                        return (
                          <Link
                            key={br.slug}
                            href={keep(`/categories/${slug}?price=${br.slug}${activeBrand ? `&brand=${activeBrand}` : ''}`)}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                              isSelected
                                ? 'bg-primary text-primary-foreground font-bold'
                                : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                            }`}
                          >
                            <span>{br.label}</span>
                            <ChevronRight className="h-3 w-3 opacity-60" />
                          </Link>
                        )
                      })}
                    </CardContent>
                  </Card>

                  {/* Search Mobile by RAM */}
                  <Card className="shadow-sm">
                    <CardHeader className="p-4 pb-2 border-b">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center space-x-2">
                        <Cpu className="h-4 w-4 text-blue-500" />
                        <span>{market.labels.searchByRam}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-3">
                      <div className="grid grid-cols-2 gap-2">
                        {MOBILE_RAM_OPTIONS.map((ram) => {
                          const isSelected = activeRam === ram
                          return (
                            <Link
                              key={ram}
                              href={keep(`/categories/${slug}?ram=${ram.toLowerCase()}${activeBrand ? `&brand=${activeBrand}` : ''}`)}
                              className={`p-2 rounded-lg border text-center text-xs font-bold transition ${
                                isSelected
                                  ? 'bg-primary text-primary-foreground border-primary'
                                  : 'bg-muted/40 hover:bg-muted border-border text-foreground'
                              }`}
                            >
                              {ram}
                            </Link>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Filter by Brands */}
                  <Card className="shadow-sm">
                    <CardHeader className="p-4 pb-2 border-b">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center space-x-2">
                        <Filter className="h-4 w-4 text-purple-500" />
                        <span>{market.labels.topBrands}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 space-y-0.5 max-h-64 overflow-y-auto">
                      {MOBILE_BRANDS.map((b) => (
                        <Link
                          key={b.slug}
                          href={keep(`/categories/${slug}?brand=${b.slug}`)}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                            activeBrand === b.slug
                              ? 'bg-primary text-primary-foreground font-bold'
                              : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <span>{b.name} Mobiles</span>
                          <ChevronRight className="h-3 w-3 opacity-60" />
                        </Link>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* GENERATOR SPECIFIC SIDEBAR FILTERS */}
              {isGenerator && (
                <div className="space-y-6">
                  {/* Search by KVA */}
                  <Card className="shadow-sm">
                    <CardHeader className="p-4 pb-2 border-b">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center space-x-2">
                        <Zap className="h-4 w-4 text-amber-500" />
                        <span>Search by Generator Capacity (kVA)</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 space-y-0.5">
                      {GENERATOR_CAPACITIES.map((c) => (
                        <Link
                          key={c.slug}
                          href={keep(`/categories/${slug}?capacity=${c.slug}`)}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                            activeCapacity === c.slug
                              ? 'bg-primary text-primary-foreground font-bold'
                              : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <span>{c.label}</span>
                          <ChevronRight className="h-3 w-3 opacity-60" />
                        </Link>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Search by Fuel */}
                  <Card className="shadow-sm">
                    <CardHeader className="p-4 pb-2 border-b">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center space-x-2">
                        <Flame className="h-4 w-4 text-rose-500" />
                        <span>Search by Fuel Type</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 space-y-0.5">
                      {GENERATOR_FUELS.map((f) => (
                        <Link
                          key={f.slug}
                          href={keep(`/categories/${slug}?fuel=${f.slug}`)}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                            activeFuel === f.slug
                              ? 'bg-primary text-primary-foreground font-bold'
                              : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <span>{f.label}</span>
                          <ChevronRight className="h-3 w-3 opacity-60" />
                        </Link>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* SOLAR SPECIFIC SIDEBAR FILTERS */}
              {isSolar && (
                <div className="space-y-6">
                  {/* Search Solar by Watts */}
                  <Card className="shadow-sm">
                    <CardHeader className="p-4 pb-2 border-b">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center space-x-2">
                        <Zap className="h-4 w-4 text-amber-500" />
                        <span>Search Solar Panels by Watts</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 space-y-0.5">
                      {SOLAR_PANEL_WATTS.map((w) => (
                        <Link
                          key={w.slug}
                          href={keep(`/categories/${slug}?capacity=${w.slug}`)}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                            activeCapacity === w.slug
                              ? 'bg-primary text-primary-foreground font-bold'
                              : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <span>{w.label}</span>
                          <ChevronRight className="h-3 w-3 opacity-60" />
                        </Link>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Search Inverters by Capacity */}
                  <Card className="shadow-sm">
                    <CardHeader className="p-4 pb-2 border-b">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center space-x-2">
                        <Cpu className="h-4 w-4 text-emerald-500" />
                        <span>Search Inverters by Capacity</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 space-y-0.5">
                      {SOLAR_INVERTERS.map((inv) => (
                        <Link
                          key={inv.slug}
                          href={keep(`/categories/${slug}?capacity=${inv.slug}`)}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                            activeCapacity === inv.slug
                              ? 'bg-primary text-primary-foreground font-bold'
                              : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <span>{inv.label}</span>
                          <ChevronRight className="h-3 w-3 opacity-60" />
                        </Link>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Sidebar Ad Placement */}
              <AdBanner placement="sidebar-widget" />
            </aside>
          </div>
        </div>
      </main>

      <FrontendFooter />
    </div>
  )
}
