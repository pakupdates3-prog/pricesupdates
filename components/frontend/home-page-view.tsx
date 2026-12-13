import Link from 'next/link'
import { getHomeData, type HomePost } from '@/lib/home-data'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { AdBanner } from '@/components/frontend/ad-banner'
import { Search, Sparkles, TrendingUp, ShieldCheck, ArrowRight, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cookies, headers } from 'next/headers'
import { getMarketConfig } from '@/lib/localization/country-context'

interface HomePageViewProps {
  countryCode?: string
}

function PostCard({ post, href, big, compact }: { post: HomePost; href: string; big?: boolean; compact?: boolean }) {
  return (
    <Card className={`overflow-hidden group hover:border-primary/40 hover:shadow-md transition ${big ? 'lg:row-span-1' : ''}`}>
      <Link href={href} className="block">
        <div className={`relative w-full overflow-hidden bg-muted ${'aspect-video'}`}>
          {post.imageUrl ? (
            <img
              src={post.imageUrl}
              alt={post.imageAlt || post.title}
              width={big ? 800 : 400}
              height={big ? 600 : 225}
              loading={big ? 'eager' : 'lazy'}
              decoding="async"
              {...(big ? { fetchPriority: 'high' as const } : {})}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-3 text-center">
              <span className="text-xs font-semibold text-slate-300 line-clamp-2">{post.title}</span>
            </div>
          )}
          {post.status !== 'PUBLISHED' && (
            <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/90 text-white">DRAFT</span>
          )}
        </div>
        <div className={compact ? 'p-3' : 'p-4'}>
          {post.category && !compact && <Badge variant="outline" className="text-[10px] mb-2">{post.category}</Badge>}
          <h3 className={`font-bold tracking-tight group-hover:text-primary transition ${big ? 'text-lg' : compact ? 'text-xs line-clamp-2' : 'text-sm line-clamp-2'}`}>
            {post.title}
          </h3>
          {!compact && (
            <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{post.excerpt || 'Verified price and full specifications.'}</p>
          )}
        </div>
      </Link>
    </Card>
  )
}

