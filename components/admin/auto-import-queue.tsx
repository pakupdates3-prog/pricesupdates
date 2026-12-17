'use client'

import * as React from 'react'
import { Loader2, Rocket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

interface Row { key: string; name: string; sources: string[]; onSite: string }

async function api(body: unknown) {
  try {
    const res = await fetch('/api/admin/multisource', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    return { ok: res.ok, status: res.status, d: await res.json().catch(() => ({})) }
  } catch (e: any) { return { ok: false, status: 0, d: { error: e?.message || 'Network error' } } }
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * Imports phones as DRAFT automatically, one after the other, best first (phones that most websites have),
 * skipping phones already on your site. Phones with fewer than 3 real specs are skipped, never saved with invented data.
 * The page must stay open while it runs. Stop any time; run it again and it continues where it was (finished phones are no longer "new").
 */
export function AutoImportQueue({ sources }: { sources: string[] }) {
  const [minSources, setMinSources] = React.useState(3)
  const [q, setQ] = React.useState('')
  const [maxTotal, setMaxTotal] = React.useState(300)
  const [gap, setGap] = React.useState(4)
  const [waitMin, setWaitMin] = React.useState(30)
  const [busy, setBusy] = React.useState(false)
  const [count, setCount] = React.useState<number | null>(null)
  const [stat, setStat] = React.useState({ saved: 0, same: 0, skipped: 0, failed: 0 })
  const [status, setStatus] = React.useState('')
  const [log, setLog] = React.useState<string[]>([])
  const stop = React.useRef(false)
  const add = (m: string) => setLog((p) => [m, ...p.slice(0, 250)])

  const countNow = async () => {
    const r = await api({ action: 'groups', sources, q, filter: 'new', minSources, page: 1 })
    if (r.ok) setCount(r.d.total ?? null)
  }

  const run = async () => {
    setBusy(true); stop.current = false; setStat({ saved: 0, same: 0, skipped: 0, failed: 0 }); setLog([])
    const skip = new Set<string>()
    let done = 0
    let pausedRounds = 0
    while (!stop.current && done < maxTotal) {
      // next phones that are not on the site yet (most-sites first), never the ones skipped in this run
      const batch: Row[] = []
      for (let p = 1; p <= 12 && batch.length < 25; p++) {
        const r = await api({ action: 'groups', sources, q, filter: 'new', minSources, page: p })
        if (!r.ok) { add('✗ Could not read the phone list: ' + (r.d.error || r.status)); stop.current = true; break }
        const items: Row[] = r.d.items || []
        batch.push(...items.filter((x) => !skip.has(x.key)))
        setCount(r.d.total ?? null)
        if (items.length < 50) break
      }
      if (!batch.length) { add('Nothing left to import with these settings.'); break }
      for (const it of batch) {
        if (stop.current || done >= maxTotal) break
        setStatus(`Importing ${it.name} (${done + 1}/${maxTotal})`)
        const r = await api({ action: 'import', key: it.key, sources, dryRun: false })
        const srcs = (r.d.used || []).map((u: any) => u.label).join(' + ') || 'no source'
        if (r.ok) {
          const dup = !!r.d.saved?.isDuplicate
          add(dup ? `🔁 ${it.name}: already on the site` : `✓ ${it.name}: saved as Draft [${srcs}]`)
          setStat((s) => ({ ...s, saved: s.saved + (dup ? 0 : 1), same: s.same + (dup ? 1 : 0) }))
          pausedRounds = 0; done++
        } else {
          skip.add(it.key)
          const errs: { error: string }[] = r.d.errors || []
          const allPaused = errs.length > 0 && errs.every((e) => /paused|blocks automatic|429|limit/i.test(e.error))
          if (allPaused) {
            setStat((s) => ({ ...s, failed: s.failed + 1 }))
            skip.delete(it.key)
            if (++pausedRounds >= 3) {
              if (waitMin <= 0) { add('⛔ Sources are paused by their limits. Stopped on purpose.'); stop.current = true; break }
              add(`⏸ Sources are paused by their limits. Waiting ${waitMin} min, then continuing (keep this page open).`)
              for (let m = waitMin * 60; m > 0 && !stop.current; m--) { if (m % 30 === 0) setStatus(`Waiting for the limits to reset: ${Math.ceil(m / 60)} min left`); await sleep(1000) }
              pausedRounds = 0
            }
          } else {
            add(`– ${it.name}: skipped (${(r.d.error || 'not enough real specs').slice(0, 90)})`)
            setStat((s) => ({ ...s, skipped: s.skipped + 1 })); done++
          }
        }
        await sleep(Math.max(1, gap) * 1000)
      }
    }
    setStatus(''); setBusy(false)
    add(stop.current ? 'Stopped. Run again to continue.' : 'Finished.')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Rocket className="h-4 w-4 text-emerald-500" /> Auto-import everything (as Draft, no clicking)</CardTitle>
        <CardDescription>
          Imports phones one after another, best first (phones that the most websites have), skipping phones already on your site. Everything is saved as <b>Draft</b>; nothing goes public.
          A phone with fewer than 3 real specs is skipped, never filled with invented data. If the websites pause us, it waits and continues. Keep this page open while it runs; Stop and Run again continues where it left off.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5" title="Only phones that this many websites have. 3 keeps real, popular phones and gives fuller specs.">Phones on at least <Input type="number" min={1} max={8} className="h-8 w-14" value={minSources} onChange={(e) => setMinSources(Math.max(1, Number(e.target.value) || 1))} /> sites</label>
          <label className="flex items-center gap-1.5" title="Optional: only one brand or name, e.g. vivo">Brand / name <Input className="h-8 w-32" placeholder="all" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <label className="flex items-center gap-1.5" title="This run stops after this many phones.">Stop after <Input type="number" min={1} max={5000} className="h-8 w-20" value={maxTotal} onChange={(e) => setMaxTotal(Math.max(1, Number(e.target.value) || 100))} /> phones</label>
          <label className="flex items-center gap-1.5" title="Pause between phones">Wait <Input type="number" min={1} max={60} className="h-8 w-14" value={gap} onChange={(e) => setGap(Math.max(1, Number(e.target.value) || 4))} /> s</label>
          <label className="flex items-center gap-1.5" title="When every website is paused by its limit, wait this long and continue. 0 = stop instead.">If paused, wait <Input type="number" min={0} max={240} className="h-8 w-16" value={waitMin} onChange={(e) => setWaitMin(Math.max(0, Number(e.target.value) || 0))} /> min</label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" disabled={busy} onClick={countNow}>How many are waiting?</Button>
          {count !== null && <span className="text-xs text-muted-foreground">{count} phones are not on your site yet with these settings</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={busy} onClick={run}>{busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}Start auto-import</Button>
          {busy && <Button variant="outline" onClick={() => { stop.current = true }}>Stop</Button>}
          <span className="text-xs text-muted-foreground">{stat.saved} saved · {stat.same} already there · {stat.skipped} skipped · {stat.failed} paused/failed</span>
        </div>
        {status && <div className="text-xs font-medium text-blue-600">{status}</div>}
        {log.length > 0 && <div className="max-h-56 overflow-auto rounded-md border bg-muted/30 p-3 font-mono text-xs space-y-0.5">{log.map((l, i) => <div key={i}>{l}</div>)}</div>}
      </CardContent>
    </Card>
  )
}
