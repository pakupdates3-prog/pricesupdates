import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BASE, getPricePages } from '@/lib/price/pakistan-pages'
import { PakistanPriceView } from '@/components/price-pages/pakistan-price-view'

export const dynamic = 'force-dynamic'

interface Props { params: { page: string } }

async function find(slug: string) {
  const data = await getPricePages()
  const page = [...data.ranges, ...data.brands].find((p) => p.slug === slug)
  return page ? { ...data, page, isRange: data.ranges.includes(page) } : null
}

const introOf = (label: string, isRange: boolean, n: number) => {
  const count = n ? `${n} ${n === 1 ? 'phone' : 'phones'}` : 'Phones'
  return isRange
    ? `${count} priced from ${label} in Pakistan, lowest price first. Open a phone for its full specifications.`
    : `${count} from ${label} with the current price in Pakistani rupees, lowest price first. Open a phone for its full specifications.`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await find(params.page)
  if (!f) return { title: 'Page Not Found | Pricesupdates', robots: { index: false } }
  const url = `${BASE}/${f.page.slug}`
  const description = introOf(f.page.label, f.isRange, f.page.phones.length)
  return {
    title: `${f.page.keyword} | Pricesupdates`,
    description,
    robots: { index: f.page.indexable, follow: true },
    alternates: { canonical: url },
    openGraph: { title: f.page.keyword, description, url, type: 'website' },
  }
}

export default async function Page({ params }: Props) {
  const f = await find(params.page)
  if (!f) notFound()
  return (
    <PakistanPriceView
      heading={f.page.keyword}
      intro={introOf(f.page.label, f.isRange, f.page.phones.length)}
      phones={f.page.phones} ranges={f.ranges} brands={f.brands} current={f.page.slug} path={`${BASE}/${f.page.slug}`}
    />
  )
}
