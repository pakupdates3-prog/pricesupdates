'use client'

import * as React from 'react'
import { Layers, Loader2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { PageCapture } from '@/components/admin/page-capture'
import { BulkSpecUpdate } from '@/components/admin/bulk-spec-update'
import { AutoImportQueue } from '@/components/admin/auto-import-queue'

interface SrcStatus { id: string; label: string; short: string; models: number; brands: number; brandsDone: number; blocked: boolean; blockedMinutes: number; blockedReason: string; custom?: boolean; host?: string; throttle?: { perHour: number; perDay: number; gapSec: number; usedHour: number; usedDay: number } }
interface BrandRow { name: string; url: string; done: boolean; count: number }
interface Row { key: string; name: string; sources: string[]; onSite: 'no' | 'yes' | 'legacy' }
interface FieldInfo { value: string; from: string[]; others: { value: string; from: string[] }[] }
interface Preview { key: string; name: string; ok: boolean; error?: string; fields: Record<string, FieldInfo>; used: { source: string; label: string; fields: number; cached: boolean }[]; errors: { source: string; error: string }[]; conflicts: number }

async function call(method: 'GET' | 'POST', url: string, body?: unknown) {
  const res = await fetch(url, method === 'GET' ? undefined : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const d = await res.json().catch(() => ({ error: 'Server error (' + res.status + ')' }))
  return { ok: res.ok, status: res.status, d }
}

const id = (s: { id: string; throttle?: { perHour: number; perDay: number; gapSec: number } }, k: string) => `${s.id}-${k}-${s.throttle?.perHour}-${s.throttle?.perDay}-${s.throttle?.gapSec}`

export default function MultiSourcePage() {
  const { toast } = useToast()
  const [sources, setSources] = React.useState<SrcStatus[]>([])
  const [use, setUse] = React.useState<Record<string, boolean>>({ gsmarena: true, mygsm: true, propakistani: true, phoneworld: true, whatmobile: true, smartprix: true, zainmobiles: true })
  const [brandFilter, setBrandFilter] = React.useState('')
  const [scanning, setScanning] = React.useState('')
  const [scanLog, setScanLog] = React.useState<string[]>([])
  const stopScan = React.useRef(false)

  const [q, setQ] = React.useState('')
  const [onlyNew, setOnlyNew] = React.useState(true)
  const [minSources, setMinSources] = React.useState(1)
  const [rows, setRows] = React.useState<Row[]>([])
  const [total, setTotal] = React.useState(0)
  const [onSiteCount, setOnSiteCount] = React.useState(0)
  const [page, setPage] = React.useState(1)
  const [loadingRows, setLoadingRows] = React.useState(false)
  const [picked, setPicked] = React.useState<Set<string>>(new Set())

  const [preview, setPreview] = React.useState<Preview | null>(null)
  const [previewing, setPreviewing] = React.useState('')
  const [importing, setImporting] = React.useState(false)
  const [batch, setBatch] = React.useState(10)
  const [logs, setLogs] = React.useState<string[]>([])
  const stopImport = React.useRef(false)

  const enabled = React.useMemo(() => (sources.length ? sources.map((x) => x.id) : Object.keys(use)).filter((k) => use[k] !== false), [use, sources])
  const addLog = (m: string) => setLogs((p) => [m, ...p.slice(0, 120)])
  const addScan = (m: string) => setScanLog((p) => [m, ...p.slice(0, 80)])

  const [pausedAt, setPausedAt] = React.useState<'bottom' | 'top' | 'mine'>('bottom')
  React.useEffect(() => { const v = window.localStorage.getItem('ms-paused-at'); if (v === 'top' || v === 'mine' || v === 'bottom') setPausedAt(v) }, [])
  const shownSources = React.useMemo(() => {
    if (pausedAt === 'mine') return sources
    const ok = sources.filter((x) => !x.blocked)
    const paused = sources.filter((x) => x.blocked)
    return pausedAt === 'top' ? [...paused, ...ok] : [...ok, ...paused]
  }, [sources, pausedAt])
  const moveSource = async (id: string, dir: -1 | 1) => {
    const ids = shownSources.map((x) => x.id)
    const i = ids.indexOf(id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    // keep the other order untouched: save the order as shown
    await call('POST', '/api/admin/multisource', { action: 'order', ids })
    loadStatus()
  }
  const saveThrottle = async (id: string, patch: { perHour?: number; perDay?: number; gapSec?: number }) => {
    const r = await call('POST', '/api/admin/multisource', { action: 'throttle', source: id, ...patch })
    if (!r.ok) toast({ title: 'Could not save', description: r.d.error, variant: 'destructive' })
    loadStatus()
  }
  const [newName, setNewName] = React.useState('')
  const [newUrl, setNewUrl] = React.useState('')
  const [newContains, setNewContains] = React.useState('')
  const [adding, setAdding] = React.useState(false)
  const addSite = async (label = newName, listUrl = newUrl, contains = newContains) => {
    setAdding(true)
    const r = await call('POST', '/api/admin/multisource', { action: 'addsource', label, listUrl, contains })
    setAdding(false)
    if (!r.ok) { toast({ title: 'Could not add', description: r.d.error, variant: 'destructive' }); return }
    setNewName(''); setNewUrl(''); setNewContains('')
    toast({ title: 'Website added', description: 'Now press "Read model list" on its row. If it does not work, press Remove.' })
    loadStatus()
  }
  const removeSite = async (id: string, label: string) => {
    if (!window.confirm('Remove ' + label + ' and its saved model list? Phones already imported are not touched.')) return
    await call('POST', '/api/admin/multisource', { action: 'removesource', id })
    loadStatus(); loadRows(1, true)
  }

  const loadStatus = React.useCallback(async () => {
    const r = await call('GET', '/api/admin/multisource')
    if (r.ok) setSources(r.d.sources)
  }, [])
  React.useEffect(() => { loadStatus() }, [loadStatus])

  const loadRows = React.useCallback(async (p = 1, refresh = false) => {
    setLoadingRows(true)
    const r = await call('POST', '/api/admin/multisource', { action: 'groups', sources: enabled, q, filter: onlyNew ? 'new' : 'all', minSources, page: p, refresh })
    setLoadingRows(false)
    if (!r.ok) { toast({ title: 'Could not load the list', description: r.d.error, variant: 'destructive' }); return }
    setRows(r.d.items); setTotal(r.d.total); setOnSiteCount(r.d.alreadyOnSite); setPage(p)
  }, [enabled, q, onlyNew, minSources, toast])

  React.useEffect(() => {
    const t = setTimeout(() => loadRows(1), 300)
    return () => clearTimeout(t)
  }, [loadRows])

  // read every brand of one source (it stops by itself if the site asks us to wait)
  const scanSource = async (id: string) => {
    setScanning(id); stopScan.current = false
    const words = brandFilter.toLowerCase().split(',').map((w) => w.trim()).filter(Boolean)
    try {
      addScan(`${id}: reading the brand list…`)
      const b = await call('GET', `/api/admin/multisource?action=brands&source=${id}`)
      if (!b.ok) { addScan(`⛔ ${b.d.error}`); return }
      let brands: BrandRow[] = b.d.brands
      if (words.length) brands = brands.filter((x) => words.some((w) => x.name.toLowerCase().includes(w)))
      brands = brands.filter((x) => !x.done)
      addScan(`${id}: ${brands.length} brand(s) to read`)
      for (const br of brands) {
        if (stopScan.current) break
        let done = false
        while (!done && !stopScan.current) {
          const r = await call('POST', '/api/admin/multisource', { action: 'scan', source: id, brandUrl: br.url, maxPages: 3 })
          if (!r.ok) { addScan(`⛔ ${br.name}: ${r.d.error}`); if (r.d.blocked) { stopScan.current = true } ; break }
          done = r.d.done
          addScan(`✓ ${br.name}: ${r.d.total} models${done ? '' : ' (continuing…)'}`)
          loadStatus()
        }
      }
    } finally {
      setScanning(''); loadStatus(); loadRows(1, false)
    }
  }

  const [mLabel, setMLabel] = React.useState('Auto')
  const [mUrl, setMUrl] = React.useState('')
  const [mHtml, setMHtml] = React.useState('')
  const [mBusy, setMBusy] = React.useState(false)
  const [saved, setSaved] = React.useState<{ key: string; name: string; pages: string[]; onSite: string }[]>([])
  const [savedBusy, setSavedBusy] = React.useState('')
  const loadSaved = React.useCallback(async (refresh = false) => {
    const r = await call('POST', '/api/admin/multisource', { action: 'saved', refresh })
    if (r.ok) setSaved(r.d.items || [])
  }, [])
  React.useEffect(() => { loadSaved() }, [loadSaved])
  const savedImport = async (items: { key: string; name: string }[]) => {
    setSavedBusy('run'); stopImport.current = false
    let ok = 0
    for (const it of items) {
      if (stopImport.current) break
      addLog(`… ${it.name}`)
      const r = await call('POST', '/api/admin/multisource', { action: 'import', key: it.key, sources: enabled, dryRun: false })
      const srcs = (r.d.used || []).map((u: any) => u.label).join(' + ') || 'no source'
      if (r.ok) { addLog(r.d.saved?.isDuplicate ? `🔁 ${it.name}: already on the site [${srcs}]` : `✓ ${it.name}: saved as Draft [${srcs}]`); ok++ }
      else {
        addLog(`✗ ${it.name}: ${r.d.error || 'failed'}`)
        if ((r.d.errors || []).length && (r.d.errors as any[]).every((e) => /paused|blocks automatic|429/i.test(e.error))) { addLog('⛔ Every source is paused. Stopped on purpose.'); break }
      }
    }
    setSavedBusy('')
    toast({ title: 'Finished', description: `${ok} phone(s) saved as Draft.`, variant: 'success' })
    loadSaved(true)
  }
  const addManual = async () => {
    if (!preview) return
    setMBusy(true)
    const r = await call('POST', '/api/admin/multisource', { action: 'manual', key: preview.key, label: mLabel, url: mUrl, html: mHtml, name: preview.name })
    setMBusy(false)
    if (!r.ok) { toast({ title: 'Could not read that page', description: r.d.error, variant: 'destructive' }); return }
    toast({ title: 'Page added', description: `${r.d.fields} fields read from ${mLabel}. Preview again to see the merged result.` })
    setMHtml(''); setMUrl(''); loadSaved()
    const row = rows.find((x) => x.key === preview.key)
    if (row) doPreview(row)
  }

  const doPreview = async (row: Row) => {
    setPreviewing(row.key); setPreview(null)
    const r = await call('POST', '/api/admin/multisource', { action: 'import', key: row.key, sources: enabled, dryRun: true })
    setPreviewing('')
    setPreview({ key: row.key, name: row.name, ok: r.ok, error: r.d.error, fields: r.d.fields || {}, used: r.d.used || [], errors: r.d.errors || [], conflicts: r.d.conflicts || 0 })
  }

  const toggle = (k: string) => setPicked((p) => { const n = new Set(p); n.has(k) ? n.delete(k) : n.add(k); return n })

  const runImport = async () => {
    const queue = rows.filter((r) => picked.has(r.key)).slice(0, batch)
    if (!queue.length) return
    setImporting(true); stopImport.current = false
    let ok = 0
    for (const row of queue) {
      if (stopImport.current) break
      addLog(`… ${row.name}`)
      const r = await call('POST', '/api/admin/multisource', { action: 'import', key: row.key, sources: enabled, dryRun: false })
      const srcs = (r.d.used || []).map((u: any) => u.label).join(' + ') || 'no source'
      if (r.ok) {
        const s = r.d.saved
        addLog(s?.isDuplicate ? `🔁 ${row.name}: already on the site (${s?.merged?.mode || 'checked'}) [${srcs}]` : `✓ ${row.name}: saved as Draft [${srcs}]`)
        ok++
        setPicked((p) => { const n = new Set(p); n.delete(row.key); return n })
      } else {
        addLog(`✗ ${row.name}: ${r.d.error || 'failed'}`)
        if ((r.d.errors || []).length && (r.d.errors as any[]).every((e) => /paused|blocks automatic|429/i.test(e.error))) { addLog('⛔ Every source is paused. Stopped on purpose.'); break }
      }
    }
    setImporting(false)
    toast({ title: stopImport.current ? 'Stopped' : 'Batch finished', description: `${ok} phone(s) saved as Draft.`, variant: 'success' })
    loadRows(page, true)
  }

  const chip = (short: string, on: boolean) => (
    <span key={short} className={`mr-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${on ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground/50'}`}>{short}</span>
  )

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold"><Layers className="h-6 w-6" /> Multi-Source Specs</h1>
        <p className="text-sm text-muted-foreground">
          Reads the same phone from several websites and keeps every spec any of them has (the value most sites agree on wins; nothing is invented). Saved as Draft only.
          This section is separate from the other importers.
        </p>
      </div>

      <PageCapture sources={enabled} onDone={loadSaved} />

      <AutoImportQueue sources={enabled} />

      <BulkSpecUpdate sources={enabled} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">1. Sources and model lists</CardTitle>
          <CardDescription>Read each website's model list once (pages are remembered, so nothing is fetched twice). A website that asks us to wait or blocks automatic reading is paused by itself.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-md border border-dashed p-3 text-sm space-y-2">
            <div className="font-medium">Add a website or a list of phones</div>
            <div className="text-xs text-muted-foreground">Paste the link of a page that lists phones (a category, a brand page or "all mobiles"). It is added to the table below; read its list and test it. If it does not work, press Remove on its row. Optional "phone links contain" narrows the links, e.g. /mobiles/.</div>
            <div className="flex flex-wrap items-center gap-2">
              <Input className="h-8 w-36" placeholder="Name (optional)" value={newName} onChange={(e) => setNewName(e.target.value)} />
              <Input className="h-8 w-80" placeholder="List link (https://…)" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} />
              <Input className="h-8 w-44" placeholder="Phone links contain (optional)" value={newContains} onChange={(e) => setNewContains(e.target.value)} />
              <Button size="sm" disabled={adding || !/^https?:\/\//i.test(newUrl.trim())} onClick={() => addSite()}>{adding ? '…' : 'Add website'}</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted-foreground">One click to test:</span>
              {[
                ['TechX', 'https://techx.pk/category/mobile-review-and-specs/'],
                ['UrduPoint', 'https://www.urdupoint.com/mobile/'],
                ['Hamariweb', 'https://hamariweb.com/mobiles/'],
              ].map(([n, u]) => <Button key={n} size="sm" variant="outline" className="h-7" disabled={adding} onClick={() => addSite(n, u, '')}>{n}</Button>)}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Only brands containing (optional, comma separated):</span>
            <Input className="h-8 w-64" placeholder="vivo, samsung, infinix" value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">Paused / blocked websites:</span>
            <select className="h-7 rounded-md border bg-background px-2" value={pausedAt} onChange={(e) => { const v = e.target.value as 'bottom' | 'top' | 'mine'; setPausedAt(v); window.localStorage.setItem('ms-paused-at', v) }}>
              <option value="bottom">show at the bottom</option>
              <option value="top">show at the top</option>
              <option value="mine">keep my order</option>
            </select>
          </div>
          <div className="overflow-hidden rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left text-xs"><tr><th className="p-2">Use</th><th className="p-2">Website</th><th className="p-2">Models read</th><th className="p-2">Brands</th><th className="p-2">Your limits (0 = none)</th><th className="p-2">State</th><th className="p-2" /></tr></thead>
              <tbody>
                {shownSources.map((s, idx) => (
                  <tr key={s.id} className="border-t">
                    <td className="p-2"><input type="checkbox" checked={use[s.id] !== false} onChange={(e) => setUse((u) => ({ ...u, [s.id]: e.target.checked }))} /></td>
                    <td className="p-2 font-medium">
                      <span className="mr-2 inline-flex flex-col leading-none">
                        <button className="text-muted-foreground hover:text-foreground disabled:opacity-30" title="Move up" disabled={idx === 0} onClick={() => moveSource(s.id, -1)}>▲</button>
                        <button className="text-muted-foreground hover:text-foreground disabled:opacity-30" title="Move down" disabled={idx === shownSources.length - 1} onClick={() => moveSource(s.id, 1)}>▼</button>
                      </span>
                      {s.label} <span className="text-xs text-muted-foreground">({s.short})</span>
                    </td>
                    <td className="p-2">{s.models}</td>
                    <td className="p-2">{s.brandsDone} / {s.brands || '?'}</td>
                    <td className="p-2 text-xs">
                      {s.throttle && (
                        <div className="flex flex-wrap items-center gap-1">
                          <input key={id(s, 'h')} type="number" min={0} className="h-7 w-14 rounded border bg-background px-1" defaultValue={s.throttle.perHour} title="Pages per hour (0 = no limit)" onBlur={(e) => Number(e.target.value) !== s.throttle!.perHour && saveThrottle(s.id, { perHour: Number(e.target.value) })} />/hr
                          <input key={id(s, 'd')} type="number" min={0} className="h-7 w-16 rounded border bg-background px-1" defaultValue={s.throttle.perDay} title="Pages per day (0 = no limit)" onBlur={(e) => Number(e.target.value) !== s.throttle!.perDay && saveThrottle(s.id, { perDay: Number(e.target.value) })} />/day
                          <input key={id(s, 'g')} type="number" min={0} className="h-7 w-12 rounded border bg-background px-1" defaultValue={s.throttle.gapSec} title="Seconds to wait between pages (0 = automatic)" onBlur={(e) => Number(e.target.value) !== s.throttle!.gapSec && saveThrottle(s.id, { gapSec: Number(e.target.value) })} />s gap
                          <span className="text-muted-foreground">used {s.throttle.usedHour}/h · {s.throttle.usedDay}/d</span>
                        </div>
                      )}
                    </td>
                    <td className="p-2">{s.blocked ? <Badge variant="destructive" className="whitespace-normal">paused: {s.blockedReason} ({s.blockedMinutes} min)</Badge> : <Badge variant="secondary">ready</Badge>}</td>
                    <td className="p-2 text-right">
                      {s.custom && scanning !== s.id && <Button size="sm" variant="ghost" className="mr-1 text-destructive" disabled={!!scanning} onClick={() => removeSite(s.id, s.label)}>Remove</Button>}
                      {scanning === s.id ? (
                        <Button size="sm" variant="outline" onClick={() => { stopScan.current = true }}>Stop</Button>
                      ) : (
                        <Button size="sm" onClick={() => scanSource(s.id)} disabled={!!scanning || s.blocked}>Read model list</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {scanLog.length > 0 && <div className="max-h-32 overflow-auto rounded-md border bg-muted/30 p-3 font-mono text-xs space-y-0.5">{scanLog.map((l, i) => <div key={i}>{l}</div>)}</div>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">2. Phones found</CardTitle>
          <CardDescription>
            {total} listed{onlyNew ? ` (${onSiteCount} already on your site are hidden)` : ''}. The letters are the websites of the table above (G = GSMArena, M = MyGSM, P = ProPakistani, W = PhoneWorld, H = WhatMobile, S = Smartprix, Z = Zain Mobiles, others as you named them); a lit letter means that site has the phone.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input className="w-56 pl-8" placeholder="Search model…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} /> Hide phones already on the site</label>
            <label className="text-sm">On at least
              <select className="mx-1 rounded-md border bg-background px-2 py-1" value={minSources} onChange={(e) => setMinSources(Number(e.target.value))}>
                {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
              </select> site(s)
            </label>
            <label className="text-sm">Per run
              <select className="ml-1 rounded-md border bg-background px-2 py-1" value={batch} onChange={(e) => setBatch(Number(e.target.value))} disabled={importing}>
                {[5, 10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <Button onClick={runImport} disabled={importing || picked.size === 0}>
              {importing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importing…</> : `Import ${Math.min(batch, picked.size)} selected as Draft`}
            </Button>
            {importing && <Button variant="outline" onClick={() => { stopImport.current = true }}>Stop</Button>}
          </div>

          {logs.length > 0 && <div className="max-h-40 overflow-auto rounded-md border bg-muted/30 p-3 font-mono text-xs space-y-0.5">{logs.map((l, i) => <div key={i}>{l}</div>)}</div>}

          <div className="max-h-[460px] overflow-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-muted text-left text-xs">
                <tr>
                  <th className="p-2 w-8"><input type="checkbox" checked={rows.length > 0 && rows.every((r) => picked.has(r.key))} onChange={(e) => setPicked(e.target.checked ? new Set(rows.map((r) => r.key)) : new Set())} /></th>
                  <th className="p-2">Phone</th><th className="p-2">Found on</th><th className="p-2">Site</th><th className="p-2" />
                </tr>
              </thead>
              <tbody>
                {loadingRows && <tr><td className="p-3 text-muted-foreground" colSpan={5}>Loading…</td></tr>}
                {!loadingRows && rows.length === 0 && <tr><td className="p-3 text-muted-foreground" colSpan={5}>No phones yet. Press “Read model list” above for at least one website.</td></tr>}
                {rows.map((r) => (
                  <tr key={r.key} className="border-t">
                    <td className="p-2"><input type="checkbox" checked={picked.has(r.key)} onChange={() => toggle(r.key)} /></td>
                    <td className="p-2">{r.name}</td>
                    <td className="p-2">{(sources.length ? sources.map((x) => [x.id, x.short]) : []).map(([id, s]) => chip(s, r.sources.includes(id)))}</td>
                    <td className="p-2">{r.onSite === 'yes' ? <Badge>on site</Badge> : r.onSite === 'legacy' ? <Badge variant="destructive">old data</Badge> : <span className="text-xs text-muted-foreground">new</span>}</td>
                    <td className="p-2 text-right"><Button size="sm" variant="outline" disabled={!!previewing} onClick={() => doPreview(r)}>{previewing === r.key ? '…' : 'Preview merge'}</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Button size="sm" variant="outline" disabled={page <= 1 || loadingRows} onClick={() => loadRows(page - 1)}>Previous</Button>
            <span>Page {page} of {Math.max(1, Math.ceil(total / 50))}</span>
            <Button size="sm" variant="outline" disabled={page * 50 >= total || loadingRows} onClick={() => loadRows(page + 1)}>Next</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Saved phones</CardTitle>
          <CardDescription>Every phone you add a page to is kept here (also the ones you press "Save phone" on). Next time, import it with one click; the pages you added are remembered.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {saved.length === 0 ? <div className="text-sm text-muted-foreground">Nothing saved yet. Preview a phone and add a page, or press "Save phone".</div> : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" disabled={!!savedBusy || !saved.some((s) => s.onSite !== 'yes')} onClick={() => savedImport(saved.filter((s) => s.onSite !== 'yes'))}>
                  {savedBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Import all not yet on the site as Draft'}
                </Button>
                {savedBusy && <Button size="sm" variant="outline" onClick={() => { stopImport.current = true }}>Stop</Button>}
              </div>
              <div className="overflow-hidden rounded-md border">
                <table className="w-full text-sm">
                  <tbody>
                    {saved.map((s) => (
                      <tr key={s.key} className="border-t first:border-t-0">
                        <td className="p-2 font-medium">{s.name}</td>
                        <td className="p-2 text-xs text-muted-foreground">{s.pages.length ? 'Pages added: ' + s.pages.join(', ') : 'No pages added'}</td>
                        <td className="p-2">{s.onSite === 'yes' ? <Badge variant="secondary">on site</Badge> : s.onSite === 'legacy' ? <Badge variant="outline">old data</Badge> : <Badge variant="outline">not on site</Badge>}</td>
                        <td className="p-2 text-right space-x-1">
                          <Button size="sm" variant="outline" disabled={!!savedBusy} onClick={() => { const row = rows.find((x) => x.key === s.key) || ({ key: s.key, name: s.name, sources: [], onSite: 'no' } as Row); doPreview(row) }}>Preview</Button>
                          <Button size="sm" disabled={!!savedBusy} onClick={() => savedImport([s])}>Import as Draft</Button>
                          <Button size="sm" variant="ghost" disabled={!!savedBusy} onClick={async () => { await call('POST', '/api/admin/multisource', { action: 'unsave', key: s.key }); loadSaved() }}>Remove</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {preview && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-base">Preview: {preview.name}<Button size="sm" variant="outline" onClick={async () => { await call('POST', '/api/admin/multisource', { action: 'save', key: preview.key, name: preview.name }); loadSaved(); toast({ title: 'Saved', description: 'Added to Saved phones.' }) }}>Save phone</Button></CardTitle>
            <CardDescription>
              Nothing is saved by a preview. {preview.used.map((u) => `${u.label}: ${u.fields} fields${u.cached ? ' (remembered)' : ''}`).join(' · ')}
              {preview.errors.length > 0 && <span className="block text-destructive">{preview.errors.map((e) => `${e.source}: ${e.error}`).join(' · ')}</span>}
              {!preview.ok && <span className="block text-destructive">{preview.error}</span>}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 rounded-md border border-dashed p-3 text-xs space-y-2">
              <div className="font-medium">Add specs yourself from 1, 2 or 3 more websites (also for sites that block automatic reading).</div>
              <div className="text-muted-foreground">Easiest: paste only the link of the phone page and press "Add from link" (we read that one page; if the site refuses, you will be told). Otherwise open the phone on a website in your own browser, select its specifications (or Ctrl+A) and Ctrl+C, then paste below, pick the site name and press "Add this page". Repeat for the next website. Everything is merged automatically with the other sources: the value most sites agree on wins, and any extra rows go to "More specifications". Pasting text requests nothing from those sites.</div>
              {preview.used.filter((u) => u.source.startsWith('manual:')).length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span>Added by you:</span>
                  {preview.used.filter((u) => u.source.startsWith('manual:')).map((u) => (
                    <Badge key={u.source} variant="secondary" className="gap-1">
                      {u.label.replace(' (added by you)', '')} · {u.fields} rows
                      <button className="ml-1 text-destructive" title="Remove" onClick={async () => { await call('POST', '/api/admin/multisource', { action: 'manual', key: preview.key, label: u.source.slice(7), remove: true }); const row = rows.find((x) => x.key === preview.key); if (row) doPreview(row) }}>×</button>
                    </Badge>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <select className="h-8 rounded-md border bg-background px-2" value={mLabel} onChange={(e) => setMLabel(e.target.value)}>
                  {['Auto', 'Hamariweb', 'UrduPoint', 'WhatMobile', 'PhoneArena', '91mobiles', 'Other site'].map((x) => <option key={x}>{x}</option>)}
                </select>
                <Input className="h-8 w-72" placeholder="Page link (https://…)" value={mUrl} onChange={(e) => setMUrl(e.target.value)} />
                <Button size="sm" disabled={mBusy || (mHtml.trim().length < 40 && !/^https?:\/\//i.test(mUrl.trim()))} onClick={addManual}>{mBusy ? '…' : mHtml.trim().length < 40 ? 'Add from link' : 'Add this page'}</Button>
              </div>
              <textarea className="h-24 w-full rounded-md border bg-background p-2 font-mono" placeholder="Paste the page here" value={mHtml} onChange={(e) => setMHtml(e.target.value)} />
            </div>
            <div className="max-h-96 overflow-auto rounded-md border">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-muted text-left"><tr><th className="p-2">Field</th><th className="p-2">Value used</th><th className="p-2">From</th><th className="p-2">Other values seen</th></tr></thead>
                <tbody>
                  {Object.entries(preview.fields).map(([k, f]) => (
                    <tr key={k} className="border-t align-top">
                      <td className="p-2 font-medium">{k}</td>
                      <td className="p-2">{f.value.slice(0, 160)}</td>
                      <td className="p-2">{f.from.join(', ')}</td>
                      <td className="p-2 text-muted-foreground">{f.others.map((o) => `${o.value.slice(0, 60)} (${o.from.join(', ')})`).join(' | ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
