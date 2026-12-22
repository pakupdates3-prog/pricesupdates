'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import {
  Search, Palette, Menu, X, ChevronDown, ArrowRight, Smartphone, Laptop, Tablet, Tv, Monitor, Camera, Headphones, Headset, Watch,
  Cpu, HardDrive, MemoryStick, Zap, Gamepad2, Armchair, Refrigerator, WashingMachine, AirVent, Microwave, Fan, GlassWater, Sun,
  BatteryCharging, PlugZap, Plug, Car, Bike, CircleDot, Utensils, Hotel, BedDouble, Newspaper, Box, Joystick, PcCase, CircuitBoard,
  Battery, MonitorSmartphone, Scale, Youtube, Facebook, Sparkles, Fuel, Server, type LucideIcon,
} from 'lucide-react'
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

type NavItem = { href: string; label: string; desc?: string }
type NavSection = { heading?: string; items: NavItem[] }
type NavMenu = { label: string; href?: string; sections: NavSection[]; wide?: boolean }

const c = (slug: string, label: string): NavItem => ({ href: '/categories/' + slug, label })

/** Main menus: 4 category menus + Tools & Calculators. Everything not closely related sits under "Others". */
const NAV_MENUS: NavMenu[] = [
  {
    label: 'Electronics',
    href: '/categories/electronics',
    wide: true,
    sections: [
      {
        items: [
          c('mobile-phones', 'Mobile Phones'), c('laptops', 'Laptops'), c('tablets', 'Tablets'),
          c('tvs', 'TVs'), c('monitors', 'Monitors'), c('cameras', 'Cameras'),
          c('headphones', 'Headphones'), c('earbuds', 'Earbuds'), c('smartwatches', 'Smartwatches'),
        ],
      },
    ],
  },
  {
    label: 'Computing & Gaming',
    href: '/categories/computing',
    wide: true,
    sections: [
      {
        heading: 'PC Components',
        items: [
          c('gpu', 'Graphics Cards'), c('cpu', 'Processors'), c('motherboard', 'Motherboards'), c('ram', 'RAM'),
          c('ssd', 'SSD'), c('hdd', 'Hard Drives'), c('psu', 'Power Supplies'), c('pc-cases', 'PC Cases'),
        ],
      },
      {
        heading: 'Gaming',
        items: [
          c('gaming-pc', 'Gaming PCs'), c('gaming-laptop', 'Gaming Laptops'), c('gaming-monitor', 'Gaming Monitors'),
          c('console', 'Consoles'), c('controller', 'Controllers'), c('gaming-chair', 'Gaming Chairs'),
        ],
      },
    ],
  },
  {
    label: 'Home & Power',
    href: '/categories/appliances',
    wide: true,
    sections: [
      {
        heading: 'Appliances',
        items: [
          c('refrigerator', 'Refrigerators'), c('washing-machine', 'Washing Machines'), c('air-conditioner', 'Air Conditioners'),
          c('microwave', 'Microwaves'), c('air-cooler', 'Air Coolers'), c('water-dispenser', 'Water Dispensers'),
        ],
      },
      {
        heading: 'Power & Solar',
        items: [
          c('solar-panel', 'Solar Panels'), c('inverter', 'Inverters'), c('generator', 'Generators'),
          c('ups', 'UPS'), c('battery', 'Batteries'),
        ],
      },
    ],
  },
  {
    label: 'Others',
    wide: true,
    sections: [
      {
        heading: 'Automotive',
        items: [c('cars', 'Cars'), c('bikes', 'Bikes'), c('motorcycles', 'Motorcycles'), c('tyres', 'Tyres'), c('car-batteries', 'Car Batteries')],
      },
      {
        heading: 'Food & Travel',
        items: [
          { href: '/restaurants', label: 'Restaurants & Dining' },
          { href: '/hotels', label: 'Hotels' },
          { href: '/hostels', label: 'Hostels' },
        ],
      },
    ],
  },
]

const TOOL_LINKS: NavItem[] = [
  { href: '/compare', label: 'Compare Products', desc: 'Put two phones or laptops side by side' },
  { href: '/tools/youtube-transcript', label: 'YouTube Transcript Generator', desc: 'Get the text of any YouTube video' },
  { href: '/tools/facebook-transcript', label: 'Facebook Transcript Generator', desc: 'Get the text of any Facebook video' },
]

