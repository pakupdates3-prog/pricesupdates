import Link from 'next/link'
import { getHomeData, getHomePreview, type HomePost, type HomeSection } from '@/lib/home-data'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { AdBanner } from '@/components/frontend/ad-banner'
import { Search, Tag, TrendingUp, ShieldCheck, ArrowRight, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cookies, headers } from 'next/headers'
import { getMarketConfig } from '@/lib/localization/country-context'
import { GlobalCountrySwitcher } from '@/components/frontend/global-country-switcher'
import { getPricePages } from '@/lib/price/pakistan-pages'
import { PriceLinks } from '@/components/price-pages/pakistan-price-view'

interface HomePageViewProps {
  countryCode?: string
  previewDrafts?: boolean
}

function PostImage({ post, eager, className }: { post: HomePost; eager?: boolean; className: string }) {
  return (
    <div className={`relative overflow-hidden bg-muted ${className}`}>
      {post.imageUrl ? (
        <img
          src={post.imageUrl}
          alt={post.imageAlt || post.title}
          width={400}
          height={225}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="h-full w-full bg-muted" />
      )}
      {post.status !== 'PUBLISHED' && (
        <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/90 text-white">DRAFT</span>
      )}
    </div>
  )
}

function Section({ sec, href, first, place, query }: { sec: HomeSection; href: (p: HomePost) => string; first: boolean; place: string; query: string }) {
  const columns = sec.layout === 'six' ? 'grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 lg:grid-cols-4'
  return (
    <section id={sec.slug} aria-labelledby={`${sec.slug}-title`} className="scroll-mt-24 py-8 border-b border-border">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-3 mb-5 border-b-2 border-primary/20 pb-2">
          <h2 id={`${sec.slug}-title`} className="text-lg sm:text-xl font-bold tracking-tight flex items-center gap-2">
            <span aria-hidden="true">{sec.icon}</span>
            {sec.heading}
            {!/Comparisons|Upcoming/.test(sec.label) && <span className="hidden sm:inline text-sm font-medium text-muted-foreground">– Prices in {place}</span>}
          </h2>
          {sec.link && <Link href={`/categories/${sec.slug}${query}`} className="shrink-0 text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1">
            All {sec.label} <ArrowRight className="h-3.5 w-3.5" />
          </Link>}
        </div>

        {sec.layout === 'lines' ? (
          <ul className="grid gap-x-8 md:grid-cols-2">
            {sec.posts.map((p) => (
              <li key={p.id} className="border-b border-border">
                <Link href={href(p)} className="group flex items-center gap-3 py-2.5">
                  <PostImage post={p} className="h-12 w-20 shrink-0 rounded-md" />
                  <h3 className="text-sm font-semibold leading-snug line-clamp-2 group-hover:text-primary transition">{p.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={`grid gap-3 sm:gap-4 ${columns}`}>
            {sec.posts.map((p, i) => (
              <Card key={p.id} className="overflow-hidden group hover:border-primary/40 hover:shadow-md transition">
                <Link href={href(p)} className="block">
                  <PostImage post={p} eager={first && i < 2} className="aspect-video w-full" />
                  <div className="p-3">
                    <h3 className="text-xs sm:text-sm font-bold tracking-tight leading-snug line-clamp-2 group-hover:text-primary transition">{p.title}</h3>
                    {sec.layout !== 'row' && p.excerpt && <p className="hidden sm:block text-xs text-muted-foreground mt-1.5 line-clamp-2">{p.excerpt}</p>}
                  </div>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export async function HomePageView({ countryCode: propCountryCode, previewDrafts }: HomePageViewProps) {
  let home: Awaited<ReturnType<typeof getHomeData>> = { sections: [] }
  try {
    home = await (previewDrafts ? getHomePreview() : getHomeData())
  } catch (err) {
    console.warn('[HomePageView] data fallback:', err)
  }

  const categoryCards = [
    { name: 'Mobile Phones', href: '/categories/mobile-phones', icon: '📱' },
    { name: 'Laptops', href: '/categories/laptops', icon: '💻' },
    { name: 'Air Conditioners', href: '/categories/air-conditioner', icon: '❄️' },
    { name: 'Refrigerators', href: '/categories/refrigerator', icon: '🧊' },
    { name: 'LED TVs', href: '/categories/tvs', icon: '📺' },
    { name: 'Washing Machines', href: '/categories/washing-machine', icon: '🧺' },
    { name: 'Bikes', href: '/categories/motorcycles', icon: '🏍️' },
    { name: 'Solar Panels', href: '/categories/solar-panel', icon: '⚡' },
    { name: 'Generators', href: '/categories/generator', icon: '🔌' },
    { name: 'Smartwatches', href: '/categories/smartwatches', icon: '⌚' },
    { name: 'Restaurants', href: '/restaurants', icon: '🍽️' },
    { name: 'Hotels', href: '/hotels', icon: '🏨' },
  ]

  const cookieStore = cookies()
  const headerStore = headers()
  const countryCode = (
    propCountryCode ||
    cookieStore.get('user_country')?.value ||
    headerStore.get('x-user-country') ||
    'PK'
  ).toUpperCase()
  const market = getMarketConfig(countryCode)

  const isEs = market.language === 'es'
  const isDe = market.language === 'de'
  const isFr = market.language === 'fr'
  // Search wording for the US market is "USA"; every other market keeps its own name
  const isUs = market.code === 'US'
  const placeName = isUs ? 'USA' : market.name

  const heroSubtitle = isEs
    ? `Precios de mercado verificados en España en ${market.currency} (${market.currencySymbol}), especificaciones completas y comparativa frente a más de 65 países.`
    : isDe
    ? `Geprüfte Marktpreise für Deutschland in ${market.currency} (${market.currencySymbol}), technische Daten und weltweiter Vergleich über 65 Länder.`
    : isFr
    ? `Prix réels vérifiés en France en ${market.currency} (${market.currencySymbol}), fiches techniques et analyse comparative dans plus de 65 pays.`
    : `Verified actual retail rates in ${placeName} (${market.currency === market.currencySymbol ? market.currency : `${market.currency} ${market.currencySymbol}`}), technical specifications, and live benchmarks across 65 global markets.`

  const heroPlaceholder = isEs
    ? `Buscar Samsung Galaxy S25, móviles por precio en España...`
    : isDe
    ? `Samsung Galaxy S25 suchen, Handy-Preise in Deutschland...`
    : isFr
    ? `Rechercher Samsung Galaxy S25, prix des mobiles en France...`
    : `Search Samsung Galaxy S25, iPhone 16 price in ${placeName}...`

  // price-range and brand pages are for Pakistan only; pages that are still (almost) empty are not linked
  const pk = countryCode === 'PK' ? await getPricePages().catch(() => null) : null
  const pkRanges = pk?.ranges.filter((p) => p.indexable) || []
  const pkBrands = pk?.brands.filter((p) => p.indexable) || []

  const countryQuery = `?country=${countryCode.toLowerCase()}`
  const postHref = (p: HomePost) => `/posts/${p.slug}${countryQuery}`

  // tells search engines what the site is and which articles the page lists
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://pricesupdates.com').replace(/\/$/, '')
  const listed = home.sections.flatMap((s) => s.posts.slice(0, 4)).filter((p) => p.status === 'PUBLISHED')
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'Prices Updates',
        url: siteUrl,
        potentialAction: { '@type': 'SearchAction', target: `${siteUrl}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
      },
      {
        '@type': 'ItemList',
        itemListElement: listed.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl}/posts/${p.slug}`, name: p.title })),
      },
    ],
  }).replace(/</g, '\\u003c')

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <FrontendHeader />

      {/* Header Ad Unit */}
      <div className="container mx-auto max-w-7xl px-4 pt-4">
        <AdBanner placement="header-ad" />
      </div>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-8 md:py-12 border-b border-border bg-gradient-to-b from-muted/30 to-background">
          <div className="container mx-auto max-w-5xl px-4 sm:px-6 text-center space-y-4">
            <div className="inline-flex items-center space-x-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <span className="text-sm">{market.flag}</span>
              <Tag className="h-3.5 w-3.5" />
              <span>
                {isEs
                  ? `Inteligencia de Precios en Tiempo Real — ${market.name} (${market.currency})`
                  : isDe
                  ? `Echtzeit-Preisvergleich — ${market.name} (${market.currency})`
                  : isFr
                  ? `Observatoire des Prix en Temps Réel — ${market.name} (${market.currency})`
                  : `Real-Time Market Rate Intelligence — ${placeName} (${market.currency})`}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
              {isEs
                ? `Índice de Precios en ${market.name}`
                : isDe
                ? `Preisvergleich für ${market.name}`
                : isFr
                ? `Indice des Prix en ${market.name}`
                : isUs
                ? 'Mobile Phone Price in USA'
                : `Daily Updated Product Prices in ${market.name}`}
            </h1>

            <p className="mx-auto max-w-2xl text-muted-foreground text-sm sm:text-base leading-relaxed">
              {heroSubtitle}
            </p>

            {/* Search Bar Form */}
            <form action="/search" method="GET" className="mx-auto max-w-xl">
              <div className="relative flex items-center shadow-lg rounded-full border border-input bg-background overflow-hidden p-1">
                <Search className="ml-4 h-5 w-5 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  name="q"
                  placeholder={heroPlaceholder}
                  aria-label={heroPlaceholder}
                  className="w-full bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  className="rounded-full bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-xs font-semibold transition"
                >
                  {isEs ? 'Buscar' : isDe ? 'Suchen' : isFr ? 'Rechercher' : 'Research'}
                </button>
              </div>
            </form>
          </div>
        </section>

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 pt-4">
          <GlobalCountrySwitcher
            toCountryHome
            currentCountryCode={countryCode}
            currentCountryName={placeName}
            currentFlag={market.flag}
            currentCurrency={market.currency}
            currentSymbol={market.currencySymbol}
          />
        </div>

        {/* Quick links to the sections below */}
        {home.sections.length > 1 && (
          <nav aria-label="Categories on this page" className="border-b border-border">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-3 flex gap-2 overflow-x-auto md:flex-wrap md:justify-center md:overflow-visible">
              {home.sections.map((s) => (
                <a key={s.slug} href={`#${s.slug}`} className="shrink-0 rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:border-primary hover:text-primary transition">
                  <span aria-hidden="true">{s.icon}</span> {s.label}
                </a>
              ))}
            </div>
          </nav>
        )}

        {(pkRanges.length > 0 || pkBrands.length > 0) && (
          <div className="container mx-auto max-w-7xl space-y-6 px-4 sm:px-6 py-8 border-b border-border">
            <PriceLinks title="Mobile Price in Pakistan by range" pages={pkRanges} />
            <PriceLinks title="Mobile Price in Pakistan by brand" pages={pkBrands} />
          </div>
        )}

        {home.sections.length === 0 && (
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-10">
            <div className="rounded-xl border border-dashed p-12 text-center text-xs text-muted-foreground">
              No articles yet. Publish your first price guide from the admin panel.
            </div>
          </div>
        )}

        {home.sections.map((sec, i) => (
          <div key={sec.slug}>
            {isUs && sec.slug === 'mobile-phones' && <p className="container mx-auto max-w-7xl px-4 sm:px-6 pt-6 text-sm font-semibold text-primary">Mobile Prices in USA</p>}
            <Section sec={sec} href={postHref} first={i === 0} place={placeName} query={countryQuery} />
            {i === 2 && (
              <div className="container mx-auto max-w-7xl px-4">
                <AdBanner placement="homepage-ad" />
              </div>
            )}
          </div>
        ))}

        {/* Categories Grid */}
        <section className="py-10">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold tracking-tight">Browse Categories</h2>
              <Link href="/categories" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
                <span>View All Categories</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {categoryCards.map((cat) => (
                <Link key={cat.href} href={cat.href.startsWith('/categories/') ? cat.href + countryQuery : cat.href} className="group rounded-xl border border-border bg-card p-3 text-center hover:border-primary/50 hover:shadow-md transition">
                  <div className="text-2xl mb-1" aria-hidden="true">{cat.icon}</div>
                  <h3 className="font-semibold text-xs group-hover:text-primary transition">{cat.name}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Global Interstitial Popup Ad Check */}
        <AdBanner placement="interstitial-popup-ad" />
      </main>

      <FrontendFooter />
    </div>
  )
}
