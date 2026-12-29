import type { Metadata } from 'next'
import { cookies, headers } from 'next/headers'
import { HomePageView } from '@/components/frontend/home-page-view'
import { getCountryMetadata } from '@/lib/localization/country-seo'

export const dynamic = 'force-dynamic'

interface HomePageProps {
  searchParams?: {
    country?: string
    preview?: string
  }
}

export async function generateMetadata({ searchParams }: HomePageProps): Promise<Metadata> {
  const cookieStore = cookies()
  const headerStore = headers()
  const countryCode = (
    searchParams?.country ||
    cookieStore.get('user_country')?.value ||
    headerStore.get('x-user-country') ||
    'PK'
  ).toUpperCase()

  // The home page at "/" is one URL whatever the visitor's country, so it is its own canonical (and the x-default).
  return getCountryMetadata(countryCode, { canonicalPath: '/' })
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const cookieStore = cookies()
  const headerStore = headers()
  const countryCode = (
    searchParams?.country ||
    cookieStore.get('user_country')?.value ||
    headerStore.get('x-user-country') ||
    'PK'
  ).toUpperCase()

  // drafts can be looked at only on the developer's own computer, never on the live site
  const previewDrafts = process.env.NODE_ENV === 'development' && searchParams?.preview === 'drafts'

  return <HomePageView countryCode={countryCode} previewDrafts={previewDrafts} />
}
