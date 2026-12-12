import * as React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { AdBanner } from '@/components/frontend/ad-banner'
import { CountriesDirectoryClient } from '@/components/frontend/countries-directory-client'
import { ChevronRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Worldwide Mobile Phone & Product Prices by Country Directory | Pricesupdates',
  description:
    'Browse verified smartphone prices, retail market rates, official taxes (PTA/VAT), and technical specifications across 50+ countries including Pakistan, Indonesia, Ghana, UAE, Saudi Arabia, USA, India, and more.',
  alternates: { canonical: '/countries' },
}

export default function CountriesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <FrontendHeader />

      <main className="flex-1 py-8 sm:py-12">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center text-xs text-muted-foreground space-x-1.5">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-semibold">Worldwide Countries Directory</span>
          </nav>

          <AdBanner placement="header-ad" />

          {/* Interactive Countries Directory Client Component */}
          <CountriesDirectoryClient />

          <AdBanner placement="footer-ad" />
        </div>
      </main>

      <FrontendFooter />
    </div>
  )
}
