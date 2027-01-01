'use client'

import * as React from 'react'
import { Loader2, Square, Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import type { PriceJob } from '@/lib/shop-prices/auto'

interface Country { code: string; name: string; currency: string }
interface Plan { products: number; searches: number; credits: number; left: number }

async function post(body: unknown) {
  const res = await fetch('/api/admin/price-job', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const d = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(d.error || 'Failed')
  return d
}

/** One button: current shop prices for all products in all chosen countries, from Google Shopping. */
export function FixPricesPanel() {
  const { toast } = useToast()
  const [countries, setCountries] = React.useState<Country[]>([])
  const [off, setOff] = React.useState<string[]>([])
  const [drafts, setDrafts] = React.useState(false)
  const [oldPhones, setOldPhones] = React.useState(false)
  const [limit, setLimit] = React.useState(2000)
  const [plan, setPlan] = React.useState<Plan | null>(null)
  const [job, setJob] = React.useState<PriceJob | null>(null)
  const [busy, setBusy] = React.useState(false)
  const chosen = countries.filter((c) => !off.includes(c.code)).map((c) => c.code)
  const opts = { countries: chosen, category: 'all', drafts, oldPhones }
  const running = !!job?.running

  React.useEffect(() => {
    fetch('/api/admin/price-job?meta=1').then((r) => r.json()).then((d) => { setCountries(d.countries || []); setJob(d.job || null) }).catch(() => undefined)
  }, [])

  React.useEffect(() => {
    if (!running) return
    const t = setInterval(() => fetch('/api/admin/price-job').then((r) => r.json()).then((d) => setJob(d.job || null)).catch(() => undefined), 4000)
    return () => clearInterval(t)
  }, [running])

  const key = chosen.join() + drafts + oldPhones + running
  React.useEffect(() => {
    if (!chosen.length || running) return
    setPlan(null)
    let live = true
    const t = setTimeout(() => post({ action: 'plan', ...opts }).then((d) => live && setPlan(d)).catch(() => undefined), 600)
    return () => { live = false; clearTimeout(t) }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (body: unknown) => {
    setBusy(true)
    try { const d = await post(body); setJob(d.job) } catch (e: any) { toast({ title: 'Could not do that', description: e.message, variant: 'destructive' }) } finally { setBusy(false) }
  }

  const pct = job?.total ? Math.min(100, Math.round((job.done / job.total) * 100)) : 0

  return (
    <Card className="border-blue-500/40">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2"><Wand2 className="h-4 w-4 text-blue-500" /> Fix all prices</CardTitle>
        <CardDescription>
          Asks Google Shopping in every country which shops sell each product and saves their current price in that country&apos;s currency. Prices appear on the posts at once.
          You can close this page while it runs.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          {running ? (
            <Button variant="destructive" onClick={() => act({ action: 'stop' })} disabled={busy}><Square className="mr-2 h-4 w-4" /> Stop</Button>
          ) : (
            <Button size="lg" onClick={() => act({ action: 'start', ...opts, maxCredits: limit })} disabled={busy || !chosen.length}>
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />} Fix all prices now
            </Button>
          )}
          <label className="flex items-center gap-1.5">Use at most
            <Input type="number" min={2} className="h-8 w-24" value={limit} disabled={running} onChange={(e) => setLimit(Number(e.target.value) || 0)} /> credits
          </label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={drafts} disabled={running} onChange={(e) => setDrafts(e.target.checked)} /> Drafts too</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={oldPhones} disabled={running} onChange={(e) => setOldPhones(e.target.checked)} /> Phones older than 7 years too</label>
        </div>

        {!running && (
          <p className="text-muted-foreground">
            {plan
              ? `${plan.products} products. Up to ${plan.searches.toLocaleString()} searches are needed = ${plan.credits.toLocaleString()} credits. You have ${plan.left.toLocaleString()} credits left.${plan.credits > plan.left ? ' The countries are done in the order below until the credits run out.' : ''}`
              : 'Counting...'}
          </p>
        )}

        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="ghost" disabled={running} onClick={() => setOff([])}>All countries</Button>
          <Button size="sm" variant="ghost" disabled={running} onClick={() => setOff(countries.map((c) => c.code))}>None</Button>
          {countries.map((c) => {
            const on = !off.includes(c.code)
            return (
              <button key={c.code} type="button" disabled={running} aria-pressed={on} onClick={() => setOff((p) => (on ? [...p, c.code] : p.filter((x) => x !== c.code)))}
                className={`rounded-full border px-2.5 py-1 text-xs ${on ? 'border-blue-500 bg-blue-500/10 font-medium' : 'text-muted-foreground'}`}>
                {c.name} ({c.currency})
              </button>
            )
          })}
        </div>

        {job && (
          <div className="space-y-2 rounded-md border p-3">
            <div className="h-2 overflow-hidden rounded bg-muted"><div className="h-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} /></div>
            <p className="font-medium">{running && <Loader2 className="mr-1.5 inline h-3.5 w-3.5 animate-spin" />}{job.status}</p>
            <p className="text-xs text-muted-foreground">
              {job.done.toLocaleString()} of {job.total.toLocaleString()} checked · {job.saved.toLocaleString()} prices saved · {job.none.toLocaleString()} not sold there · {job.skipped.toLocaleString()} skipped (brand not sold there) · {job.used.toLocaleString()} credits used
            </p>
            {job.log.length > 0 && <div className="max-h-56 overflow-auto rounded bg-muted/40 p-2 font-mono text-[11px] leading-relaxed">{job.log.map((l, i) => <div key={i}>{l}</div>)}</div>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
