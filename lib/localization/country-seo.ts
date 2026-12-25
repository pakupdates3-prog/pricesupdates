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

/**
 * hreflang values must be language or language-region codes (a bare country code like "pk" is invalid),
 * so every country is declared as English for that region, e.g. en-PK.
 */
export const hreflangFor = (countryCode: string) => `en-${countryCode.toUpperCase()}`

export function getCountryMetadata(countryCodeOrSlug: string, opts?: { canonicalPath?: string }): Metadata {
  const country = findCountryBySlug(countryCodeOrSlug)
  const appName = 'Pricesupdates'
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  if (!country) {
    return {
      title: `${appName} — Prices Updates`,
      description: `Daily updated mobile phone, laptop, solar panel, and retail prices worldwide with official taxes and currency conversion.`,
    }
  }

  const cName = country.name
  const cur = country.currency
  const codeLower = country.code.toLowerCase()

  const isUs = country.code === 'US'
  const title = isUs
    ? 'Mobile Phone Price in USA (USD) — Updated Daily'
    : `Daily Updated Mobile Price in ${cName} (${cur})`
  const description = isUs
    ? 'Mobile phone price in USA, updated daily: smart phone and Android phone prices including 5G, unlocked and Samsung models, with full specifications.'
    : `${appName} – Daily Updated Mobile Price in ${cName} – Find Latest Prices of iPhone, Samsung, Xiaomi, Oppo, Vivo, Realme, Infinix, Tecno and others.`

  const usKeywords = [
    'mobile phone price in usa',
    'android phone price in usa',
    'smart phone price in usa',
    'android phone cost in usa',
    '5g android phone price in usa',
    'samsung android phone price in usa',
    'best android phone price in usa',
    'unlocked android phone price in usa',
    'android oppo phone price in usa',
    'android 5g oppo phone price in usa',
    'android 4g oppo phone price in usa',
  ]

  const keywords = isUs ? usKeywords : [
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
    languages[hreflangFor(c.code)] = `${siteUrl}/${c.code.toLowerCase()}`
  })
  languages['x-default'] = `${siteUrl}/`

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: opts?.canonicalPath !== undefined ? `${siteUrl}${opts.canonicalPath}` : `${siteUrl}/${codeLower}`,
      languages,
    },
    openGraph: {
      title,
      description,
      url: opts?.canonicalPath !== undefined ? `${siteUrl}${opts.canonicalPath}` : `${siteUrl}/${codeLower}`,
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
