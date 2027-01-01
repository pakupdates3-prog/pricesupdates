import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { GlobalCountrySwitcher } from '@/components/frontend/global-country-switcher'
import { jsonLd } from '@/lib/json-ld'
import { BASE, type PricePage, type PricedPhone } from '@/lib/price/pakistan-pages'

const rs = (n: number) => `Rs ${n.toLocaleString('en-US')}`

export function PriceLinks({ title, pages, current }: { title: string; pages: PricePage[]; current?: string }) {
  if (!pages.length) return null
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <Link
            key={p.slug}
            href={`${BASE}/${p.slug}`}
            aria-current={p.slug === current ? 'page' : undefined}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition hover:border-primary hover:text-primary ${p.slug === current ? 'border-primary text-primary' : 'border-border'}`}
          >
            {p.label}
          </Link>
        ))}
      </div>
    </section>
  )
}

export function PakistanPriceView({ heading, intro, phones, ranges, brands, current, path }: {
  heading: string; intro: string; phones: PricedPhone[]; ranges: PricePage[]; brands: PricePage[]; current?: string; path: string
}) {
  const site = (process.env.NEXT_PUBLIC_APP_URL || 'https://pricesupdates.com').replace(/\/$/, '')
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Pakistan', item: `${site}/pk` },
          { '@type': 'ListItem', position: 2, name: 'Mobile Prices', item: `${site}${BASE}` },
          ...(current ? [{ '@type': 'ListItem', position: 3, name: heading, item: `${site}${path}` }] : []),
        ],
      },
      {
        '@type': 'ItemList',
        itemListElement: phones.slice(0, 50).map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: `${site}/posts/${p.slug}?country=pk` })),
      },
    ],
  }
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <FrontendHeader />
      <main className="flex-1 py-8 sm:py-12">
        <div className="container mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <Link href="/pk" className="hover:text-foreground">Pakistan</Link>
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
            {current ? <Link href={BASE} className="hover:text-foreground">Mobile Prices</Link> : <span className="text-foreground">Mobile Prices</span>}
            {current && <><ChevronRight className="h-3 w-3" aria-hidden="true" /><span className="text-foreground">{heading}</span></>}
          </nav>
          <GlobalCountrySwitcher toCountryHome currentCountryCode="PK" currentCountryName="Pakistan" currentFlag="🇵🇰" currentCurrency="PKR" currentSymbol="Rs" />
          <header className="max-w-3xl space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{heading}</h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{intro}</p>
          </header>

          {phones.length ? (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {phones.map((p) => (
                <li key={p.id}>
                  <Link href={`/posts/${p.slug}?country=pk`} className="group block h-full overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/40 hover:shadow-md">
                    <div className="aspect-video bg-muted">
                      {p.image && <img src={p.image} alt={p.title} width={400} height={225} loading="lazy" decoding="async" className="h-full w-full object-contain" />}
                    </div>
                    <div className="space-y-1 p-3">
                      <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-primary">{p.title}</h3>
                      <p className="text-sm font-bold text-primary">{rs(p.price)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              No phone with a confirmed price is listed here yet. See <Link href={BASE} className="font-semibold text-primary hover:underline">all mobile prices in Pakistan</Link>.
            </p>
          )}

          <PriceLinks title="Mobiles by price" pages={ranges} current={current} />
          <PriceLinks title="Mobiles by brand" pages={brands} current={current} />
          <p className="text-xs text-muted-foreground">Prices are in Pakistani rupees and can differ between shops and cities. Please confirm with the seller before you buy.</p>
        </div>
      </main>
      <FrontendFooter />
    </div>
  )
}