const ICONS: Record<string, LucideIcon> = {
  'mobile-phones': Smartphone, laptops: Laptop, tablets: Tablet, tvs: Tv, monitors: Monitor, cameras: Camera,
  headphones: Headphones, earbuds: Headset, smartwatches: Watch,
  gpu: MonitorSmartphone, cpu: Cpu, motherboard: CircuitBoard, ram: MemoryStick, ssd: HardDrive, hdd: Server, psu: PlugZap, 'pc-cases': PcCase,
  'gaming-pc': Gamepad2, 'gaming-laptop': Laptop, 'gaming-monitor': Monitor, console: Joystick, controller: Gamepad2, 'gaming-chair': Armchair,
  refrigerator: Refrigerator, 'washing-machine': WashingMachine, 'air-conditioner': AirVent, microwave: Microwave, 'air-cooler': Fan, 'water-dispenser': GlassWater,
  'solar-panel': Sun, inverter: Zap, generator: Fuel, ups: Plug, battery: BatteryCharging,
  cars: Car, bikes: Bike, motorcycles: Bike, tyres: CircleDot, 'car-batteries': Battery,
  restaurants: Utensils, hotels: Hotel, hostels: BedDouble, blog: Newspaper,
}
const iconFor = (href: string): LucideIcon => ICONS[href.split('/').filter(Boolean).pop() || ''] || Box

const BLURBS: Record<string, { text: string; cta: string; href: string }> = {
  Electronics: { text: 'Phones, laptops, TVs and more, with verified prices and full specs.', cta: 'All Electronics', href: '/categories/electronics' },
  'Computing & Gaming': { text: 'PC parts and gaming gear, compared side by side.', cta: 'All Computing', href: '/categories/computing' },
  'Home & Power': { text: 'Appliances, solar and backup power at real market rates.', cta: 'All Home & Power', href: '/categories/appliances' },
  Others: { text: 'Cars, bikes, restaurants, hotels and the latest from our blog.', cta: 'Browse all categories', href: '/categories' },
}

const menuActive = (m: NavMenu, pathname: string) =>
  m.sections.some((sec) => sec.items.some((i) => pathname === i.href || pathname.startsWith(i.href + '/'))) ||
  (!!m.href && (pathname === m.href || pathname.startsWith(m.href + '/')))

/**
 * One dropdown that opens on hover and on click. The panel is plain CSS (absolute, right under its own
 * button), so it never lands anywhere else, whatever browser extensions do to the page.
 */
function NavDropdown({
  label,
  active,
  align = 'left',
  width = 'w-[520px]',
  children,
}: {
  label: string
  active: boolean
  align?: 'left' | 'right'
  width?: string
  children: (close: () => void) => React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const show = () => { if (timer.current) clearTimeout(timer.current); setOpen(true) }
  const hide = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 150) }
  return (
    <div
      className="relative"
      onMouseEnter={show}
      onMouseLeave={hide}
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1 rounded-md px-3 py-2 font-medium transition-colors outline-none ${
          active || open ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
        }`}
      >
        {label}
        <ChevronDown className={`h-3.5 w-3.5 opacity-70 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className={`absolute top-full z-50 pt-2 ${align === 'right' ? 'right-0' : 'left-0'}`}>
          <div className={`${width} max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-xl`}>
            {children(() => setOpen(false))}
          </div>
        </div>
      )}
    </div>
  )
}