export async function HomePageView({ countryCode: propCountryCode }: HomePageViewProps) {
  let home: Awaited<ReturnType<typeof getHomeData>> = { latest: [], sections: [] }
  try {
    home = await getHomeData()
  } catch (err) {
    console.warn('[HomePageView] data fallback:', err)
  }

  const categoryCards = [
    { name: 'Mobile Phones', slug: 'mobile-phones', icon: '📱', desc: 'Latest flagship & budget smartphone rates' },
    { name: 'Laptops', slug: 'laptops', icon: '💻', desc: 'Ultrabooks, MacBooks & gaming laptops' },
    { name: 'Solar Panels', slug: 'solar-power', icon: '⚡', desc: 'Solar panels, inverters & battery backup' },
    { name: 'Generators & Power', slug: 'power', icon: '🔋', desc: 'Commercial & home petrol/diesel generators' },
    { name: 'Restaurants & Dining', slug: 'restaurants', icon: '🍽️', desc: 'Menus, buffets & dining deals' },
    { name: 'Hotels & Hostels', slug: 'hotels', icon: '🏨', desc: 'Room tariffs & verified amenities' },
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

  const heroSubtitle = isEs
    ? `Precios de mercado verificados en España en ${market.currency} (${market.currencySymbol}), especificaciones completas y comparativa frente a más de 65 países.`
    : isDe
    ? `Geprüfte Marktpreise für Deutschland in ${market.currency} (${market.currencySymbol}), technische Daten und weltweiter Vergleich über 65 Länder.`
    : isFr
    ? `Prix réels vérifiés en France en ${market.currency} (${market.currencySymbol}), fiches techniques et analyse comparative dans plus de 65 pays.`
    : `Verified actual retail rates in ${market.name} (${market.currency === market.currencySymbol ? market.currency : `${market.currency} ${market.currencySymbol}`}), technical specifications, and live benchmarks across 65 global markets.`

  const heroPlaceholder = isEs
    ? `Buscar Samsung Galaxy S25, móviles por precio en España...`
    : isDe
    ? `Samsung Galaxy S25 suchen, Handy-Preise in Deutschland...`
    : isFr
    ? `Rechercher Samsung Galaxy S25, prix des mobiles en France...`
    : `Search Samsung Galaxy S25, iPhone 16 price in ${market.name}...`

  const countryQuery = `?country=${countryCode.toLowerCase()}`
  const postHref = (p: HomePost) => `/posts/${p.slug}${countryQuery}`

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <FrontendHeader />

      {/* Header Ad Unit */}
      <div className="container mx-auto max-w-7xl px-4 pt-4">
        <AdBanner placement="header-ad" />
      </div>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-16 md:py-24 border-b border-border bg-gradient-to-b from-muted/30 to-background">
          <div className="container mx-auto max-w-5xl px-4 sm:px-6 text-center space-y-6">
            <div className="inline-flex items-center space-x-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <span className="text-sm">{market.flag}</span>
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {isEs
                  ? `Inteligencia de Precios en Tiempo Real — ${market.name} (${market.currency})`
                  : isDe
                  ? `Echtzeit-Preisvergleich — ${market.name} (${market.currency})`
                  : isFr
                  ? `Observatoire des Prix en Temps Réel — ${market.name} (${market.currency})`
                  : `Real-Time Market Rate Intelligence — ${market.name} (${market.currency})`}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
              {isEs
                ? `Índice de Precios en ${market.name}`
                : isDe
                ? `Preisvergleich für ${market.name}`
                : isFr
                ? `Indice des Prix en ${market.name}`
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

        {/* Categories Grid */}
        <section className="py-12 border-b border-border">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Browse Categories</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Explore price intelligence by product category in {market.name}
                </p>
              </div>
              <Link
                href="/categories"
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                <span>View All 251 Categories</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {categoryCards.map((cat) => {
                const targetHref =
                  cat.slug === 'restaurants'
                    ? '/restaurants'
                    : cat.slug === 'hotels'
                    ? '/hotels'
                    : `/categories/${cat.slug}`
                return (
                  <Link
                    key={cat.slug}
                    href={targetHref}
                    className="group rounded-xl border border-border bg-card p-4 text-center hover:border-primary/50 hover:shadow-md transition duration-200"
                  >
                    <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{cat.icon}</div>
                    <h3 className="font-semibold text-xs text-foreground group-hover:text-primary transition line-clamp-1">
                      {cat.name}
                    </h3>
                    <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{cat.desc}</p>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        {/* Homepage In-Feed Ad */}
        <div className="container mx-auto max-w-7xl px-4">
          <AdBanner placement="homepage-ad" />
        </div>

        {/* Latest from every category */}
        <section className="py-12">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight">Latest Price Guides for {market.name}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Fresh specifications and prices from every category.
              </p>
            </div>
            {home.latest.length === 0 ? (
              <div className="rounded-xl border border-dashed p-12 text-center text-xs text-muted-foreground">
                No articles yet. Publish your first price guide from the admin panel.
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-3">
                <PostCard post={home.latest[0]} href={postHref(home.latest[0])} big />
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
                  {home.latest.slice(1).map((p) => (
                    <PostCard key={p.id} post={p} href={postHref(p)} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {home.sections.map((sec, i) => (
          <section key={sec.slug} className={`py-10 ${i % 2 === 0 ? 'bg-muted/20' : ''} border-t border-border`}>
            <div className="container mx-auto max-w-7xl px-4 sm:px-6">
              <div className="flex items-end justify-between mb-5">
                <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                  <span aria-hidden="true">{sec.icon}</span>
                  {sec.label}
                  <span className="text-xs font-normal text-muted-foreground">({sec.total})</span>
                </h2>
                <Link href={`/categories/${sec.slug}`} className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {sec.posts.map((p) => (
                  <PostCard key={p.id} post={p} href={postHref(p)} compact />
                ))}
              </div>
            </div>
          </section>
        ))}

        <section className="py-10 border-t border-border">
          <div className="container mx-auto max-w-5xl px-4 grid gap-4 sm:grid-cols-3 text-center">
            {[
              { icon: ShieldCheck, t: 'Real specifications', d: 'Specs are read from the manufacturer data, never guessed.' },
              { icon: TrendingUp, t: 'Prices in your currency', d: 'Reference prices converted for your country and clearly labelled.' },
              { icon: Clock, t: 'Kept up to date', d: 'New models and price changes are added regularly.' },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="rounded-xl border border-border bg-card p-5">
                <Icon className="h-5 w-5 text-primary mx-auto mb-2" />
                <h3 className="text-sm font-semibold">{t}</h3>
                <p className="text-xs text-muted-foreground mt-1">{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Global Interstitial Popup Ad Check */}
        <AdBanner placement="interstitial-popup-ad" />
      </main>

      <FrontendFooter />
    </div>
  )
}
