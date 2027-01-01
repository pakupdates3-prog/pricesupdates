import type { Metadata } from 'next'
import { BASE, MIN_PHONES, getPricePages } from '@/lib/price/pakistan-pages'
import { PakistanPriceView } from '@/components/price-pages/pakistan-price-view'

export const dynamic = 'force-dynamic'

const heading = () => `All Mobile Price in Pakistan ${new Date().getFullYear()}`

export async function generateMetadata(): Promise<Metadata> {
  const { all } = await getPricePages()
  const description = `All mobile price in Pakistan ${new Date().getFullYear()}: phones with their price in rupees, by price range and by brand.`
  return {
    title: `${heading()} | Pricesupdates`,
    description,
    robots: { index: all.length >= MIN_PHONES, follow: true },
    alternates: { canonical: BASE },
    openGraph: { title: heading(), description, url: BASE, type: 'website' },
  }
}

export default async function Page() {
  const { all, ranges, brands } = await getPricePages()
  return (
    <PakistanPriceView
      heading={heading()}
      intro="Phones with their current price in Pakistani rupees, lowest price first. Choose a price range or a brand below to narrow the list."
      phones={all} ranges={ranges} brands={brands} path={BASE}
    />
  )
}
