'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Globe2,
  Search,
  Sparkles,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  ShieldCheck,
  X,
  Layers,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface CountryDirectoryItem {
  code: string
  name: string
  currency: string
  symbol: string
  flag: string
  region: 'asia' | 'africa' | 'europe' | 'americas' | 'oceania'
  taxNote: string
}

const GLOBAL_COUNTRIES_INDEX: CountryDirectoryItem[] = [
  // Asia & Middle East
  { code: 'PK', name: 'Pakistan', currency: 'PKR', symbol: 'PKR', flag: '🇵🇰', region: 'asia', taxNote: 'PTA Approved Official Retail' },
  { code: 'ID', name: 'Indonesia', currency: 'IDR', symbol: 'Rp', flag: '🇮🇩', region: 'asia', taxNote: 'Official Retail (11% PPN Included)' },
  { code: 'IN', name: 'India', currency: 'INR', symbol: '₹', flag: '🇮🇳', region: 'asia', taxNote: 'Official Retail (18% GST Included)' },
  { code: 'AE', name: 'UAE Dubai', currency: 'AED', symbol: 'AED', flag: '🇦🇪', region: 'asia', taxNote: 'Official Retail (5% VAT)' },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR', symbol: 'SAR', flag: '🇸🇦', region: 'asia', taxNote: 'Jarir / Authorized Retail (15% VAT)' },
  { code: 'QA', name: 'Qatar', currency: 'QAR', symbol: 'QR', flag: '🇶🇦', region: 'asia', taxNote: 'Official Retail Doha (No VAT)' },
  { code: 'KW', name: 'Kuwait', currency: 'KWD', symbol: 'KD', flag: '🇰🇼', region: 'asia', taxNote: 'Official Retail Kuwait City' },
  { code: 'OM', name: 'Oman', currency: 'OMR', symbol: 'OMR', flag: '🇴🇲', region: 'asia', taxNote: 'Official Retail Muscat (5% VAT)' },
  { code: 'BD', name: 'Bangladesh', currency: 'BDT', symbol: 'Tk', flag: '🇧🇩', region: 'asia', taxNote: 'Official Retail Dhaka (15% VAT)' },
  { code: 'MY', name: 'Malaysia', currency: 'MYR', symbol: 'RM', flag: '🇲🇾', region: 'asia', taxNote: 'Official Retail (10% Sales Tax)' },
  { code: 'SG', name: 'Singapore', currency: 'SGD', symbol: 'S$', flag: '🇸🇬', region: 'asia', taxNote: 'Official Retail Marina Bay (9% GST)' },
  { code: 'JP', name: 'Japan', currency: 'JPY', symbol: '¥', flag: '🇯🇵', region: 'asia', taxNote: 'Official Retail Ginza (10% Tax)' },
  { code: 'CN', name: 'China', currency: 'CNY', symbol: '¥', flag: '🇨🇳', region: 'asia', taxNote: 'Official Domestic Retail (13% VAT)' },
  { code: 'KR', name: 'South Korea', currency: 'KRW', symbol: '₩', flag: '🇰🇷', region: 'asia', taxNote: 'Official Retail Gangnam (10% VAT)' },
  { code: 'TH', name: 'Thailand', currency: 'THB', symbol: '฿', flag: '🇹🇭', region: 'asia', taxNote: 'Official Retail Iconsiam (7% VAT)' },
  { code: 'VN', name: 'Vietnam', currency: 'VND', symbol: 'VND', flag: '🇻🇳', region: 'asia', taxNote: 'Official Authorized Retail (10% VAT)' },
  { code: 'PH', name: 'Philippines', currency: 'PHP', symbol: '₱', flag: '🇵🇭', region: 'asia', taxNote: 'Official Retail (12% VAT)' },
  { code: 'HK', name: 'Hong Kong', currency: 'HKD', symbol: 'HK$', flag: '🇭🇰', region: 'asia', taxNote: 'Official Retail (Tax Free)' },
  { code: 'TW', name: 'Taiwan', currency: 'TWD', symbol: 'NT$', flag: '🇹🇼', region: 'asia', taxNote: 'Official Retail Taipei (5% Tax)' },
  { code: 'TR', name: 'Turkey', currency: 'TRY', symbol: '₺', flag: '🇹🇷', region: 'asia', taxNote: 'Official Retail (KDV & ÖTV Included)' },
  { code: 'LK', name: 'Sri Lanka', currency: 'LKR', symbol: 'Rs', flag: '🇱🇰', region: 'asia', taxNote: 'Official Retail Colombo' },
  { code: 'NP', name: 'Nepal', currency: 'NPR', symbol: 'Rs', flag: '🇳🇵', region: 'asia', taxNote: 'Official Retail Kathmandu (13% VAT)' },
  { code: 'BH', name: 'Bahrain', currency: 'BHD', symbol: 'BD', flag: '🇧🇭', region: 'asia', taxNote: 'Official Retail Manama (10% VAT)' },
  { code: 'JO', name: 'Jordan', currency: 'JOD', symbol: 'JD', flag: '🇯🇴', region: 'asia', taxNote: 'Official Retail Amman (16% GST)' },
  { code: 'UZ', name: 'Uzbekistan', currency: 'UZS', symbol: 'UZS', flag: '🇺🇿', region: 'asia', taxNote: 'Official Retail Tashkent' },
  { code: 'LB', name: 'Lebanon', currency: 'USD', symbol: '$', flag: '🇱🇧', region: 'asia', taxNote: 'Official Retail Beirut' },

  // Africa
  { code: 'GH', name: 'Ghana', currency: 'GHS', symbol: 'GH₵', flag: '🇬🇭', region: 'africa', taxNote: 'Official Retail Accra (15% VAT)' },
  { code: 'NG', name: 'Nigeria', currency: 'NGN', symbol: '₦', flag: '🇳🇬', region: 'africa', taxNote: 'Official Retail Lagos (7.5% VAT)' },
  { code: 'EG', name: 'Egypt', currency: 'EGP', symbol: 'E£', flag: '🇪🇬', region: 'africa', taxNote: 'Official Retail Cairo (14% VAT)' },
  { code: 'ZA', name: 'South Africa', currency: 'ZAR', symbol: 'R', flag: '🇿🇦', region: 'africa', taxNote: 'Official Retail (15% VAT)' },
  { code: 'KE', name: 'Kenya', currency: 'KES', symbol: 'KSh', flag: '🇰🇪', region: 'africa', taxNote: 'Official Retail Nairobi (16% VAT)' },
  { code: 'MA', name: 'Morocco', currency: 'MAD', symbol: 'DH', flag: '🇲🇦', region: 'africa', taxNote: 'Official Retail Casablanca (20% VAT)' },
  { code: 'TZ', name: 'Tanzania', currency: 'TZS', symbol: 'TSh', flag: '🇹🇿', region: 'africa', taxNote: 'Official Retail Dar es Salaam' },
  { code: 'UG', name: 'Uganda', currency: 'UGX', symbol: 'USh', flag: '🇺🇬', region: 'africa', taxNote: 'Official Retail Kampala (18% VAT)' },
  { code: 'TN', name: 'Tunisia', currency: 'TND', symbol: 'DT', flag: '🇹🇳', region: 'africa', taxNote: 'Official Retail Tunis (19% VAT)' },
  { code: 'LY', name: 'Libya', currency: 'LYD', symbol: 'LD', flag: '🇱🇾', region: 'africa', taxNote: 'Official Retail Tripoli' },
  { code: 'DZ', name: 'Algeria', currency: 'DZD', symbol: 'DA', flag: '🇩🇿', region: 'africa', taxNote: 'Official Retail Algiers' },

  // Europe
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', symbol: '£', flag: '🇬🇧', region: 'europe', taxNote: 'Official Retail London (20% VAT)' },
  { code: 'DE', name: 'Germany', currency: 'EUR', symbol: '€', flag: '🇩🇪', region: 'europe', taxNote: 'Official Retail (19% German VAT)' },
  { code: 'FR', name: 'France', currency: 'EUR', symbol: '€', flag: '🇫🇷', region: 'europe', taxNote: 'Official Retail Paris (20% VAT)' },
  { code: 'ES', name: 'Spain', currency: 'EUR', symbol: '€', flag: '🇪🇸', region: 'europe', taxNote: 'Official Retail Madrid (21% IVA)' },
  { code: 'IT', name: 'Italy', currency: 'EUR', symbol: '€', flag: '🇮🇹', region: 'europe', taxNote: 'Official Retail Rome (22% IVA)' },
  { code: 'NL', name: 'Netherlands', currency: 'EUR', symbol: '€', flag: '🇳🇱', region: 'europe', taxNote: 'Official Retail Amsterdam (21% BTW)' },
  { code: 'PL', name: 'Poland', currency: 'PLN', symbol: 'zł', flag: '🇵🇱', region: 'europe', taxNote: 'Official Retail Warsaw (23% VAT)' },
  { code: 'PT', name: 'Portugal', currency: 'EUR', symbol: '€', flag: '🇵🇹', region: 'europe', taxNote: 'Official Retail Lisbon (23% IVA)' },
  { code: 'SE', name: 'Sweden', currency: 'SEK', symbol: 'kr', flag: '🇸🇪', region: 'europe', taxNote: 'Official Retail Stockholm (25% MOMS)' },
  { code: 'CH', name: 'Switzerland', currency: 'CHF', symbol: 'CHF', flag: '🇨🇭', region: 'europe', taxNote: 'Official Retail Zurich (8.1% MWST)' },
  { code: 'NO', name: 'Norway', currency: 'NOK', symbol: 'kr', flag: '🇳🇴', region: 'europe', taxNote: 'Official Retail Oslo (25% MVA)' },
  { code: 'RO', name: 'Romania', currency: 'RON', symbol: 'lei', flag: '🇷🇴', region: 'europe', taxNote: 'Official Retail Bucharest (19% TVA)' },
  { code: 'AT', name: 'Austria', currency: 'EUR', symbol: '€', flag: '🇦🇹', region: 'europe', taxNote: 'Official Retail Vienna (20% USt)' },
  { code: 'BE', name: 'Belgium', currency: 'EUR', symbol: '€', flag: '🇧🇪', region: 'europe', taxNote: 'Official Retail Brussels (21% TVA)' },
  { code: 'HR', name: 'Croatia', currency: 'EUR', symbol: '€', flag: '🇭🇷', region: 'europe', taxNote: 'Official Retail Zagreb (25% PDV)' },
  { code: 'CY', name: 'Cyprus', currency: 'EUR', symbol: '€', flag: '🇨🇾', region: 'europe', taxNote: 'Official Retail Nicosia (19% VAT)' },
  { code: 'DK', name: 'Denmark', currency: 'DKK', symbol: 'kr', flag: '🇩🇰', region: 'europe', taxNote: 'Official Retail Copenhagen (25% Moms)' },
  { code: 'EE', name: 'Estonia', currency: 'EUR', symbol: '€', flag: '🇪🇪', region: 'europe', taxNote: 'Official Retail Tallinn (22% KM)' },
  { code: 'FI', name: 'Finland', currency: 'EUR', symbol: '€', flag: '🇫🇮', region: 'europe', taxNote: 'Official Retail Helsinki (25.5% ALV)' },
  { code: 'HU', name: 'Hungary', currency: 'HUF', symbol: 'Ft', flag: '🇭🇺', region: 'europe', taxNote: 'Official Retail Budapest (27% ÁFA)' },
  { code: 'IE', name: 'Ireland', currency: 'EUR', symbol: '€', flag: '🇮🇪', region: 'europe', taxNote: 'Official Retail Dublin (23% VAT)' },
  { code: 'MD', name: 'Moldova', currency: 'MDL', symbol: 'MDL', flag: '🇲🇩', region: 'europe', taxNote: 'Official Retail Chisinau (20% TVA)' },
  { code: 'RS', name: 'Serbia', currency: 'RSD', symbol: 'din', flag: '🇷🇸', region: 'europe', taxNote: 'Official Retail Belgrade (20% PDV)' },
  { code: 'SK', name: 'Slovakia', currency: 'EUR', symbol: '€', flag: '🇸🇰', region: 'europe', taxNote: 'Official Retail Bratislava (20% DPH)' },
  { code: 'UA', name: 'Ukraine', currency: 'UAH', symbol: '₴', flag: '🇺🇦', region: 'europe', taxNote: 'Official Retail Kyiv (20% VAT)' },
  { code: 'RU', name: 'Russia', currency: 'RUB', symbol: '₽', flag: '🇷🇺', region: 'europe', taxNote: 'Official Retail Moscow (20% VAT)' },

  // Americas
  { code: 'US', name: 'USA', currency: 'USD', symbol: '$', flag: '🇺🇸', region: 'americas', taxNote: 'Official MSRP (Excl. State Tax)' },
  { code: 'CA', name: 'Canada', currency: 'CAD', symbol: 'C$', flag: '🇨🇦', region: 'americas', taxNote: 'Official MSRP (Excl. Provincial Tax)' },
  { code: 'MX', name: 'Mexico', currency: 'MXN', symbol: '$', flag: '🇲🇽', region: 'americas', taxNote: 'Official Retail (16% IVA Included)' },
  { code: 'BR', name: 'Brazil', currency: 'BRL', symbol: 'R$', flag: '🇧🇷', region: 'americas', taxNote: 'Official Retail (ICMS Included)' },
  { code: 'AR', name: 'Argentina', currency: 'ARS', symbol: '$', flag: '🇦🇷', region: 'americas', taxNote: 'Official Retail Buenos Aires (21% IVA)' },
  { code: 'CO', name: 'Colombia', currency: 'COP', symbol: '$', flag: '🇨🇴', region: 'americas', taxNote: 'Official Retail Bogota (19% IVA)' },
  { code: 'CL', name: 'Chile', currency: 'CLP', symbol: '$', flag: '🇨🇱', region: 'americas', taxNote: 'Official Retail Santiago (19% IVA)' },
  { code: 'PE', name: 'Peru', currency: 'PEN', symbol: 'S/', flag: '🇵🇪', region: 'americas', taxNote: 'Official Retail Lima (18% IGV)' },

  // Oceania
  { code: 'AU', name: 'Australia', currency: 'AUD', symbol: 'A$', flag: '🇦🇺', region: 'oceania', taxNote: 'Official Retail Sydney (10% GST)' },
  { code: 'NZ', name: 'New Zealand', currency: 'NZD', symbol: 'NZ$', flag: '🇳🇿', region: 'oceania', taxNote: 'Official Retail Auckland (15% GST)' },
]

