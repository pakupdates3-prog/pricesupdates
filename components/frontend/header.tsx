'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Search, Globe, Palette, Menu, X, ChevronDown } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const THEMES = [
  { key: 'modern-price-guide', name: 'Modern Price Guide' },
  { key: 'tech-price', name: 'Tech Price' },
  { key: 'comparison', name: 'Comparison' },
  { key: 'magazine', name: 'Magazine' },
  { key: 'minimal', name: 'Minimal' },
  { key: 'premium-dark', name: 'Premium Dark' },
]

const NAV_LINKS = [
  { href: '/categories', label: 'Categories' },
  { href: '/categories/mobile-phones', label: 'Mobiles' },
  { href: '/categories/laptops', label: 'Laptops' },
  { href: '/restaurants', label: 'Restaurants' },
  { href: '/hotels', label: 'Hotels' },
  { href: '/categories/solar-power', label: 'Solar' },
  { href: '/compare', label: 'Compare' },
]

const TOOL_LINKS = [
  { href: '/tools/youtube-transcript', label: 'YouTube Transcript Generator', desc: 'Get the text of any YouTube video' },
  { href: '/tools/facebook-transcript', label: 'Facebook Transcript Generator', desc: 'Get the text of any Facebook video' },
]

import { COUNTRIES_LIST, MARKETS, getMarketConfig } from '@/lib/localization/country-context'

