'use client'

import * as React from 'react'
import Link from 'next/link'
import { Send, CheckCircle2 } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/use-toast'

export function FrontendFooter() {
  const { toast } = useToast()
  const [email, setEmail] = React.useState('')
  const [subscribing, setSubscribing] = React.useState(false)
  const [subscribed, setSubscribed] = React.useState(false)
  const [footerLogo, setFooterLogo] = React.useState('')
  const [footerLogoHeight, setFooterLogoHeight] = React.useState('32')

  React.useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          if (data.settings.footer_logo) setFooterLogo(data.settings.footer_logo)
          if (data.settings.footer_logo_height) setFooterLogoHeight(data.settings.footer_logo_height)
        }
      })
      .catch(() => {})
  }, [])

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setSubscribing(true)
    try {
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to subscribe')

      setSubscribed(true)
      toast({
        title: 'Thank you for subscribing!',
        description: data.message || 'You will receive verified price drop alerts.',
        variant: 'success',
      })
      setEmail('')
    } catch (err: any) {
      toast({ title: 'Subscription Error', description: err.message, variant: 'destructive' })
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <footer className="border-t border-border bg-muted/20 text-muted-foreground text-xs">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand info */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center space-x-2">
              {footerLogo ? (
                <img
                  src={footerLogo}
                  alt="Footer Logo"
                  style={{ maxHeight: `${footerLogoHeight || 32}px` }}
                  className="w-auto object-contain"
                />
              ) : (
                <>
                  <Logo size={32} textClassName="text-base" />
                </>
              )}
            </Link>
            <p className="text-xs leading-relaxed">
              Daily price updates, factual product reviews, and real-time market rate tracking
              across 30+ countries.
            </p>
          </div>

          {/* Categories */}
          <div className="space-y-2">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider">Top Categories</h4>
            <ul className="space-y-1.5">
              <li>
                <Link href="/categories/mobile-phones" className="hover:text-foreground transition">
                  Mobile Phones & Smartphones
                </Link>
              </li>
              <li>
                <Link href="/categories/laptops" className="hover:text-foreground transition">
                  Laptops & Ultrabooks
                </Link>
              </li>
              <li>
                <Link href="/categories/solar-power" className="hover:text-foreground transition">
                  Solar Panels & Inverters
                </Link>
              </li>
              <li>
                <Link href="/categories/generators" className="hover:text-foreground transition">
                  Generators & UPS Systems
                </Link>
              </li>
              <li className="pt-1">
                <Link href="/categories" className="text-primary font-bold hover:underline transition">
                  Browse All Categories →
                </Link>
              </li>
            </ul>
          </div>

          {/* Tools */}
          <div className="space-y-2">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider">Tools</h4>
            <ul className="space-y-1.5">
              <li>
                <Link href="/tools/youtube-transcript" className="hover:text-foreground transition">
                  YouTube Transcript Generator
                </Link>
              </li>
              <li>
                <Link href="/tools/facebook-transcript" className="hover:text-foreground transition">
                  Facebook Transcript Generator
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-foreground transition">
                  Compare Products
                </Link>
              </li>
              <li className="pt-1">
                <Link href="/tools" className="text-primary font-bold hover:underline transition">
                  View All Tools →
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div className="space-y-2">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider">Company & Legal</h4>
            <ul className="space-y-1.5">
              <li>
                <Link href="/about-us" className="hover:text-foreground transition">
                  About Pricesupdates
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground transition">
                  Contact Editorial Team
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-foreground transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-foreground transition">
                  Price Disclaimer
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="space-y-2">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider">Price Drop Alerts</h4>
            <p className="text-xs">
              Subscribe for weekly price updates and verified deals in your country.
            </p>
            {subscribed ? (
              <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-medium py-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>Subscription confirmed!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2 pt-1">
                <Input
                  type="email"
                  required
                  placeholder="Enter your email…"
                  aria-label="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-8 text-xs bg-background"
                />
                <Button
                  type="submit"
                  size="xs"
                  disabled={subscribing}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium"
                >
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  Subscribe to Alerts
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Global SEO Directory: Mobile Prices by Country & Top Brands (PhoneAqua / Mobile57 Pattern) */}
        <div className="mt-10 pt-8 border-t border-border/60 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Column 1: Mobile Prices by Country */}
          <div className="space-y-3">
            <h4 className="font-bold text-foreground text-xs uppercase tracking-wider flex items-center gap-1.5">
              <span>🌐 Mobile Prices by Country</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-3 text-[11px]">
              <Link href="/?country=gh" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇬🇭</span>
                <span>Mobile Prices in Ghana</span>
              </Link>
              <Link href="/?country=pk" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇵🇰</span>
                <span>Mobile Prices in Pakistan</span>
              </Link>
              <Link href="/?country=id" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇮🇩</span>
                <span>Mobile Prices in Indonesia</span>
              </Link>
              <Link href="/?country=in" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇮🇳</span>
                <span>Mobile Prices in India</span>
              </Link>
              <Link href="/?country=ae" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇦🇪</span>
                <span>Mobile Prices in UAE</span>
              </Link>
              <Link href="/?country=sa" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇸🇦</span>
                <span>Mobile Prices in Saudi Arabia</span>
              </Link>
              <Link href="/?country=us" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇺🇸</span>
                <span>Mobile Prices in United States</span>
              </Link>
              <Link href="/?country=gb" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇬🇧</span>
                <span>Mobile Prices in UK</span>
              </Link>
              <Link href="/?country=qa" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇶🇦</span>
                <span>Mobile Prices in Qatar</span>
              </Link>
              <Link href="/?country=bd" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇧🇩</span>
                <span>Mobile Prices in Bangladesh</span>
              </Link>
              <Link href="/?country=om" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇴🇲</span>
                <span>Mobile Prices in Oman</span>
              </Link>
              <Link href="/?country=jp" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇯🇵</span>
                <span>Mobile Prices in Japan</span>
              </Link>
              <Link href="/?country=hk" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇭🇰</span>
                <span>Mobile Prices in Hong Kong</span>
              </Link>
              <Link href="/?country=ca" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇨🇦</span>
                <span>Mobile Prices in Canada</span>
              </Link>
              <Link href="/?country=my" className="hover:text-primary transition flex items-center gap-1.5">
                <span>🇲🇾</span>
                <span>Mobile Prices in Malaysia</span>
              </Link>
            </div>
          </div>

          {/* Column 2: Top Smartphone Brands */}
          <div className="space-y-3">
            <h4 className="font-bold text-foreground text-xs uppercase tracking-wider flex items-center gap-1.5">
              <span>📱 Top Smartphone Brands</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-3 text-[11px]">
              <Link href="/categories/mobile-phones?brand=Samsung" className="hover:text-primary transition">
                Samsung Mobiles
              </Link>
              <Link href="/categories/mobile-phones?brand=Apple" className="hover:text-primary transition">
                Apple iPhones
              </Link>
              <Link href="/categories/mobile-phones?brand=Xiaomi" className="hover:text-primary transition">
                Xiaomi &amp; Redmi
              </Link>
              <Link href="/categories/mobile-phones?brand=Vivo" className="hover:text-primary transition">
                Vivo Phones
              </Link>
              <Link href="/categories/mobile-phones?brand=Oppo" className="hover:text-primary transition">
                Oppo Phones
              </Link>
              <Link href="/categories/mobile-phones?brand=Realme" className="hover:text-primary transition">
                Realme Mobiles
              </Link>
              <Link href="/categories/mobile-phones?brand=Infinix" className="hover:text-primary transition">
                Infinix Phones
              </Link>
              <Link href="/categories/mobile-phones?brand=Tecno" className="hover:text-primary transition">
                Tecno Mobiles
              </Link>
              <Link href="/categories/mobile-phones?brand=Google" className="hover:text-primary transition">
                Google Pixel
              </Link>
              <Link href="/categories/mobile-phones?brand=OnePlus" className="hover:text-primary transition">
                OnePlus Mobiles
              </Link>
              <Link href="/categories/mobile-phones?brand=Huawei" className="hover:text-primary transition">
                Huawei Phones
              </Link>
              <Link href="/categories/mobile-phones?brand=Motorola" className="hover:text-primary transition">
                Motorola Phones
              </Link>
            </div>
          </div>
        </div>

        {/* Legal & trust links (pages managed in Admin > SEO Settings > Recommended Pages) */}
        <nav
          aria-label="Legal"
          className="mt-8 pt-5 border-t border-border/60 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground"
        >
          {[
            ['/terms-and-conditions', 'Terms & Conditions'],
            ['/cookie-policy', 'Cookie Policy'],
            ['/editorial-policy', 'Editorial Policy'],
            ['/affiliate-disclosure', 'Affiliate Disclosure'],
            ['/advertising-disclosure', 'Advertising'],
            ['/gdpr-privacy-rights', 'EU/UK Privacy Rights'],
            ['/us-privacy-rights', 'Do Not Sell or Share'],
            ['/international-privacy-rights', 'Other Countries'],
            ['/dmca-copyright', 'DMCA'],
            ['/accessibility-statement', 'Accessibility'],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-foreground transition">
              {label}
            </Link>
          ))}
        </nav>

        {/* Mandatory Site-Wide Price Note & Copyright */}
        <div className="mt-5 pt-5 border-t border-border/60 flex flex-col md:flex-row items-center justify-between text-[11px] text-muted-foreground gap-4">
          <p className="max-w-2xl text-left leading-relaxed">
            <strong>Price Note:</strong> Prices may go up or down over time due to market conditions,
            availability, seller pricing, taxes, and other factors. For the most accurate current price,
            we recommend checking with nearby or authorized sellers before making a purchase.
          </p>
          <p className="shrink-0 font-medium">
            © {new Date().getFullYear()} Pricesupdates. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