export function CountriesDirectoryClient() {
  const router = useRouter()
  const [search, setSearch] = React.useState('')
  const [selectedRegion, setSelectedRegion] = React.useState<'all' | 'asia' | 'africa' | 'europe' | 'americas' | 'oceania'>('all')

  const query = search.trim().toLowerCase()

  const filtered = React.useMemo(() => {
    return GLOBAL_COUNTRIES_INDEX.filter((c) => {
      // Region filter
      if (selectedRegion !== 'all' && c.region !== selectedRegion) return false

      // Search filter
      if (!query) return true
      return (
        c.name.toLowerCase().includes(query) ||
        c.code.toLowerCase().includes(query) ||
        c.currency.toLowerCase().includes(query) ||
        c.symbol.toLowerCase().includes(query)
      )
    })
  }, [query, selectedRegion])

  const handleSelectCountry = (code: string) => {
    const iso = code.toUpperCase()
    // Set cookie client-side
    document.cookie = `user_country=${iso}; path=/; max-age=31536000; SameSite=Lax`
    // Redirect to home or mobile category with country query
    router.push(`/?country=${code.toLowerCase()}`)
  }

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="rounded-3xl border border-border/80 bg-gradient-to-br from-card via-card to-muted/30 p-6 sm:p-10 shadow-sm space-y-6 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold">
          <Globe2 className="h-3.5 w-3.5" />
          <span>Global Multi-Market Directory (Mobile57 Pattern)</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-foreground">
          Mobile Phone &amp; Product Prices by Country
        </h1>

        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto">
          Select any of the <strong>50+ Worldwide Countries</strong> below to view localized smartphone rates, official PTA / VAT tax structures, and live specifications in that country&apos;s local currency.
        </p>

        {/* Search Bar */}
        <div className="relative max-w-xl mx-auto pt-2">
          <div className="relative flex items-center">
            <Search className="absolute left-4 h-5 w-5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search country name, ISO code or currency (e.g. Ghana, Indonesia, PK, AED, GHS)..."
              className="w-full pl-12 pr-12 py-3.5 rounded-2xl border-2 border-border bg-background text-sm font-medium placeholder:text-muted-foreground shadow-sm focus:outline-hidden focus:border-primary focus:ring-4 focus:ring-primary/15 transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3.5 p-1 rounded-full text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {search && (
            <div className="mt-2 text-xs text-muted-foreground">
              Showing <strong>{filtered.length}</strong> matching countries for &quot;{search}&quot;
            </div>
          )}
        </div>
      </div>

      {/* Region Filter Tabs */}
      <div className="flex items-center justify-between gap-3 border-b border-border pb-3 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 shrink-0">
          {[
            { key: 'all', label: `All Countries (${GLOBAL_COUNTRIES_INDEX.length})` },
            { key: 'asia', label: 'Asia & Middle East' },
            { key: 'africa', label: 'Africa' },
            { key: 'europe', label: 'Europe' },
            { key: 'americas', label: 'Americas' },
            { key: 'oceania', label: 'Oceania' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSelectedRegion(tab.key as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedRegion === tab.key
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-muted-foreground font-mono shrink-0 hidden sm:inline">
          Showing {filtered.length} countries
        </span>
      </div>

      {/* High-Density Country Cards Grid (Mobile57 / PhoneAqua layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {filtered.map((c) => (
          <button
            key={c.code}
            type="button"
            onClick={() => handleSelectCountry(c.code)}
            className="p-3.5 rounded-2xl border border-border/80 bg-card hover:bg-muted/40 hover:border-primary/60 hover:shadow-md transition-all duration-200 text-left flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-2xl shrink-0 group-hover:scale-110 transition-transform">
                {c.flag}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-foreground group-hover:text-primary transition-colors truncate">
                  {c.name} <span className="text-muted-foreground font-mono">({c.code})</span>
                </div>
                <div className="text-[11px] text-muted-foreground font-mono truncate">
                  {c.currency} ({c.symbol})
                </div>
              </div>
            </div>

            <div className="p-1.5 rounded-lg bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
              <ArrowRight className="h-3 w-3" />
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 rounded-2xl border bg-card/60 space-y-3">
          <p className="text-sm font-semibold">No countries found matching &quot;{search}&quot;</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch('')
              setSelectedRegion('all')
            }}
            className="text-xs font-semibold"
          >
            Clear Search
          </Button>
        </div>
      )}
    </div>
  )
}
