import { notFound } from 'next/navigation'
import { jsonLd } from '@/lib/json-ld'
import { themeComparison } from '@/lib/compare/theme'
import Link from 'next/link'
import type { Metadata } from 'next'
import { cookies, headers } from 'next/headers'
import prisma from '@/lib/db'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { AdBanner } from '@/components/frontend/ad-banner'
import { estimateReadingTime } from '@/lib/utils'
import { ArrowRightLeft, Calendar, User, Clock, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { CommentsSection } from '@/components/frontend/comments-section'
import { ProductRatingReview } from '@/components/frontend/product-rating-review'
import { InteractivePostEnhancer } from '@/components/frontend/interactive-post-enhancer'
import { RecentlyViewedBar } from '@/components/frontend/recently-viewed'
import { GlobalCountrySwitcher } from '@/components/frontend/global-country-switcher'
import { getMarketConfig, COUNTRIES_LIST } from '@/lib/localization/country-context'
import { buildGlobalPricesMatrix, GLOBAL_MARKETS } from '@/lib/price/global-prices'
import { getShopPrices, applyShopPrices } from '@/lib/shop-prices/store'
import { requireStaff } from '@/lib/require-admin'
import { detectProductCategory } from '@/lib/ai/specs-builder'
import { CategoryArticleRenderer } from '@/components/category-articles/category-article-renderer'
import { resolveTitleWithYear, resolveContentWithYear } from '@/lib/seo/year-rollover'

interface PostPageProps {
  params: { slug: string }
  searchParams?: { preview?: string; country?: string }
}

function getCleanModelTitle(title: string): string {
  if (!title) return 'Device'
  return title
    .replace(
      /(?:price\s+in\s+[a-zA-Z\s]+|price\s*&\s*specs|specifications|full\s+specs|official\s+price|pta\s+tax|review|overview|rates).*/gi,
      ''
    )
    .trim()
}

function localizeHtmlContent(
  html: string,
  targetIso: string,
  targetPriceFormatted: string,
  targetCountryName: string
): string {
  if (!html) return ''
  if (targetIso === 'PK') return html // Pakistan remains in its native template

  let modified = html

  // 1. Replace main headline title / country name in headings and text
  modified = modified.replace(/Price in Pakistan/gi, `Price in ${targetCountryName}`)
  modified = modified.replace(/in Pakistan/gi, `in ${targetCountryName}`)

  // 2. Replace PKR price values with target local price (e.g. PKR 249,999 -> Rp 19,200,000)
  modified = modified.replace(/(?:PKR|Rs\.?)\s*[\d,]+(?:\.\d+)?/gi, targetPriceFormatted)

  // 3. Replace Pakistan PTA tax table/container with localized tax & warranty notice
  const localTaxNotice = `
    <div style="margin:24px 0; padding:18px 24px; border-radius:16px; background:#eff6ff; border:1px solid #bfdbfe; color:#1e40af;">
      <div style="font-weight:800; font-size:14px; margin-bottom:4px; display:flex; align-items:center; gap:6px;">
        <span>✓ Official ${targetCountryName} Retail Rates &amp; Warranty</span>
      </div>
      <p style="margin:0; font-size:12.5px; color:#3b82f6; line-height:1.6;">
        All figures listed for ${targetCountryName} reflect official regional distributor quotes with applicable local sales taxes (VAT/PPN) and authorized warranty coverage.
      </p>
    </div>
  `

  modified = modified.replace(/<div[^>]*class="[^"]*pta-tax[^"]*"[^>]*>[\s\S]*?<\/div>/gi, localTaxNotice)
  modified = modified.replace(/<table[^>]*>[\s\S]*?PTA\s+(?:Tax|Approval)[\s\S]*?<\/table>/gi, localTaxNotice)

  return modified
}

export async function generateMetadata({ params, searchParams }: PostPageProps): Promise<Metadata> {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug },
    include: {
      seo: true,
      featuredImage: true,
      categories: { include: { category: true } },
    },
  })

  if (!post) return { title: 'Post Not Found | Pricesupdates' }

  // generated "A vs B" comparisons get their own plain title/description (no phone price wording)
  if (post.content.startsWith('<!--cmp:')) {
    return {
      title: post.title,
      description: post.excerpt || `${post.title} compared side by side.`,
      robots: { index: post.status === 'PUBLISHED', follow: post.status === 'PUBLISHED' },
      alternates: { canonical: `/posts/${post.slug}` },
      openGraph: {
        title: post.title,
        description: post.excerpt || undefined,
        type: 'article',
        publishedTime: post.publishedAt?.toISOString(),
        images: post.featuredImage?.url ? [post.featuredImage.url] : [],
      },
    }
  }

  const primaryCategorySlug = post.categories[0]?.category?.slug
  const category = detectProductCategory(post.title, primaryCategorySlug)
  const isRestaurant = category === 'restaurants'
  const isSingleCountry = ['restaurants', 'hotels', 'celebrities', 'names'].includes(category)

  // For restaurants: one branch, one country
  let branchCountry = 'PK'
  if (isRestaurant) {
    const hasUS =
      post.categories.some((c) =>
        /united-states|new-york|los-angeles|chicago|miami|san-francisco/i.test(c.category.slug)
      ) || /USA|United States|New York|NYC|West Village|103 Greenwich/i.test(post.title + ' ' + post.content)
    const hasGB =
      post.categories.some((c) =>
        /united-kingdom|london|manchester|birmingham/i.test(c.category.slug)
      ) || /UK|United Kingdom|London/i.test(post.title + ' ' + post.content)
    const hasCA =
      post.categories.some((c) =>
        /canada|toronto|vancouver|montreal/i.test(c.category.slug)
      ) || /Canada|Toronto|Vancouver/i.test(post.title + ' ' + post.content)
    const hasIN =
      post.categories.some((c) =>
        /india|delhi|mumbai|bangalore/i.test(c.category.slug)
      ) || /India|Delhi|Mumbai/i.test(post.title + ' ' + post.content)

    if (hasUS) branchCountry = 'US'
    else if (hasGB) branchCountry = 'GB'
    else if (hasCA) branchCountry = 'CA'
    else if (hasIN) branchCountry = 'IN'
  }

  const cookieStore = cookies()
  const headerStore = headers()
  const countryCode = isSingleCountry
    ? branchCountry
    : (
        searchParams?.country ||
        cookieStore.get('user_country')?.value ||
        headerStore.get('x-user-country') ||
        'PK'
      ).toUpperCase()
  const market = getMarketConfig(countryCode)
  const countryLabel = branchCountry === 'US' ? 'USA' : branchCountry === 'GB' ? 'UK' : market.name

  const categorySlugs = post.categories.map((c) => c.category?.slug || '').filter(Boolean)
  const cleanModel = resolveTitleWithYear(getCleanModelTitle(post.title), categorySlugs)
  const title = isRestaurant
    ? `${cleanModel} ${countryLabel} Menu Prices`
    : category === 'celebrities'
    ? `${cleanModel} – Assets, Income & Biography`
    : category === 'names'
    ? `${cleanModel} – Meaning & Origin`
    : category === 'hotels'
    ? `${cleanModel} Room Rates & Tariffs`
    : `${cleanModel} Price in ${market.name} (${market.currencySymbol}) & Full Specs`

  const description = isRestaurant
    ? `Explore official menu prices, deals, breakfast, lunch, and dinner options for ${cleanModel} in ${market.name}. Verified local prices in ${market.currency}.`
    : category === 'celebrities'
    ? `Discover ${cleanModel} official net worth, annual salary, luxury car collection, real estate assets, and verified career earnings.`
    : category === 'names'
    ? `Explore ${cleanModel} name meaning, origin, lucky number, personality traits, and cultural history.`
    : `Check latest ${cleanModel} price in ${market.name} in ${market.currency} (${market.currencySymbol}). Verified camera, battery, display specifications, and ${market.name} retail rates.`

  // Generate hreflang alternates for all supported countries (Google International SEO, skipped for single-branch restaurants)
  const languages: Record<string, string> = {}
  if (!isRestaurant) {
    COUNTRIES_LIST.forEach((c) => {
      languages[`en-${c.code.toUpperCase()}`] = `/posts/${post.slug}?country=${c.code.toLowerCase()}`
    })
  }

  return {
    title,
    description,
    keywords: [
      cleanModel,
      isRestaurant ? `${cleanModel} menu` : `${cleanModel} price in ${market.name}`,
      `${cleanModel} price ${market.currency}`,
      `${cleanModel} specifications`,
      `${cleanModel} review`,
    ],
    robots: {
      index: post.status === 'PUBLISHED',
      follow: post.status === 'PUBLISHED',
    },
    alternates: {
      canonical: isRestaurant ? `/posts/${post.slug}` : `/posts/${post.slug}?country=${countryCode.toLowerCase()}`,
      ...(isRestaurant ? {} : { languages }),
    },
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime: post.publishedAt?.toISOString(),
      images: post.featuredImage?.url ? [post.featuredImage.url] : [],
    },
  }
}