export function FrontendHeader() {
  const { theme, setTheme } = useTheme()
  const pathname = usePathname() || '/'
  const isActive = (href: string) =>
    href === '/categories' ? pathname === href : pathname === href || pathname.startsWith(href + '/')
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState('')
  const searchInputRef = React.useRef<HTMLInputElement>(null)
  const [showBlogInMenu, setShowBlogInMenu] = React.useState(true)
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
    // the visitor's country is detected by IP and remembered in a cookie (no manual picker in the header)
    if (!/(?:^|;\s*)user_country=/i.test(document.cookie)) {
      fetch('/api/geo/detect').catch(() => {})
    }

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
          <Link
            href="/"
            aria-current={pathname === '/' ? 'page' : undefined}
            className={`rounded-md px-3 py-2 font-medium transition-colors ${
              pathname === '/' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            }`}
          >
            Home
          </Link>

          {NAV_MENUS.map((m, idx) => (
            <NavDropdown
              key={m.label}
              label={m.label}
              active={menuActive(m, pathname)}
              align={idx >= 2 ? 'right' : 'left'}
              width="w-[680px]"
            >
              {(close) => {
                const b = BLURBS[m.label]
                return (
                  <div className="flex gap-3">
                    <div className="flex w-52 shrink-0 flex-col justify-between rounded-xl bg-gradient-to-br from-blue-600 to-blue-900 p-4 text-white">
                      <div>
                        <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                          <Sparkles className="h-4 w-4" />
                        </span>
                        <p className="text-base font-bold leading-tight">{m.label}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-blue-100">{b?.text}</p>
                      </div>
                      {b && (
                        <Link
                          href={b.href}
                          onClick={close}
                          className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-white hover:underline"
                        >
                          {b.cta} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-2 py-1">
                      {m.sections.map((sec, i) => (
                        <div key={i}>
                          {sec.heading && (
                            <p className="px-2 pb-1 pt-1 text-[11px] font-bold uppercase tracking-wider text-primary">{sec.heading}</p>
                          )}
                          <div className="grid grid-cols-2 gap-0.5">
                            {sec.items.map((it) => {
                              const Icon = iconFor(it.href)
                              return (
                                <Link
                                  key={it.href}
                                  href={it.href}
                                  onClick={close}
                                  className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-primary/10"
                                >
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-950/50 dark:text-blue-300">
                                    <Icon className="h-4 w-4" />
                                  </span>
                                  <span className="truncate">{it.label}</span>
                                </Link>
                              )
                            })}
                            {m.label === 'Others' && showBlogInMenu && i === m.sections.length - 1 && (
                              <Link
                                href="/blog"
                                onClick={close}
                                className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-primary/10"
                              >
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-950/50 dark:text-blue-300">
                                  <Newspaper className="h-4 w-4" />
                                </span>
                                <span className="truncate">Blog</span>
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              }}
            </NavDropdown>
          ))}

          <NavDropdown label="Tools & Calculators" active={isActive('/tools') || isActive('/compare')} align="right" width="w-80">
            {(close) => (
              <>
                {TOOL_LINKS.map((t) => (
                  <Link key={t.href} href={t.href} onClick={close} className="group flex items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-primary/10">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-950/50 dark:text-blue-300">
                      {t.href === '/compare' ? <Scale className="h-4 w-4" /> : t.href.includes('youtube') ? <Youtube className="h-4 w-4" /> : <Facebook className="h-4 w-4" />}
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-foreground">{t.label}</span>
                      {t.desc && <span className="text-xs text-muted-foreground">{t.desc}</span>}
                    </span>
                  </Link>
                ))}
                <div className="my-1.5 border-t border-border" />
                <Link href="/tools" onClick={close} className="block rounded-md px-3 py-2 text-sm font-medium text-primary hover:bg-muted">
                  View all tools →
                </Link>
              </>
            )}
          </NavDropdown>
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
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-md px-3 py-2.5 font-medium ${pathname === '/' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'}`}
            >
              Home
            </Link>

            {NAV_MENUS.map((m) => (
              <details key={m.label} className="group" open={menuActive(m, pathname)}>
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-2.5 font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground">
                  {m.label}
                  <ChevronDown className="h-4 w-4 opacity-70 transition-transform group-open:rotate-180" />
                </summary>
                <div className="pb-2 pl-3">
                  {m.sections.map((sec, i) => (
                    <div key={i}>
                      {sec.heading && (
                        <p className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-primary">{sec.heading}</p>
                      )}
                      {sec.items.map((it) => (
                        <Link
                          key={it.href}
                          href={it.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        >
                          {it.label}
                        </Link>
                      ))}
                    </div>
                  ))}
                  {m.href && (
                    <Link href={m.href} onClick={() => setMobileMenuOpen(false)} className="block rounded-md px-3 py-2 font-medium text-primary">
                      View all {m.label} →
                    </Link>
                  )}
                  {m.label === 'Others' && showBlogInMenu && (
                    <Link href="/blog" onClick={() => setMobileMenuOpen(false)} className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-muted/60 hover:text-foreground">
                      Blog
                    </Link>
                  )}
                </div>
              </details>
            ))}

            <details className="group" open={isActive('/tools') || isActive('/compare')}>
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-2.5 font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground">
                Tools &amp; Calculators
                <ChevronDown className="h-4 w-4 opacity-70 transition-transform group-open:rotate-180" />
              </summary>
              <div className="pb-2 pl-3">
                {TOOL_LINKS.map((t) => (
                  <Link
                    key={t.href}
                    href={t.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  >
                    {t.label}
                  </Link>
                ))}
                <Link href="/tools" onClick={() => setMobileMenuOpen(false)} className="block rounded-md px-3 py-2 font-medium text-primary">
                  View all tools →
                </Link>
              </div>
            </details>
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
