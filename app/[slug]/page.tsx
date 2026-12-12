import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import prisma from '@/lib/db'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { isCountrySlug, getCountryMetadata } from '@/lib/localization/country-seo'
import { HomePageView } from '@/components/frontend/home-page-view'
import { sanitizeHtml } from '@/lib/utils'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: { slug: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  // 1. If slug is a 2-letter country code (e.g. /at, /fr, /gb, /us, /pk)
  if (isCountrySlug(params.slug)) {
    return getCountryMetadata(params.slug)
  }

  // 2. Otherwise check CMS static pages
  const page = await prisma.page.findFirst({
    where: { slug: params.slug, status: 'PUBLISHED' },
  })
  if (!page) {
    if (params.slug === 'about-us') {
      return { title: 'About Us | Pricesupdates', description: 'About Pricesupdates Global Price Intelligence' }
    }
    if (params.slug === 'disclaimer') {
      return { title: 'Price Disclaimer | Pricesupdates', description: 'Price disclaimer and legal notice for market prices' }
    }
    if (params.slug === 'privacy-policy') {
      return { title: 'Privacy Policy | Pricesupdates', description: 'Privacy policy and user data protections' }
    }
    return { title: 'Page Not Found | Pricesupdates' }
  }

  return {
    title: `${page.title} | Pricesupdates`,
    description: `Official ${page.title} page for Pricesupdates Price Intelligence CMS.`,
  }
}

export default async function DynamicStaticPage({ params }: PageProps) {
  // Prevent catching admin or api
  if (params.slug === 'admin' || params.slug === 'api') {
    notFound()
  }

  // 1. Check if slug is a valid Country Landing Page (e.g. /at, /fr, /gb, /us, /pk)
  if (isCountrySlug(params.slug)) {
    return <HomePageView countryCode={params.slug.toUpperCase()} />
  }

  // 2. Check CMS Static Pages from DB
  const page = await prisma.page.findFirst({
    where: { slug: params.slug, status: 'PUBLISHED' },
  })

  // If page not found in DB, provide clean fallback for standard legal pages
  if (!page) {
    if (params.slug === 'about-us') {
      return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
          <FrontendHeader />
          <main className="flex-1 py-12">
            <div className="container mx-auto max-w-3xl px-4 space-y-6">
              <h1 className="text-4xl font-extrabold tracking-tight">About Pricesupdates</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Pricesupdates is a specialized global price intelligence and publishing platform designed to
                track real-time retail and distributor prices for consumer tech, solar systems, home
                appliances, and computing hardware.
              </p>
              <h2 className="text-2xl font-bold tracking-tight">Our Editorial Standard</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Every price guide published on Pricesupdates is grounded in verified vendor evidence, official
                MSRP announcements, and cross-checked against reputable retail platforms.
              </p>
            </div>
          </main>
          <FrontendFooter />
        </div>
      )
    }

    if (params.slug === 'disclaimer') {
      return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
          <FrontendHeader />
          <main className="flex-1 py-12">
            <div className="container mx-auto max-w-3xl px-4 space-y-6">
              <h1 className="text-4xl font-extrabold tracking-tight">Price Disclaimer</h1>
              <div className="rounded-xl border-l-4 border-amber-500 bg-amber-50/70 dark:bg-amber-950/20 p-5 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                <strong>Mandatory Legal Notice:</strong> Prices may go up or down over time due to market
                conditions, availability, seller pricing, taxes, and currency movements. We make every
                effort to keep information updated, but prices may vary from the actual market price. For
                the most accurate current price, we recommend checking with nearby or authorized sellers
                before making a purchase.
              </div>
            </div>
          </main>
          <FrontendFooter />
        </div>
      )
    }

    if (params.slug === 'privacy-policy') {
      return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
          <FrontendHeader />
          <main className="flex-1 py-12">
            <div className="container mx-auto max-w-3xl px-4 space-y-6">
              <h1 className="text-4xl font-extrabold tracking-tight">Privacy Policy</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                We respect your privacy. We collect email addresses solely for verified price alert
                subscriptions under explicit double opt-in consent. We do not sell or trade personal
                information to third parties.
              </p>
            </div>
          </main>
          <FrontendFooter />
        </div>
      )
    }

    // Check if this slug belongs to a post (for /%postname%/ permalinks)
    const post = await prisma.post.findUnique({
      where: { slug: params.slug },
    })

    if (post) {
      redirect(`/posts/${post.slug}`)
    }

    notFound()
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <FrontendHeader />
      <main className="flex-1 py-12">
        <div className="container mx-auto max-w-3xl px-4 space-y-6">
          <h1 className="text-4xl font-extrabold tracking-tight">{page.title}</h1>
          <article
            className="prose dark:prose-invert max-w-none text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.content) }}
          />
        </div>
      </main>
      <FrontendFooter />
    </div>
  )
}
