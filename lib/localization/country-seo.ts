import type { Metadata } from 'next'
import { COUNTRIES_LIST } from '@/lib/localization/country-context'

export function findCountryBySlug(slug: string) {
  if (!slug) return null
  const code = slug.toUpperCase()
  if (code === 'UK') return COUNTRIES_LIST.find((c) => c.code === 'GB')
  if (code === 'USA') return COUNTRIES_LIST.find((c) => c.code === 'US')
  if (code === 'UAE') return COUNTRIES_LIST.find((c) => c.code === 'AE')
  return COUNTRIES_LIST.find((c) => c.code === code)
}

export function isCountrySlug(slug: string): boolean {
  return !!findCountryBySlug(slug)
}

export function getCountryMetadata(countryCodeOrSlug: string): Metadata {
  const country = findCountryBySlug(countryCodeOrSlug)
  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'Pricesupdates'
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  if (!country) {
    return {
      title: `${appName} — Global Product Price Intelligence`,
      description: `Daily updated mobile phone, laptop, solar panel, and retail prices worldwide with official taxes and currency conversion.`,
    }
  }

  const cName = country.name
  const cur = country.currency
  const codeLower = country.code.toLowerCase()

  const title = `Daily Updated Mobile Price in ${cName} (${cur})`
  const description = `${appName} – Daily Updated Mobile Price in ${cName} – Find Latest Prices of iPhone, Samsung, Xiaomi, Oppo, Vivo, Realme, Infinix, Tecno and others.`

  const keywords = [
    `iPhone price in ${cName}`,
    `Samsung mobile price in ${cName}`,
    `Oppo mobile price in ${cName}`,
    `Vivo mobile price in ${cName}`,
    `Redmi mobile price in ${cName}`,
    `Realme mobile price in ${cName}`,
    `Infinix mobile price in ${cName}`,
    `Tecno mobile price in ${cName}`,
    `Latest prices`,
    appName,
    `${cName} mobile prices`,
    `${cName} smartphone prices`,
    `${cur} mobile price`,
    `Official price in ${cName}`,
  ]

  // Google International SEO hreflangs for all supported countries
  const languages: Record<string, string> = {}
  COUNTRIES_LIST.forEach((c) => {
    languages[c.code.toLowerCase()] = `${siteUrl}/${c.code.toLowerCase()}`
  })
  languages['x-default'] = `${siteUrl}/`

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: `${siteUrl}/${codeLower}`,
      languages,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/${codeLower}`,
      siteName: appName,
      type: 'website',
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}
