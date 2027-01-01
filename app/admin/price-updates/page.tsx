'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  RefreshCw,
  Search,
  CheckCircle,
  AlertTriangle,
  FilePlus,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  ShieldAlert,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useToast } from '@/components/ui/use-toast'
import { formatCurrency } from '@/lib/utils'
import { ShopPricesPanel } from '@/components/admin/shop-prices-panel'
import { FixPricesPanel } from '@/components/admin/fix-prices-panel'

/** The first price tool: it only builds SAMPLE numbers (random +5,000 / -3,000), not real shop prices. Kept folded away. */
function LegacyPriceCheck() {
  const router = useRouter()
  const { toast } = useToast()

  const [category, setCategory] = React.useState('Mobile Phones')
  const [country, setCountry] = React.useState('Pakistan')
  const [checking, setChecking] = React.useState(false)
  const [creatingDraft, setCreatingDraft] = React.useState(false)
  const [report, setReport] = React.useState<any | null>(null)

  const handleCheckChanges = async () => {
    setChecking(true)
    setReport(null)

    try {
      const res = await fetch('/api/prices/check-updates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, country }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to check price updates')

      setReport(data)
      toast({
        title: 'Price Scan Completed',
        description: `Checked ${data.checkedCount} products in ${category} (${country}).`,
        variant: 'success',
      })
    } catch (err: any) {
      toast({ title: 'Scan Failed', description: err.message, variant: 'destructive' })
    } finally {
      setChecking(false)
    }
  }

  const handleCreateDraft = async () => {
    if (!report) return
    setCreatingDraft(true)

    try {
      // Per PART 7 instructions:
      // The generated price-update article must display only current/new prices.
      // Do not display old and new prices side-by-side in the update article.
      // Old prices remain in internal history.
      const verifiedList = [...report.changed, ...report.unchanged]
      const itemsListHtml = verifiedList
        .map(
          (item) =>
            `<li><strong>${item.name}</strong> (${item.variant}) — ${item.currency} ${item.newPrice.toLocaleString()}</li>`
        )
        .join('')

      const articleTitle = `${category} Price Updates — ${country} (${new Date().toLocaleDateString(
        'en-US',
        { month: 'long', year: 'numeric' }
      )})`

      const articleContent = `
        <h2>Latest Verified Market Prices</h2>
        <p>Here are the latest current prices for <strong>${category}</strong> across verified authorized retailers in <strong>${country}</strong> as of today.</p>
        
        <div class="price-note-box bg-slate-50 dark:bg-slate-900 border-l-4 border-amber-500 p-4 my-6 rounded text-sm text-slate-700 dark:text-slate-300">
          <strong>Price Note:</strong> Prices are subject to market conditions, seller promotions, taxes, and availability. For the most accurate current price, verify with nearby authorized dealers.
        </div>

        <ul class="my-4 space-y-2 text-sm">
          ${itemsListHtml}
        </ul>

        <h3>Market Summary</h3>
        <p>Market availability remains steady with updated retailer quotes verified across local distribution channels.</p>
      `

      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: articleTitle,
          content: articleContent,
          excerpt: `Current verified market prices for ${category} in ${country}. Check latest quotes and availability.`,
          status: 'DRAFT', // Always DRAFT requiring admin review
          seo: {
            seoTitle: `${category} Price Updates in ${country}`,
            metaDescription: `Discover the current market prices for ${category} in ${country}. Updated regularly with verified retailer data.`,
            focusKeyword: `${category.toLowerCase()} price updates in ${country.toLowerCase()}`,
          },
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create update draft')

      toast({
        title: 'Draft Created',
        description: 'New price update article created as draft.',
        variant: 'success',
      })

      router.push(`/admin/posts/${data.post.id}`)
    } catch (err: any) {
      toast({ title: 'Draft Creation Failed', description: err.message, variant: 'destructive' })
      setCreatingDraft(false)
    }
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <RefreshCw className="h-7 w-7 text-blue-500" />
          <span>Automated Price Change Detection</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Scan category product prices across regional markets, detect suspicious anomalies, and generate
          clean update drafts.
        </p>
      </div>

      {/* Honest warning: no live price source is connected yet */}
      <div className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-amber-700 dark:text-amber-400">Demo data — these prices are simulated</p>
          <p className="text-xs text-muted-foreground mt-1">
            No live price source (SerpAPI / Brave / retailer feed) is connected yet, so the changes shown here are generated
            samples, not real market prices. Do not publish an article created from this page until a real source is connected
            and you have checked the numbers yourself.
          </p>
        </div>
      </div>

      {/* Control Selector Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Select Category & Target Country</CardTitle>
          <CardDescription className="text-xs">
            Scan and compare latest merchant prices against historical records.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 py-2 text-sm bg-background border border-input rounded-md"
              >
                <option value="Mobile Phones">Mobile Phones</option>
                <option value="Laptops">Laptops</option>
                <option value="Solar Panels">Solar Panels</option>
                <option value="Generators">Generators</option>
                <option value="Refrigerators">Refrigerators</option>
                <option value="Air Conditioners">Air Conditioners</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Country</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full h-10 px-3 py-2 text-sm bg-background border border-input rounded-md"
              >
                <option value="Pakistan">Pakistan (PKR)</option>
                <option value="India">India (INR)</option>
                <option value="UAE">UAE (AED)</option>
                <option value="USA">USA (USD)</option>
                <option value="UK">UK (GBP)</option>
                <option value="Germany">Germany (EUR)</option>
                <option value="Spain">Spain (EUR)</option>
              </select>
            </div>

            <div>
              <Button
                onClick={handleCheckChanges}
                disabled={checking}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium h-10"
              >
                {checking ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Checking Prices…
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    CHECK PRICE CHANGES
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      {report && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-lg bg-muted/40 border">
            <div>
              <h3 className="font-semibold text-sm">
                Scan Results: {report.category} ({report.country})
              </h3>
              <p className="text-xs text-muted-foreground">
                Found {report.changed.length} price changes, {report.unchanged.length} unchanged,{' '}
                {report.suspicious.length} suspicious.
              </p>
            </div>

            <Button
              onClick={handleCreateDraft}
              disabled={creatingDraft}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              size="sm"
            >
              <FilePlus className="mr-1.5 h-4 w-4" />
              CREATE DRAFT ARTICLE
            </Button>
          </div>

          {/* Suspicious / Anomaly Alert Box */}
          {report.suspicious.length > 0 && (
            <Card className="border-amber-500/30 bg-amber-500/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center text-amber-800 dark:text-amber-300">
                  <ShieldAlert className="h-4 w-4 mr-2 text-amber-500" />
                  Prices Requiring Manual Verification ({report.suspicious.length})
                </CardTitle>
                <CardDescription className="text-xs">
                  Extreme or unusual price drops/hikes detected. Excluded from automatic publishing.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {report.suspicious.map((item: any) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-md border border-amber-500/20 bg-background text-xs space-y-1"
                    >
                      <div className="flex justify-between font-medium">
                        <span>
                          {item.name} ({item.variant})
                        </span>
                        <span className="text-amber-600 font-mono">
                          Reported: {item.currency} {item.newPrice.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{item.suspicionReason}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Verified Changed Products Table */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Changed Products (Current Market Rates)</CardTitle>
            </CardHeader>
            <CardContent>
              {report.changed.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">
                  No verified price changes detected.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Variant</TableHead>
                      <TableHead>Current / New Price</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.changed.map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium text-xs">{item.name}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{item.variant}</TableCell>
                        <TableCell className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
                          {item.currency} {item.newPrice.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant="success" className="text-[10px]">
                            Verified Change
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}


export default function PriceUpdatesPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Price Updates</h1>
        <p className="text-sm text-muted-foreground">Current shop prices, country by country. Specs are the same everywhere; the price a visitor sees follows their country and currency.</p>
      </div>
      <FixPricesPanel />
      <ShopPricesPanel />
      <details className="rounded-md border p-3 text-sm">
        <summary className="cursor-pointer font-medium text-muted-foreground">Old tool (sample numbers only, not real prices) - open only if you want to look</summary>
        <div className="mt-4"><LegacyPriceCheck /></div>
      </details>
    </div>
  )
}
