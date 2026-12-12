import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Toaster } from '@/components/ui/toaster'
import { RecentlyViewedBar } from '@/components/frontend/recently-viewed'
import prisma from '@/lib/db'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })

export async function generateMetadata(): Promise<Metadata> {
  let faviconUrl = '/logo-icon.svg'
  try {
    const fav = await prisma.setting.findUnique({ where: { key: 'site_favicon' } })
    if (fav?.value) faviconUrl = fav.value
  } catch {}

  return {
    title: {
      default: process.env.NEXT_PUBLIC_APP_NAME ?? 'Price Intelligence CMS',
      template: `%s | ${process.env.NEXT_PUBLIC_APP_NAME ?? 'Price Intelligence CMS'}`,
    },
    description: 'Global product price intelligence and publishing platform',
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
      siteName: process.env.NEXT_PUBLIC_APP_NAME ?? 'Price Intelligence CMS',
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
  try {
    const fav = await prisma.setting.findUnique({ where: { key: 'site_favicon' } })
    if (fav?.value) faviconUrl = fav.value
  } catch {}

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href={faviconUrl} />
        <link rel="apple-touch-icon" href={faviconUrl} />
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
