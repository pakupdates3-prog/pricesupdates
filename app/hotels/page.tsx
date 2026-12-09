import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import prisma from '@/lib/db'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { AdBanner } from '@/components/frontend/ad-banner'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Hotel,
  MapPin,
  ChevronRight,
  Search,
  Globe2,
  Sparkles,
  Star,
  Wifi,
  Coffee,
  CheckCircle2,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Hotels, Hostels & Resort Room Rates Directory | PriceIQ',
  description:
    'Explore verified hotel room tariffs, hostel dormitory rates, luxury resort prices, and verified stay amenities across cities in Pakistan, UAE, Saudi Arabia, UK, USA, Turkey, and worldwide.',
  alternates: { canonical: '/hotels' },
}

interface HotelsPageProps {
  searchParams?: {
    country?: string
    city?: string
    q?: string
  }
}

export default async function HotelsDirectoryPage({ searchParams }: HotelsPageProps) {
  const selectedCountry = searchParams?.country || ''
  const selectedCity = searchParams?.city || ''
  const searchQuery = searchParams?.q?.trim().toLowerCase() || ''

  // 1. Fetch root hotel category with all its country & city children
  const rootCategory = await prisma.category.findUnique({
    where: { slug: 'hotels' },
    include: {
      children: {
        where: { isActive: true },
        orderBy: { name: 'asc' },
        include: {
          children: {
            where: { isActive: true },
            orderBy: { name: 'asc' },
          },
        },
      },
    },
  })

  // List of countries (filter out static sub-categories like luxury-5-star-hotels)
  const countries = (rootCategory?.children || []).filter(
    (c) => c.slug.startsWith('hotels-') && c.children.length > 0
  )

  // Active country object
  const activeCountryObj = selectedCountry
    ? countries.find((c) => c.name.toLowerCase() === selectedCountry.toLowerCase()) || countries[0]
    : countries.find((c) => c.name.toLowerCase() === 'pakistan') || countries[0]

  const activeCities = activeCountryObj?.children || []

  // Filter category IDs
  let filterCategoryIds: string[] = []
  if (selectedCity && activeCountryObj) {
    const matchedCity = activeCountryObj.children.find(
      (ci) => ci.name.toLowerCase() === selectedCity.toLowerCase()
    )
    if (matchedCity) {
      filterCategoryIds = [matchedCity.id]
    }
  } else if (selectedCountry && activeCountryObj) {
    filterCategoryIds = [activeCountryObj.id, ...activeCountryObj.children.map((c) => c.id)]
  }

  // 2. Fetch posts belonging to hotels category
  const posts = await prisma.post.findMany({
    where: {
      status: 'PUBLISHED',
      categories: {
        some: {
          categoryId: {
            in: filterCategoryIds.length > 0
              ? filterCategoryIds
              : [rootCategory?.id || ''].concat(
                  countries.map((c) => c.id),
                  countries.flatMap((c) => c.children.map((ci) => ci.id))
                ),
          },
        },
      },
      ...(searchQuery
        ? {
            OR: [
              { title: { contains: searchQuery, mode: 'insensitive' } },
              { excerpt: { contains: searchQuery, mode: 'insensitive' } },
              { content: { contains: searchQuery, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: {
      featuredImage: true,
      categories: {
        include: {
          category: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 48,
  })

  // Count posts per city for active country
  const cityCounts: Record<string, number> = {}
  if (activeCountryObj) {
    for (const city of activeCountryObj.children) {
      const cnt = await prisma.post.count({
        where: {
          status: 'PUBLISHED',
          categories: { some: { categoryId: city.id } },
        },
      })
      cityCounts[city.name.toLowerCase()] = cnt
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <FrontendHeader />

      <main className="flex-1 py-8 sm:py-12">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center text-xs text-muted-foreground space-x-1.5">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/categories" className="hover:text-foreground">Categories</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-semibold">Hotels & Stays Directory</span>
            {selectedCountry && (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-foreground">{activeCountryObj?.name || selectedCountry}</span>
              </>
            )}
            {selectedCity && (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-primary font-bold">{selectedCity}</span>
              </>
            )}
          </nav>

          {/* Hero Banner */}
          <div className="rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 via-card to-background p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 text-xs font-semibold">
                  <Hotel className="h-3.5 w-3.5" />
                  <span>City-Wise Stays & Tariff Intelligence</span>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
                  Hotels & Accommodations Directory
                </h1>
                <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                  Browse verified room tariffs, star ratings, amenities, and check-in rates across premier destinations and cities worldwide.
                </p>
                <div className="pt-1 flex flex-wrap gap-2 text-xs">
                  <Link
                    href="/hostels"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-semibold transition"
                  >
                    <span>Looking for Budget Hostels & Dorms?</span>
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              {/* Search Bar */}
              <form method="GET" action="/hotels" className="w-full md:w-80 space-y-2">
                <input type="hidden" name="country" value={activeCountryObj?.name || ''} />
                {selectedCity && <input type="hidden" name="city" value={selectedCity} />}
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    name="q"
                    defaultValue={searchQuery}
                    placeholder="Search hotel, resort, city..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
                <Button type="submit" size="sm" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium">
                  Search Stays
                </Button>
              </form>
            </div>

            {/* Country Selector Tabs */}
            <div className="border-t border-border/80 pt-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Globe2 className="h-3.5 w-3.5 text-indigo-500" />
                  Select Country:
                </span>
                <span className="text-xs text-muted-foreground">
                  {countries.length} Countries Available
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {countries.map((country) => {
                  const isSelected = activeCountryObj?.id === country.id
                  return (
                    <Link
                      key={country.id}
                      href={`/hotels?country=${encodeURIComponent(country.name)}`}
                      className={`rounded-full px-4 py-2 text-xs font-semibold border transition-all ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-500/20'
                          : 'bg-card hover:bg-muted text-foreground border-border hover:border-indigo-500/40'
                      }`}
                    >
                      {country.name}
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* City Selector Badges for Active Country */}
            {activeCities.length > 0 && (
              <div className="border-t border-border/60 pt-5 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                  Cities in {activeCountryObj?.name}:
                </span>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href={`/hotels?country=${encodeURIComponent(activeCountryObj?.name || '')}`}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-medium border transition-all ${
                      !selectedCity
                        ? 'bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-500/40 font-bold'
                        : 'bg-background hover:bg-muted text-muted-foreground border-border'
                    }`}
                  >
                    All {activeCountryObj?.name}
                  </Link>
                  {activeCities.map((city) => {
                    const isSelected = selectedCity.toLowerCase() === city.name.toLowerCase()
                    const count = cityCounts[city.name.toLowerCase()] || 0
                    return (
                      <Link
                        key={city.id}
                        href={`/hotels?country=${encodeURIComponent(activeCountryObj?.name || '')}&city=${encodeURIComponent(city.name)}`}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-medium border inline-flex items-center gap-1.5 transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-sm'
                            : 'bg-background hover:bg-muted text-foreground border-border hover:border-indigo-500/30'
                        }`}
                      >
                        <span>{city.name}</span>
                        {count > 0 && (
                          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${isSelected ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground'}`}>
                            {count}
                          </span>
                        )}
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <AdBanner placement="before-post-content" />

          {/* Listings Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                {selectedCity
                  ? `Hotels & Stays in ${selectedCity}, ${activeCountryObj?.name}`
                  : `Top Hotels & Stays in ${activeCountryObj?.name || 'All Locations'}`}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Showing {posts.length} verified hotel room tariffs and stay packages
              </p>
            </div>
            {(selectedCity || searchQuery) && (
              <Link
                href={`/hotels?country=${encodeURIComponent(activeCountryObj?.name || '')}`}
                className="text-xs font-medium text-indigo-600 hover:underline"
              >
                Clear Filters
              </Link>
            )}
          </div>

          {/* Hotel Post Cards Grid */}
          {posts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {posts.map((post) => {
                const cityBadge = post.categories.find(
                  (c) => c.category?.parentId && c.category.slug.startsWith('hotels-')
                )?.category?.name

                return (
                  <Card key={post.id} className="overflow-hidden flex flex-col group hover:shadow-lg transition-all duration-300 border-border/80">
                    <div className="relative aspect-[16/10] bg-muted overflow-hidden">
                      {post.featuredImage?.url ? (
                        <img
                          src={post.featuredImage.url}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-500/10 to-purple-500/10 text-indigo-700/60 p-4 text-center">
                          <Hotel className="h-10 w-10 mb-2 opacity-50" />
                          <span className="text-xs font-medium">{post.title}</span>
                        </div>
                      )}
                      {cityBadge && (
                        <Badge className="absolute top-3 left-3 bg-black/75 hover:bg-black/90 text-white backdrop-blur-sm border-none text-[11px] font-semibold flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-indigo-400" />
                          {cityBadge}
                        </Badge>
                      )}
                      <div className="absolute top-3 right-3 flex items-center gap-1 bg-amber-500 text-slate-950 font-bold px-2 py-0.5 rounded text-[11px]">
                        <Star className="h-3 w-3 fill-slate-950" />
                        <span>Verified</span>
                      </div>
                    </div>

                    <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <h3 className="font-bold text-base leading-snug line-clamp-2 group-hover:text-indigo-600 transition-colors">
                          <Link href={`/posts/${post.slug}`}>
                            {post.title}
                          </Link>
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {post.excerpt || 'View verified room tariffs per night, seasonal rates, amenities, and guest reviews.'}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                        <div className="flex items-center text-muted-foreground gap-2">
                          <span className="flex items-center gap-1">
                            <Wifi className="h-3.5 w-3.5 text-indigo-500" /> Free Wi-Fi
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          Verified Tariffs
                        </span>
                      </div>
                    </CardContent>

                    <CardFooter className="p-4 pt-0">
                      <Button asChild size="sm" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
                        <Link href={`/posts/${post.slug}`}>
                          Check Room Rates
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center space-y-4 max-w-md mx-auto">
              <div className="w-14 h-14 rounded-full bg-indigo-500/10 text-indigo-600 flex items-center justify-center mx-auto">
                <Hotel className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-lg">No hotel listings found</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {selectedCity
                    ? `No hotel listings currently saved under ${selectedCity}. Use the specs-importer admin tool to import hotel details for this city.`
                    : `No hotel stays match your current filters.`}
                </p>
              </div>
              <div className="pt-2 flex flex-wrap justify-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/hotels?country=${encodeURIComponent(activeCountryObj?.name || '')}`}>
                    View All {activeCountryObj?.name}
                  </Link>
                </Button>
                <Button asChild size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  <Link href="/admin/specs-importer">
                    + Import Hotel / Stay
                  </Link>
                </Button>
              </div>
            </div>
          )}

          <AdBanner placement="post-content-end" />
        </div>
      </main>

      <FrontendFooter />
    </div>
  )
}