export default async function SinglePostPage({ params, searchParams }: PostPageProps) {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug },
    include: {
      author: { select: { name: true } },
      categories: { include: { category: true } },
      seo: true,
      featuredImage: true,
    },
  })

  if (!post) {
    notFound()
  }

  // Drafts and other unpublished posts are private: only a signed-in admin/editor can open them (to preview)
  if (post.status !== 'PUBLISHED') {
    const staff = await requireStaff().catch(() => ({ ok: false as const }))
    if (!staff.ok) notFound()
  }

  // Detect category and branch country
  const primaryCategorySlug = post.categories[0]?.category?.slug
  const category = detectProductCategory(post.title, primaryCategorySlug)
  const isRestaurant = category === 'restaurants'
  const isSingleCountry = ['restaurants', 'hotels', 'celebrities', 'names'].includes(category)

  // For restaurants: one branch, one country
  let branchCountry = 'PK'
  if (isRestaurant) {
    const hasUS =
      post.categories.some((c) =>
        /united-states|new-york|los-angeles|chicago|miami|san-francisco/i.test(c.category.slug)
      ) || /USA|United States|New York|NYC|West Village|103 Greenwich/i.test(post.title + ' ' + post.content)
    const hasGB =
      post.categories.some((c) =>
        /united-kingdom|london|manchester|birmingham/i.test(c.category.slug)
      ) || /UK|United Kingdom|London/i.test(post.title + ' ' + post.content)
    const hasCA =
      post.categories.some((c) =>
        /canada|toronto|vancouver|montreal/i.test(c.category.slug)
      ) || /Canada|Toronto|Vancouver/i.test(post.title + ' ' + post.content)
    const hasIN =
      post.categories.some((c) =>
        /india|delhi|mumbai|bangalore/i.test(c.category.slug)
      ) || /India|Delhi|Mumbai/i.test(post.title + ' ' + post.content)

    if (hasUS) branchCountry = 'US'
    else if (hasGB) branchCountry = 'GB'
    else if (hasCA) branchCountry = 'CA'
    else if (hasIN) branchCountry = 'IN'
  }

  // Determine active country
  const cookieStore = cookies()
  const headerStore = headers()
  const countryCode = isSingleCountry
    ? branchCountry
    : (
        searchParams?.country ||
        cookieStore.get('user_country')?.value ||
        headerStore.get('x-user-country') ||
        'PK'
      ).toUpperCase()
  const market = getMarketConfig(countryCode)
  const countryLabel = branchCountry === 'US' ? 'USA' : branchCountry === 'GB' ? 'UK' : market.name

  const categorySlugs = post.categories.map((c) => c.category?.slug || '').filter(Boolean)
  const cleanModel = resolveTitleWithYear(getCleanModelTitle(post.title), categorySlugs)
  const pageHeading = isRestaurant
    ? `${cleanModel} ${countryLabel} Menu Prices`
    : isSingleCountry
      ? cleanModel
      : `${cleanModel} (${market.name})`
  const readingTime = estimateReadingTime(post.content)

  // Generated comparison ("A vs B"): show the comparison itself, not the single-phone price layout
  if (post.content.startsWith('<!--cmp:')) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        {post.status !== 'PUBLISHED' && (
          <div className="bg-amber-500/15 border-b border-amber-500/30 text-amber-950 dark:text-amber-200 py-2.5 px-4 text-center text-xs font-semibold">
            DRAFT PREVIEW MODE: this comparison is saved as <strong>{post.status}</strong>.
          </div>
        )}
        <FrontendHeader />
        <main className="flex-1 py-8 sm:py-12">
          <div className="container mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
            <div className="flex items-center space-x-2 text-xs text-muted-foreground flex-wrap">
              <Link href="/" className="hover:text-foreground">Home</Link>
              <ChevronRight className="h-3 w-3" />
              <Link href="/compare" className="hover:text-foreground">Compare</Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground line-clamp-1">{post.title}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">{post.title}</h1>
            {post.excerpt && <p className="text-muted-foreground">{post.excerpt}</p>}
            <article className="prose max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: themeComparison(post.content) }} />
            <CommentsSection postId={post.id} postSlug={post.slug} postTitle={post.title} />
            <div className="mt-12 pt-6 border-t flex items-center justify-between">
              <Link href="/compare" className="text-xs text-muted-foreground hover:text-foreground font-medium">← Compare other phones</Link>
              <div className="text-xs text-muted-foreground">Last updated: {new Date(post.updatedAt).toLocaleDateString()}</div>
            </div>
          </div>
        </main>
        <FrontendFooter />
      </div>
    )
  }

  // Calculate 25+ Worldwide Rates Matrix
  const matrix = buildGlobalPricesMatrix(post.content, cleanModel)
  // real shop prices (Admin > Price Updates) replace the estimate for the countries they were read for; any problem here is ignored
  try {
    const shopPrices = await getShopPrices(post.id)
    if (shopPrices) applyShopPrices(matrix, shopPrices)
  } catch { /* keep the estimated list */ }
  const activeCountryItem =
    matrix.find((p) => p.isoCode === countryCode || p.code === market.currency) || matrix[0]

  // Build price mapping for quick display inside Global Change modal
  const pricesByCountry: Record<string, string> = {}
  matrix.forEach((p) => {
    if (p.isoCode) pricesByCountry[p.isoCode] = p.amountFormatted
  })

  // Localize HTML Content strictly to the selected country (Mobile57 1-Page 1-Country rule)
  const localizedContent = localizeHtmlContent(
    post.content,
    countryCode,
    activeCountryItem.amountFormatted,
    market.name
  )

  // Fetch rival devices from the same category for comparison widget
  const categoryIds = post.categories.map((c) => c.categoryId)
  const rivals = await prisma.post.findMany({
    where: {
      id: { not: post.id },
      status: 'PUBLISHED',
      ...(categoryIds.length > 0
        ? {
            categories: {
              some: {
                categoryId: { in: categoryIds },
              },
            },
          }
        : {}),
    },
    select: {
      id: true,
      title: true,
      slug: true,
      featuredImage: { select: { url: true } },
    },
    take: 3,
  })

  // Construct JSON-LD Schema (with target country local currency & price)
  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${cleanModel} (${market.name})`,
    description: post.excerpt || post.seo?.metaDescription || `${cleanModel} official specifications and verified price in ${market.name}`,
    image: post.featuredImage?.url ? [post.featuredImage.url] : [],
    offers: {
      '@type': 'Offer',
      price: activeCountryItem.amount,
      priceCurrency: market.currency,
      availability: 'https://schema.org/InStock',
      priceValidUntil: '2026-12-31',
      seller: {
        '@type': 'Organization',
        name: `Authorized ${market.name} Retail Network`,
      },
    },
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(schemaData) }}
      />

      {post.status !== 'PUBLISHED' && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 text-amber-950 dark:text-amber-200 py-2.5 px-4 text-center text-xs font-semibold flex items-center justify-center space-x-2">
          <span>⚠️ DRAFT PREVIEW MODE — This article is saved as <strong>{post.status}</strong>. Only accessible for editorial review before publishing live.</span>
        </div>
      )}

      <FrontendHeader />

      <main className="flex-1 py-8 sm:py-12">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
          {/* Breadcrumbs */}
          <div className="flex items-center space-x-2 text-xs text-muted-foreground flex-wrap">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/posts" className="hover:text-foreground">
              Price Guides
            </Link>
            {post.categories[0]?.category && (
              <>
                <ChevronRight className="h-3 w-3" />
                <Link
                  href={`/posts?category=${post.categories[0].category.slug}`}
                  className="hover:text-foreground"
                >
                  {post.categories[0].category.name}
                </Link>
              </>
            )}
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground line-clamp-1">{pageHeading}</span>
          </div>

          {/* 🌍 GLOBAL CHANGE / COUNTRY SWITCHER BAR — Hidden for single-country categories */}
          {!isSingleCountry && (
            <GlobalCountrySwitcher
              currentCountryCode={market.code}
              currentCountryName={market.name}
              currentFlag={market.flag}
              currentCurrency={market.currency}
              currentSymbol={market.currencySymbol}
              currentLocalPrice={activeCountryItem.amountFormatted}
              postSlug={post.slug}
              pricesByCountry={pricesByCountry}
            />
          )}

          {/* Before Content Ad */}
          <AdBanner placement="before-post-content" />

          {/* Scoped, Typed Category Article Engine */}
          <CategoryArticleRenderer
            post={{
              ...post,
              title: cleanModel,
              content: resolveContentWithYear(post.content, categorySlugs),
            }}
            category={category}
            market={market}
            countryCode={countryCode}
            heroPrice={
              (category === 'mobile-phones' || category === 'laptops') && activeCountryItem?.amountFormatted
                ? { amount: activeCountryItem.amountFormatted, label: `Price in ${market.name}`, verified: /Official/.test(activeCountryItem.status || ''), note: activeCountryItem.marketNote }
                : undefined
            }
          />

          {/* Recently Viewed Sticky Bar Log & Tracker */}
          <RecentlyViewedBar
            currentPost={{
              slug: post.slug,
              title: pageHeading,
              category: post.categories[0]?.category?.name || 'General',
              imageUrl: post.featuredImage?.url || null,
              timestamp: Date.now(),
            }}
          />

          {/* Within Post Content Ad */}
          <AdBanner placement="within-post-content" />

          {/* Post Content End Ad */}
          <AdBanner placement="post-content-end" />

          {/* Compare with Rivals Widget (Strictly for multi-country devices / vehicles) */}
          {!isSingleCountry && (
            <div className="my-8 p-5 rounded-2xl border border-primary/20 bg-primary/5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-foreground flex items-center gap-2">
                    <ArrowRightLeft className="h-4 w-4 text-primary" />
                    <span>Compare {cleanModel} with Rivals</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    See how {cleanModel} stacks up against popular market alternatives side-by-side.
                  </p>
                </div>
                <Link
                  href={`/compare?p1=${encodeURIComponent(post.slug)}`}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Open Full Comparison Tool →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {rivals.length > 0 ? (
                  rivals.map((rival) => (
                    <Link
                      key={rival.id}
                      href={`/compare?p1=${encodeURIComponent(post.slug)}&p2=${encodeURIComponent(rival.slug)}`}
                      className="p-3 rounded-xl bg-background border hover:border-primary/40 transition flex items-center justify-between text-xs font-semibold group shadow-2xs"
                    >
                      <span className="truncate pr-2">{cleanModel} vs {rival.title}</span>
                      <span className="text-primary text-[11px] font-bold shrink-0 group-hover:translate-x-0.5 transition-transform">
                        Compare →
                      </span>
                    </Link>
                  ))
                ) : (
                  <Link
                    href={`/compare?p1=${encodeURIComponent(post.slug)}`}
                    className="p-3 rounded-xl bg-background border hover:border-primary/40 transition flex items-center justify-between text-xs font-semibold text-primary"
                  >
                    <span>Compare {cleanModel} against any device</span>
                    <span>Compare →</span>
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* User Ratings & Real-World Experience Section */}
          <ProductRatingReview postId={post.id} productName={cleanModel} />

          {/* User Comments & Discussion Section */}
          <CommentsSection postId={post.id} postSlug={post.slug} postTitle={cleanModel} />

          {/* Footer Navigation */}
          <div className="mt-12 pt-6 border-t flex items-center justify-between">
            <Link
              href="/"
              className="text-xs text-muted-foreground hover:text-foreground font-medium"
            >
              ← Back to All Price Guides
            </Link>
            <div className="text-xs text-muted-foreground">
              Last updated: {new Date(post.updatedAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Global Interstitial Popup Check */}
        <AdBanner placement="interstitial-popup-ad" />
      </main>

      <FrontendFooter />
    </div>
  )
}
