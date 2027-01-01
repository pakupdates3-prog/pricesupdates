import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Toaster } from '@/components/ui/toaster'
import { RecentlyViewedBar } from '@/components/frontend/recently-viewed'
import prisma from '@/lib/db'
import { AdsenseScript } from '@/components/adsense-script'
import { ADSENSE_KEY, adsenseClientId } from '@/lib/adsense'
import { VERIFICATION_ENGINES, CUSTOM_META_KEY, SEO_SETTING_KEYS, safeJson, type MetaTag } from '@/lib/seo-verification'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })

export async function generateMetadata(): Promise<Metadata> {
  let faviconUrl = '/logo-icon.svg'
  const seo: Record<string, string> = {}
  try {
    const rows = await prisma.setting.findMany({
      where: { key: { in: ['site_favicon', ...SEO_SETTING_KEYS] } },
    })
    rows.forEach((r) => (seo[r.key] = r.value))
    if (seo['site_favicon']) faviconUrl = seo['site_favicon']
  } catch {}

  // Search-engine verification tags managed from Admin > SEO Settings
  const verificationOther: Record<string, string> = {}
  for (const e of VERIFICATION_ENGINES) {
    if (seo[e.settingKey]) verificationOther[e.metaName] = seo[e.settingKey]
  }
  for (const t of safeJson<MetaTag[]>(seo[CUSTOM_META_KEY], [])) {
    verificationOther[t.name] = t.content
  }

  const appName = 'Pricesupdates'
  return {
    title: {
      default: seo['seo_site_title'] || `${appName} — Prices Updates`,
      // Pages already end their own titles with "| Pricesupdates"; no second suffix here.
      template: '%s',
    },
    description: seo['seo_default_description'] || 'Prices Updates — product price tracking and publishing platform',
    verification: { other: verificationOther },
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
    icons: {
      icon: faviconUrl,
      shortcut: faviconUrl,
      apple: faviconUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
      siteName: appName,
    },
    twitter: {
      card: 'summary_large_image',
    },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let faviconUrl = '/logo-icon.svg'
  let adsenseClient = ''
  try {
    const rows = await prisma.setting.findMany({ where: { key: { in: ['site_favicon', ADSENSE_KEY] } } })
    faviconUrl = rows.find((r) => r.key === 'site_favicon')?.value || faviconUrl
    adsenseClient = adsenseClientId(rows.find((r) => r.key === ADSENSE_KEY)?.value)
  } catch {}

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href={faviconUrl} />
        <link rel="apple-touch-icon" href={faviconUrl} />
        <AdsenseScript client={adsenseClient} />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          {children}
          <RecentlyViewedBar />
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
