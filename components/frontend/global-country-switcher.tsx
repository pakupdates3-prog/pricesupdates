'use client'

import * as React from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Globe2, ChevronDown, Search, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { COUNTRIES_LIST } from '@/lib/localization/country-context'

interface GlobalCountrySwitcherProps {
  currentCountryCode: string
  currentCountryName: string
  currentFlag: string
  currentCurrency: string
  currentSymbol: string
  currentLocalPrice?: string
  postSlug?: string
  /** open the chosen country's own home page (/pk, /in): for pages whose address already is one country */
  toCountryHome?: boolean
  pricesByCountry?: Record<string, string> // Map of ISO -> Formatted Price e.g. { ID: 'Rp 19,200,000', PK: 'PKR 249,999' }
}

export function GlobalCountrySwitcher({
  currentCountryCode,
  currentCountryName,
  currentFlag,
  currentCurrency,
  currentSymbol,
  currentLocalPrice,
  postSlug,
  toCountryHome = false,
  pricesByCountry = {},
}: GlobalCountrySwitcherProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')

  const activeIso = (currentCountryCode || 'PK').toUpperCase()

  const filteredCountries = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return COUNTRIES_LIST
    return COUNTRIES_LIST.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.currency.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    )
  }, [search])

  const handleSelectCountry = (isoCode: string) => {
    const code = isoCode.toLowerCase()

    // 1. Set cookie for persistence (365 days)
    document.cookie = `user_country=${isoCode.toUpperCase()}; path=/; max-age=31536000; SameSite=Lax`

    if (toCountryHome) {
      setOpen(false)
      router.push(`/${code}`)
      return
    }

    // 2. Build target URL with ?country=XX
    const currentParams = new URLSearchParams(searchParams ? searchParams.toString() : '')
    currentParams.set('country', code)

    setOpen(false)
    router.push(`${pathname}?${currentParams.toString()}`)
  }

  return (
    <>
      {/* Top Prominent Bar (Mobile57 Style) */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/5 via-card to-muted/20 shadow-xs">
        <div className="flex items-center space-x-2.5">
          <span className="text-xl sm:text-2xl">{currentFlag}</span>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
              <Globe2 className="h-3.5 w-3.5 text-primary" />
              <span>Viewing Market Price for:</span>
            </div>
            <div className="text-sm font-extrabold text-foreground flex items-center gap-2">
              <span>{currentCountryName}</span>
              <Badge variant="outline" className="text-[10px] font-mono font-bold bg-primary/10 text-primary border-primary/30">
                {currentCurrency} ({currentSymbol})
              </Badge>
              {currentLocalPrice && (
                <span className="hidden sm:inline-block text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  • {currentLocalPrice}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Global Change Trigger Button */}
        <Button
          type="button"
          size="sm"
          onClick={() => setOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs h-9 px-4 rounded-xl shadow-xs flex items-center gap-2"
        >
          <Globe2 className="h-3.5 w-3.5" />
          <span>Global Change</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-80" />
        </Button>
      </div>

      {/* Country Selection Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="p-5 pb-3 border-b bg-card">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-primary" />
                <span>Select Country &amp; Worldwide Rates</span>
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground pt-1">
              Prices, taxes, and specifications adapt automatically to the selected country&apos;s local currency.
            </DialogDescription>

            {/* Quick Search Input */}
            <div className="relative mt-3">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search country (e.g. Indonesia, UAE, Pakistan, USA, India)..."
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-input bg-background focus:outline-hidden focus:ring-2 focus:ring-primary/40 font-medium"
                autoFocus
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </DialogHeader>

          {/* Countries Grid */}
          <div className="p-4 overflow-y-auto max-h-[55vh] space-y-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredCountries.map((c) => {
                const isSelected = c.code.toUpperCase() === activeIso
                const localPrice = pricesByCountry[c.code.toUpperCase()]

                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectCountry(c.code)}
                    className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2.5 ${
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-xs ring-1 ring-primary/30'
                        : 'border-border/70 hover:border-primary/40 hover:bg-muted/40 bg-card'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl shrink-0">{c.flag}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-foreground truncate flex items-center gap-1.5">
                          <span>{c.name}</span>
                          {isSelected && (
                            <Badge className="bg-primary text-primary-foreground text-[9px] px-1.5 py-0">
                              Active
                            </Badge>
                          )}
                        </div>
                        <div className="text-[11px] text-muted-foreground font-mono">
                          {c.currency}
                          {localPrice && (
                            <span className="text-primary font-bold ml-1.5">
                              • {localPrice}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="h-4 w-4 text-primary shrink-0 stroke-[2.5]" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-3.5 bg-muted/30 border-t text-[11px] text-muted-foreground flex items-center justify-between px-5">
            <span>Rates auto-converted based on live global interbank exchange tariffs.</span>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
