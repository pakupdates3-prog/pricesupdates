'use client'

import * as React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface Cat { slug: string; label: string; group: string }
interface Count { slug: string; products: number; websites: number; sites: { host: string; n: number }[] }
interface Job { running: boolean; category: string; status: string; log: string[]; stat: { saved: number; same: number; skipped: number; failed: number } }

const OWN_PAGE = [
  { href: '/admin/multi-source', label: 'Mobile Phones', note: 'many phone websites' },
  { href: '/admin/laptop-import', label: 'Laptops', note: 'laptop websites' },
]

export default function DataImportPage() {
  const [cats, setCats] = React.useState<Cat[]>([])
  const [counts, setCounts] = React.useState<Count[]>([])
  const [job, setJob] = React.useState<Job | null>(null)
  const [category, setCategory] = React.useState('refrigerator')
  const [maxTotal, setMaxTotal] = React.useState(5000)
  const [error, setError] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  const load = React.useCallback(async () => {
    const r = await fetch('/api/admin/catalog')
    if (!r.ok) return
    const d = await r.json()
    setCats(d.categories)
    setCounts(d.overview.categories)
    setJob(d.job)
  }, [])

  React.useEffect(() => { load() }, [load])
  React.useEffect(() => {
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [load])

  const act = async (action: 'start' | 'stop') => {
    setBusy(true)
    setError('')
    const r = await fetch('/api/admin/catalog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, category, maxTotal }) })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) setError(d.error || 'Failed')
    await load()
    setBusy(false)
  }

  const groups = [...new Set(cats.map((c) => c.group))]
  const count = (slug: string) => counts.find((c) => c.slug === slug)
  const running = !!job?.running

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Data Import</h1>
        <p className="text-sm text-slate-500">Choose one category and only that category is imported. Products are saved as Draft.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        {OWN_PAGE.map((p) => (
          <Link key={p.href} href={p.href} className="rounded-lg border px-4 py-3 text-sm hover:bg-slate-50">
            <span className="font-semibold">{p.label}</span>
            <span className="block text-xs text-slate-500">Open its own import ({p.note})</span>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-lg border p-4">
        <label className="text-sm">
          <span className="mb-1 block font-medium">Category</span>
          <select className="h-9 rounded-md border bg-white px-2 py-0 text-sm" value={running ? job!.category : category} disabled={running} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories below</option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {cats.filter((c) => c.group === g).map((c) => (
                  <option key={c.slug} value={c.slug}>{c.label}{count(c.slug) ? ` (${count(c.slug)!.products})` : ''}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">How many</span>
          <input type="number" min={1} max={100000} className="h-9 w-28 rounded-md border px-2 text-sm" value={maxTotal} disabled={running} onChange={(e) => setMaxTotal(Number(e.target.value))} />
        </label>
        {running
          ? <Button disabled={busy} variant="destructive" onClick={() => act('stop')}>Stop</Button>
          : <Button disabled={busy} onClick={() => act('start')}>Start import</Button>}
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}
      {job && (running || job.log.length > 0) && (
        <div className="rounded-lg border p-4 text-sm">
          <p className="font-medium">{job.status || 'Stopped'}</p>
          <p className="text-slate-500">Saved {job.stat.saved} · Already on site {job.stat.same} · Skipped {job.stat.skipped} · Failed {job.stat.failed}</p>
          <ul className="mt-2 max-h-64 space-y-0.5 overflow-auto text-xs text-slate-600">
            {job.log.map((l, i) => <li key={i}>{l}</li>)}
          </ul>
        </div>
      )}

      {count(category)?.sites && (
        <div className="rounded-lg border p-4 text-sm">
          <h2 className="mb-2 font-semibold">Websites for {cats.find((c) => c.slug === category)?.label} ({count(category)!.websites})</h2>
          <div className="flex flex-wrap gap-2">
            {count(category)!.sites.map((s) => (
              <a key={s.host} href={`https://${s.host}`} target="_blank" rel="noreferrer" className="rounded-md border px-2 py-1 hover:bg-slate-50">
                {s.host} <span className="text-slate-500">({s.n})</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-2 font-semibold">What the websites have</h2>
        {counts.length === 0 && <p className="text-sm text-slate-500">The websites are read the first time you press Start import.</p>}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {cats.filter((c) => count(c.slug)).map((c) => (
            <button key={c.slug} type="button" disabled={running} onClick={() => setCategory(c.slug)} className={`rounded-lg border px-3 py-2 text-left text-sm ${category === c.slug ? 'border-blue-600 bg-blue-50' : 'hover:bg-slate-50'}`}>
              <span className="block font-medium">{c.label}</span>
              <span className="text-xs text-slate-500">{count(c.slug)!.products} products · {count(c.slug)!.websites} websites</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
