'use client'

import * as React from 'react'
import { Loader2, Rocket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

async function api(body: unknown) {
  try {
    const res = await fetch('/api/admin/multisource', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    return { ok: res.ok, status: res.status, d: await res.json().catch(() => ({})) }
  } catch (e: any) { return { ok: false, status: 0, d: { error: e?.message || 'Network error' } } }
}

interface Job { running: boolean; alive: boolean; stat: { saved: number; same: number; skipped: number; failed: number }; done: number; status: string; log: string[]; startedAt?: string; updatedAt?: string }

/**
 * Imports phones as DRAFT automatically, one after the other, best first (phones that most websites have).
 * The work runs INSIDE the server, so closing this page does not stop it, and if the server restarts it continues by itself.
 * Only the Stop button stops it.
 */
export function AutoImportQueue({ sources }: { sources: string[] }) {
  const [minSources, setMinSources] = React.useState(3)
  const [brand, setBrand] = React.useState('')
  const [brands, setBrands] = React.useState<{ brand: string; count: number }[]>([])
  const [brandTotal, setBrandTotal] = React.useState(0)
  const [maxTotal, setMaxTotal] = React.useState(5000)
  const [gap, setGap] = React.useState(4)
  const [waitMin, setWaitMin] = React.useState(30)
  const [count, setCount] = React.useState<number | null>(null)
  const [hidden, setHidden] = React.useState(0)
  const [job, setJob] = React.useState<Job | null>(null)
  const [msg, setMsg] = React.useState('')
  const [offline, setOffline] = React.useState(false)
  const running = !!job?.running

  const loadBrands = React.useCallback(async () => {
    const r = await api({ action: 'brandlist', sources, minSources })
    if (r.ok) { setBrands(r.d.brands || []); setBrandTotal(r.d.total || 0) }
  }, [sources, minSources])
  React.useEffect(() => { loadBrands() }, [loadBrands])

  const poll = React.useCallback(async () => {
    const r = await api({ action: 'jobstatus' })
    if (r.ok) { setJob(r.d.job); setOffline(false) } else setOffline(true)
  }, [])
  React.useEffect(() => {
    poll()
    const t = setInterval(poll, 3000)
    return () => clearInterval(t)
  }, [poll])
  // when the job ends, refresh the brand numbers once
  const wasRunning = React.useRef(false)
  React.useEffect(() => { if (wasRunning.current && !running) loadBrands(); wasRunning.current = running }, [running, loadBrands])

  const countNow = async () => {
    const r = await api({ action: 'groups', sources, brand, filter: 'new', minSources, page: 1, hideSkipped: true })
    if (r.ok) { setCount(r.d.total ?? null); setHidden(r.d.hiddenSkipped ?? 0) }
  }
  const start = async () => {
    setMsg('')
    const r = await api({ action: 'jobstart', sources, brand, minSources, maxTotal, gap, waitMin })
    if (!r.ok) setMsg(r.d.error || 'Could not start (' + r.status + ')')
    if (r.d.job) setJob(r.d.job)
  }
  const stop = async () => { const r = await api({ action: 'jobstop' }); if (r.d.job) setJob(r.d.job) }

  const st = job?.stat || { saved: 0, same: 0, skipped: 0, failed: 0 }
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Rocket className="h-4 w-4 text-emerald-500" /> Auto-import everything (as Draft, runs on the server)</CardTitle>
        <CardDescription>
          Imports phones one after another, best first (phones that the most websites have), skipping phones already on your site. Everything is saved as <b>Draft</b>; nothing goes public.
          A phone with fewer than 3 real specs is skipped and remembered. <b>It keeps running when you close this page, and continues by itself if the server restarts.</b> Only Stop stops it.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5" title="Only phones that this many websites have. 3 keeps real, popular phones and gives fuller specs.">Phones on at least <Input type="number" min={1} max={8} className="h-8 w-14" disabled={running} value={minSources} onChange={(e) => setMinSources(Math.max(1, Number(e.target.value) || 1))} /> sites</label>
          <label className="flex items-center gap-1.5" title="All = every brand, one after another. Or pick one brand to import only that brand.">Brand <select className="h-8 rounded-md border bg-background px-2 text-sm" disabled={running} value={brand} onChange={(e) => setBrand(e.target.value)}><option value="">All brands ({brandTotal})</option>{brands.map((b) => <option key={b.brand} value={b.brand}>{b.brand.charAt(0).toUpperCase() + b.brand.slice(1)} ({b.count})</option>)}</select></label>
          <label className="flex items-center gap-1.5" title="It stops after this many phones.">Stop after <Input type="number" min={1} max={100000} className="h-8 w-20" disabled={running} value={maxTotal} onChange={(e) => setMaxTotal(Math.max(1, Number(e.target.value) || 100))} /> phones</label>
          <label className="flex items-center gap-1.5" title="Pause between phones">Wait <Input type="number" min={1} max={60} className="h-8 w-14" disabled={running} value={gap} onChange={(e) => setGap(Math.max(1, Number(e.target.value) || 4))} /> s</label>
          <label className="flex items-center gap-1.5" title="When every website is paused by its limit, wait this long and continue. 0 = stop instead.">If paused, wait <Input type="number" min={0} max={240} className="h-8 w-16" disabled={running} value={waitMin} onChange={(e) => setWaitMin(Math.max(0, Number(e.target.value) || 0))} /> min</label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" disabled={running} onClick={countNow}>How many are waiting?</Button>
          {count !== null && <span className="text-xs text-muted-foreground">{count} phones are not on your site yet with these settings{hidden > 0 ? ` (${hidden} more were tried before with too few specs and are not retried)` : ''}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={running} onClick={start}>{running ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}{running ? 'Running on the server' : 'Start auto-import'}</Button>
          {running && <Button variant="outline" onClick={stop}>Stop</Button>}
          <span className="text-xs text-muted-foreground">{st.saved} saved · {st.same} already there · {st.skipped} skipped · {st.failed} paused/failed</span>
        </div>
        {msg && <div className="text-xs font-medium text-red-600">{msg}</div>}
        {offline && <div className="text-xs font-medium text-amber-600">The server is not answering right now (restarting?). The import continues by itself when it is back; this page updates automatically.</div>}
        {running && !job?.alive && !offline && <div className="text-xs text-amber-600">Waiting for the server to pick the job up again...</div>}
        {job?.status && <div className="text-xs font-medium text-blue-600">{job.status}</div>}
        {job && job.log.length > 0 && <div className="max-h-56 overflow-auto rounded-md border bg-muted/30 p-3 font-mono text-xs space-y-0.5">{job.log.map((l, i) => <div key={i}>{l}</div>)}</div>}
      </CardContent>
    </Card>
  )
}
