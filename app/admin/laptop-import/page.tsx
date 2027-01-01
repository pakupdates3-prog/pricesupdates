'use client'

import * as React from 'react'
import { Laptop, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

interface Source { id: string; label: string; note: string; total: number; waiting: number; brands: { brand: string; count: number }[] }
interface Job { running: boolean; stat: { saved: number; same: number; skipped: number; failed: number }; done: number; status: string; log: string[] }
interface Preview { name: string; url: string; image: string; specs: Record<string, string>; extra: number; enough: boolean }

async function api(body?: unknown) {
  try {
    const res = await fetch('/api/admin/laptops', body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)
    return { ok: res.ok, d: (await res.json().catch(() => ({ error: 'Server error (' + res.status + ')' }))) as any }
  } catch (e: any) { return { ok: false, d: { error: e?.message || 'Network error' } as any } }
}

export default function LaptopImportPage() {
  const [sources, setSources] = React.useState<Source[]>([])
  const [job, setJob] = React.useState<Job | null>(null)
  const [source, setSource] = React.useState('all')
  const [watch, setWatch] = React.useState(true)
  const [brand, setBrand] = React.useState('')
  const [maxTotal, setMaxTotal] = React.useState(5000)
  const [busy, setBusy] = React.useState('')
  const [msg, setMsg] = React.useState('')
  const [preview, setPreview] = React.useState<Preview | null>(null)
  const brandMap = new Map<string, number>()
  sources.filter((s) => source === 'all' || s.id === source).forEach((s) => s.brands.forEach((b) => brandMap.set(b.brand, (brandMap.get(b.brand) || 0) + b.count)))
  const brands = [...brandMap.entries()].sort((a, b) => b[1] - a[1])
  const waitingCount = sources.filter((s) => source === 'all' || s.id === source).reduce((n, s) => n + s.waiting, 0)
  const running = !!job?.running

  const load = React.useCallback(async () => {
    const r = await api()
    if (r.ok) { setSources(r.d.sources); setJob(r.d.job) }
  }, [])
  React.useEffect(() => {
    load()
    const t = setInterval(load, 4000)
    return () => clearInterval(t)
  }, [load])

  const act = async (action: string, id = source) => {
    setBusy(action + id); setMsg('')
    const r = await api({ action, source: id, brand, maxTotal, watch })
    setBusy('')
    if (!r.ok) setMsg(r.d.error || 'Failed')
    if (action === 'preview') setPreview(r.ok ? r.d : null)
    load()
  }

  const st = job?.stat || { saved: 0, same: 0, skipped: 0, failed: 0 }
  return (
    <div className="space-y-4 max-w-4xl">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold"><Laptop className="h-5 w-5" /> Laptop Import</h1>
        <p className="text-sm text-muted-foreground">Only laptops. Mobile phones have their own page. Everything is saved as <b>Draft</b>; nothing goes public.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Step 1: Read the laptop list</CardTitle>
          <CardDescription>Do this once, and again when you want newly launched laptops.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {sources.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3">
              <div>
                <div className="font-medium">{s.label}</div>
                <div className="text-xs text-muted-foreground">{s.note}. {s.total ? `${s.total} in the list, ${s.waiting} waiting.` : 'List not read yet.'}</div>
              </div>
              <Button size="sm" variant="outline" disabled={!!busy || running} onClick={() => act('readlist', s.id)}>
                {busy === 'readlist' + s.id && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Read list
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Step 2: Choose and check one laptop</CardTitle>
          <CardDescription>The check shows what would be saved. Nothing is written.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5">Website
              <select className="h-9 rounded-md border bg-background px-2 py-0" disabled={running} value={source} onChange={(e) => { setSource(e.target.value); setBrand(''); setPreview(null) }}>
                <option value="all">All websites</option>
                {sources.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-1.5">Brand
              <select className="h-9 rounded-md border bg-background px-2 py-0" disabled={running} value={brand} onChange={(e) => { setBrand(e.target.value); setPreview(null) }}>
                <option value="">All brands ({waitingCount})</option>
                {brands.map(([name, count]) => <option key={name} value={name}>{name} ({count})</option>)}
              </select>
            </label>
            <Button size="sm" variant="outline" disabled={!!busy} onClick={() => act('preview')}>
              {busy === 'preview' + source && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Check next laptop
            </Button>
          </div>
          {preview && (
            <div className="rounded-md border p-3 space-y-2">
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {preview.image && <img src={preview.image} alt="" className="h-20 w-28 object-contain" referrerPolicy="no-referrer" />}
                <div>
                  <div className="font-medium">{preview.name}</div>
                  <a href={preview.url} target="_blank" rel="noreferrer" className="text-xs underline">Open source page</a>
                  <div className={preview.enough ? 'text-xs text-emerald-600' : 'text-xs text-red-600'}>{preview.enough ? `Good to import (${preview.extra} extra rows)` : 'Too few specs, it would be skipped'}</div>
                </div>
              </div>
              <dl className="grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
                {Object.entries(preview.specs).map(([k, v]) => <div key={k}><dt className="inline font-medium">{k}: </dt><dd className="inline text-muted-foreground">{v}</dd></div>)}
              </dl>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Step 3: Import</CardTitle>
          <CardDescription>Runs on the server, so you can close this page. Newest laptops first.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5">How many <Input type="number" min={1} max={100000} className="h-8 w-24" disabled={running} value={maxTotal} onChange={(e) => setMaxTotal(Math.max(1, Number(e.target.value) || 1))} /></label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={watch} disabled={running} onChange={(e) => setWatch(e.target.checked)} /> Keep adding new laptops</label>
            <Button disabled={running || !!busy} onClick={() => act('start')}>{running && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}{running ? 'Running' : 'Start import'}</Button>
            {running && <Button variant="outline" onClick={() => act('stop')}>Stop</Button>}
            <span className="text-xs text-muted-foreground">{st.saved} saved · {st.same} already there · {st.skipped} skipped · {st.failed} failed</span>
          </div>
          {msg && <div className="text-xs font-medium text-red-600">{msg}</div>}
          {job?.status && <div className="text-xs font-medium text-blue-600">{job.status}</div>}
          {job && job.log.length > 0 && <div className="max-h-64 overflow-auto rounded-md border bg-muted/30 p-3 font-mono text-xs space-y-0.5">{job.log.map((l, i) => <div key={i}>{l}</div>)}</div>}
        </CardContent>
      </Card>
    </div>
  )
}