export function FrontendHeader() {
  const { theme, setTheme } = useTheme()
  const pathname = usePathname() || '/'
  const isActive = (href: string) =>
    href === '/categories' ? pathname === href : pathname === href || pathname.startsWith(href + '/')
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState('')
  const searchInputRef = React.useRef<HTMLInputElement>(null)
  const [selectedCountry, setSelectedCountry] = React.useState(MARKETS.PK)
  const [showBlogInMenu, setShowBlogInMenu] = React.useState(true)
  const [availableCountries, setAvailableCountries] = React.useState(COUNTRIES_LIST)
  const [headerLogo, setHeaderLogo] = React.useState('')
  const [headerLogoHeight, setHeaderLogoHeight] = React.useState('36')

  // Global Ctrl+K / Cmd+K listener
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
      if (e.key === 'Escape') {
        setSearchOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  React.useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50)
    }
  }, [searchOpen])

  React.useEffect(() => {
    // 1. Check user_country cookie
    const match = document.cookie.match(/(?:^|;\s*)user_country=([A-Z]{2})/i)
    if (match && match[1]) {
      const cfg = getMarketConfig(match[1])
      setSelectedCountry(cfg)
    } else {
      // 2. Auto-detect from IP via API
      fetch('/api/geo/detect')
        .then((res) => res.json())
        .then((data) => {
          if (data?.market) {
            setSelectedCountry(data.market)
          }
        })
        .catch(() => {})
    }

    // Load active countries from API
    fetch('/api/countries')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.countries) && data.countries.length > 0) {
          setAvailableCountries(data.countries)
        }
      })
      .catch(() => {})

    // Load settings (blog menu, header logo)
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          if (data.settings.show_blog_in_menu !== undefined) {
            setShowBlogInMenu(data.settings.show_blog_in_menu !== 'false')
          }
          if (data.settings.header_logo) {
            setHeaderLogo(data.settings.header_logo)
          }
          if (data.settings.header_logo_height) {
            setHeaderLogoHeight(data.settings.header_logo_height)
          }
        }
      })
      .catch(() => {})
  }, [])

  const handleCountryChange = async (code: string) => {
    try {
      // Write cookie client-side immediately
      document.cookie = `user_country=${code}; path=/; max-age=31536000; SameSite=Lax`

      // Also sync server cookie via POST
      await fetch('/api/geo/detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ countryCode: code }),
      })

      // Update state
      const targetMarket = getMarketConfig(code)
      setSelectedCountry(targetMarket)

      // Reload so all server components (H1, pricing, sidebar) re-render immediately
      window.location.reload()
    } catch {
      window.location.reload()
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-2.5">
          {headerLogo ? (
            <img
              src={headerLogo}
              alt="Site Logo"
              style={{ maxHeight: `${headerLogoHeight || 36}px` }}
              className="w-auto object-contain transition-transform hover:scale-105"
            />
          ) : (
            <>
              <Logo size={38} tagline="Global Price Intelligence" />
            </>
          )}
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden xl:flex items-center gap-1 text-sm" aria-label="Main">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={`rounded-md px-3 py-2 font-medium transition-colors ${
                isActive(l.href)
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
              }`}
            >
              {l.label}
            </Link>
          ))}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={`inline-flex items-center gap-1 rounded-md px-3 py-2 font-medium transition-colors outline-none ${
                  isActive('/tools')
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                }`}
              >
                Tools
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72 p-1.5">
              {TOOL_LINKS.map((t) => (
                <DropdownMenuItem key={t.href} asChild className="cursor-pointer rounded-md px-3 py-2">
                  <Link href={t.href} className="flex w-full flex-col !items-start gap-0.5 text-left">
                    <span className="text-sm font-medium text-foreground">{t.label}</span>
                    <span className="text-xs text-muted-foreground">{t.desc}</span>
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="cursor-pointer rounded-md px-3 py-2">
                <Link href="/tools" className="text-sm font-medium text-primary">
                  View all tools →
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {showBlogInMenu && (
            <Link
              href="/blog"
              aria-current={isActive('/blog') ? 'page' : undefined}
              className={`rounded-md px-3 py-2 font-medium transition-colors ${
                isActive('/blog')
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
              }`}
            >
              Blog
            </Link>
          )}
        </nav>

        {/* Right Controls: Search, Country, Theme, Admin */}
        <div className="flex items-center space-x-2">
          {/* Quick Search Button */}
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setSearchOpen(true)}
            className="h-8 px-2.5 text-xs flex items-center space-x-1.5 border border-border/60 hover:border-primary/50 text-muted-foreground hover:text-foreground transition-all"
            title="Search Products & Rates (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5 text-primary" />
            <span className="hidden sm:inline text-[11px]">Search...</span>
            <kbd className="hidden lg:inline text-[9px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground font-mono">
              Ctrl+K
            </kbd>
          </Button>

          {/* Country Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="xs" className="h-8 px-2 text-xs flex items-center space-x-1.5 border border-border/60">
                <Globe className="h-3.5 w-3.5 text-blue-500" />
                <span className="font-semibold">{selectedCountry.flag}</span>
                <span className="hidden sm:inline font-medium">{selectedCountry.name}</span>
                <span className="hidden md:inline font-mono text-[10px] text-muted-foreground">({selectedCountry.currency})</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel className="text-xs flex justify-between items-center">
                <span>Select Your Country / Market</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {availableCountries.map((c) => {
                const isSelected = selectedCountry.code === c.code
                return (
                  <DropdownMenuItem
                    key={c.code}
                    onClick={() => handleCountryChange(c.code)}
                    className={`text-xs flex justify-between items-center cursor-pointer py-2 ${
                      isSelected ? 'bg-primary/10 font-bold text-primary' : ''
                    }`}
                  >
                    <span className="flex items-center space-x-2">
                      <span className="text-base">{c.flag}</span>
                      <span>{c.name}</span>
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground font-semibold">
                      {c.currency}
                    </span>
                  </DropdownMenuItem>
                )
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="cursor-pointer text-xs font-bold text-primary py-2">
                <Link href="/countries">
                  🌐 Browse All 50+ Countries →
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* 6 Theme Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="xs" className="h-8 w-8 p-0" title="Switch Theme Template">
                <Palette className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="text-xs">Website Themes (6)</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {THEMES.map((t) => (
                <DropdownMenuItem
                  key={t.key}
                  onClick={() => setTheme(t.key)}
                  className={`text-xs cursor-pointer ${theme === t.key ? 'font-bold text-primary' : ''}`}
                >
                  {t.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Admin shortcut */}
          <Button variant="outline" size="xs" asChild className="hidden sm:inline-flex text-xs h-8">
            <Link href="/admin">CMS Admin</Link>
          </Button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-1.5 text-muted-foreground hover:text-foreground"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-b border-border bg-background px-4 py-3">
          <nav className="flex flex-col text-sm" aria-label="Mobile">
            {[...NAV_LINKS, ...(showBlogInMenu ? [{ href: '/blog', label: 'Blog' }] : [])].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive(l.href) ? 'page' : undefined}
                className={`rounded-md px-3 py-2.5 font-medium ${
                  isActive(l.href) ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                }`}
              >
                {l.label}
              </Link>
            ))}

            <p className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Tools
            </p>
            {TOOL_LINKS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2.5 text-muted-foreground hover:bg-muted/60 hover:text-foreground font-medium"
              >
                {t.label}
              </Link>
            ))}
            <Link
              href="/tools"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2.5 font-medium text-primary"
            >
              View all tools →
            </Link>

            <div className="mt-2 border-t border-border pt-2">
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-md px-3 py-2.5 font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                CMS Admin
              </Link>
            </div>
          </nav>
        </div>
      )}

      {/* Quick Search Modal Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 px-4 animate-in fade-in duration-200"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-card border border-border rounded-2xl shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center space-x-2 text-foreground font-bold text-sm">
                <Search className="h-4 w-4 text-primary" />
                <span>Quick Price &amp; Model Search</span>
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-muted-foreground hover:text-foreground text-xs p-1 rounded-md hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!searchQuery.trim()) return
                setSearchOpen(false)
                window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`
              }}
              className="space-y-3"
            >
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type any model, brand, restaurant or city..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                <span>Press <strong>Enter</strong> to search</span>
                <span>Press <strong>Esc</strong> to close</span>
              </div>

              <div className="pt-2 border-t space-y-2">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                  Popular Searches:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'iPhone 16 Pro',
                    'Samsung S24 Ultra',
                    'MacBook Pro M3',
                    'Karachi Restaurants',
                    'Solar Inverters',
                    'Honda Civic',
                    'Hostels in Lahore',
                  ].map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false)
                        window.location.href = `/search?q=${encodeURIComponent(kw)}`
                      }}
                      className="text-xs px-2.5 py-1 rounded-lg bg-muted/60 hover:bg-primary hover:text-primary-foreground transition-colors border border-border/40"
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  )
}
