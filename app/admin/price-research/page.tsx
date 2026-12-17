'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  Search,
  Globe,
  DollarSign,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  Sparkles,
  Loader2,
  Layers,
  Edit3,
  BookOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useToast } from '@/components/ui/use-toast'
import { CompetitorSource, HeadingItem } from '@/lib/ai/strategy'
import { HeadingPlanner } from '@/components/admin/heading-planner'

export default function PriceResearchPage() {
  const router = useRouter()
  const { toast } = useToast()

  const [keyword, setKeyword] = React.useState('Samsung Galaxy S26')
  const [country, setCountry] = React.useState('Pakistan')
  const [currency, setCurrency] = React.useState('PKR')
  const [category, setCategory] = React.useState('Mobile Phones')
  const [depth, setDepth] = React.useState(10)

  const [loading, setLoading] = React.useState(false)
  const [competitors, setCompetitors] = React.useState<CompetitorSource[]>([])
  const [headingsTree, setHeadingsTree] = React.useState<HeadingItem[]>([])
  const [normalizedPrices, setNormalizedPrices] = React.useState<any[]>([])
  const [conflicts, setConflicts] = React.useState<any>(null)

  // Modal for Viewing / Editing Full Competitor Scraped Content
  const [inspectingCompetitor, setInspectingCompetitor] = React.useState<CompetitorSource | null>(null)
  const [editedText, setEditedText] = React.useState('')

  const handleResearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!keyword.trim()) return

    setLoading(true)
    try {
      const res = await fetch('/api/ai/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: keyword,
          country,
          currency,
          category,
          depth,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Research failed')

      setCompetitors(data.competitors || [])
      setHeadingsTree(data.headingsTree || [])
      setNormalizedPrices(data.normalizedPrices || [])
      setConflicts(data.conflicts || null)

      toast({
        title: 'Competitors Scraped & Headings Extracted',
        description: `Analyzed ${data.competitors?.length || 0} competitors. Found ${data.headingsTree?.length || 0} deduplicated headings.`,
        variant: 'success',
      })
    } catch (err: any) {
      toast({ title: 'Research Failed', description: err.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleOpenAiGenerator = () => {
    router.push('/admin/ai-generator')
  }

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <Search className="h-7 w-7 text-blue-500" />
            <span>Competitor Research (content, headings and market prices)</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Scrape top 10 competitors, extract full body content, inspect deduplicated H1/H2/H3 headings, and verify market prices.
          </p>
        </div>

        <Button
          onClick={handleOpenAiGenerator}
          className="bg-blue-600 hover:bg-blue-500 text-white flex items-center space-x-2"
        >
          <Sparkles className="h-4 w-4" />
          <span>Open AI Content Studio</span>
        </Button>
      </div>

      <HeadingPlanner />

      <div className="border-t pt-6 text-sm font-semibold text-muted-foreground">Classic competitor crawler (content, prices)</div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Research Input Form */}
        <Card className="h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Live Query Configuration</CardTitle>
            <CardDescription className="text-xs">
              Target country-specific actual market rates and competitors.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleResearch} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="keyword" className="text-xs font-semibold">
                  Product / Model
                </Label>
                <Input
                  id="keyword"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="e.g. Samsung Galaxy S26"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="countrySelect" className="text-xs font-semibold">
                  Country Market
                </Label>
                <select
                  id="countrySelect"
                  value={country}
                  onChange={(e) => {
                    const c = e.target.value
                    setCountry(c)
                    if (c === 'Pakistan') setCurrency('PKR')
                    else if (c === 'India') setCurrency('INR')
                    else if (c === 'UAE') setCurrency('AED')
                    else if (c === 'USA') setCurrency('USD')
                    else if (c === 'UK') setCurrency('GBP')
                    else if (c === 'Germany' || c === 'Spain' || c === 'France') setCurrency('EUR')
                  }}
                  className="w-full h-10 px-3 py-2 text-xs bg-background border border-input rounded-md"
                >
                  <option value="Pakistan">Pakistan (PKR)</option>
                  <option value="India">India (INR)</option>
                  <option value="UAE">UAE (AED)</option>
                  <option value="USA">USA (USD)</option>
                  <option value="UK">UK (GBP)</option>
                  <option value="Germany">Germany (EUR)</option>
                  <option value="Spain">Spain (EUR)</option>
                  <option value="France">France (EUR)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="currency" className="text-xs font-semibold">
                  Currency Code
                </Label>
                <Input
                  id="currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  placeholder="PKR, USD, EUR"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category" className="text-xs font-semibold">
                  Product Category
                </Label>
                <Input
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium shadow"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Scraping Competitors…
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Crawl Top 10 Competitors
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results / Content Area (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {competitors.length > 0 ? (
            <>
              {/* Deduplicated Headings Blueprint */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-semibold flex items-center space-x-2">
                        <Layers className="h-5 w-5 text-blue-500" />
                        <span>Deduplicated Headings Blueprint ({headingsTree.length})</span>
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Headings structured across all competitors without duplicates.
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      H1 / H2 / H3
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="max-h-64 overflow-y-auto space-y-1.5 pr-2">
                    {headingsTree.map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between p-2 rounded border text-xs bg-muted/20"
                      >
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="font-mono text-[10px] w-8 text-center">
                            {h.level}
                          </Badge>
                          <span className="font-medium text-foreground">{h.text}</span>
                        </div>
                        <Badge
                          variant={h.occurrences > 1 ? 'default' : 'secondary'}
                          className="text-[10px]"
                        >
                          {h.occurrences > 1 ? `Used by ${h.occurrences} sites` : '1 site'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter className="border-t pt-3 flex justify-end">
                  <Button
                    onClick={handleOpenAiGenerator}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs"
                  >
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                    Edit Headings & Generate Article in Studio &rarr;
                  </Button>
                </CardFooter>
              </Card>

              {/* Scraped Competitors Table */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">
                    Scraped Competitors ({competitors.length})
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Full body text, extracted prices, and heading structures from crawled pages.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">#</TableHead>
                          <TableHead>Competitor Domain</TableHead>
                          <TableHead>Page Title</TableHead>
                          <TableHead>Tier</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {competitors.map((comp, idx) => (
                          <TableRow key={comp.id}>
                            <TableCell className="font-mono text-xs">{idx + 1}</TableCell>
                            <TableCell className="font-medium text-xs text-primary">
                              {comp.domain}
                            </TableCell>
                            <TableCell className="text-xs max-w-xs truncate">
                              {comp.title}
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="text-[10px]">
                                {comp.tier}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setInspectingCompetitor(comp)
                                  setEditedText(comp.content.text || '')
                                }}
                                className="text-xs h-7"
                              >
                                <Edit3 className="mr-1 h-3 w-3" />
                                View Content
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Verified Price Evidence */}
              {normalizedPrices.length > 0 && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-semibold flex items-center space-x-2">
                      <DollarSign className="h-5 w-5 text-emerald-500" />
                      <span>Verified Price Evidence</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Merchant / Source</TableHead>
                          <TableHead>Observed Amount</TableHead>
                          <TableHead>Confidence</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {normalizedPrices.map((p, i) => (
                          <TableRow key={i}>
                            <TableCell className="text-xs font-medium">{p.seller || 'Verified Retailer'}</TableCell>
                            <TableCell className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              {currency} {Number(p.amount).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-xs">{Math.round((p.confidence || 0.9) * 100)}%</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card className="text-center py-16 border-dashed">
              <CardContent className="space-y-3">
                <Search className="h-10 w-10 text-muted-foreground mx-auto" />
                <h3 className="font-semibold text-base">Ready for Competitor Research</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Enter a product keyword and click &ldquo;Crawl Top 10 Competitors&rdquo;. You will see the full scraped content, deduplicated H1/H2/H3 headings structure, and normalized price evidence.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* View / Edit Competitor Content Dialog */}
      <Dialog
        open={inspectingCompetitor !== null}
        onOpenChange={(open) => {
          if (!open) setInspectingCompetitor(null)
        }}
      >
        <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center space-x-2">
              <span>Competitor Scraped Content:</span>
              <Badge variant="secondary">{inspectingCompetitor?.domain}</Badge>
            </DialogTitle>
            <DialogDescription className="text-xs truncate">
              {inspectingCompetitor?.url}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 py-2">
            <div>
              <Label className="text-xs font-semibold mb-1 block">Full Scraped Body Text</Label>
              <Textarea
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                rows={12}
                className="font-mono text-xs leading-relaxed"
              />
            </div>
          </div>

          <DialogFooter className="border-t pt-3 flex justify-between">
            <Button variant="outline" onClick={() => setInspectingCompetitor(null)} className="text-xs">
              Close
            </Button>
            <Button
              onClick={() => {
                if (inspectingCompetitor) {
                  setCompetitors((prev) =>
                    prev.map((c) =>
                      c.id === inspectingCompetitor.id
                        ? { ...c, content: { ...c.content, text: editedText } }
                        : c
                    )
                  )
                  toast({ title: 'Content Updated', description: 'Saved changes to competitor text.' })
                }
                setInspectingCompetitor(null)
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
