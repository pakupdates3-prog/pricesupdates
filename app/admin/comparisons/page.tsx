'use client'

import * as React from 'react'
import { ArrowRightLeft, Loader2, Search, Trash2, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'

interface KindStat { key: string; label: string; devices: number; devicesPublished: number; draft: number; published: number; ready: boolean }
interface Pair { aId: string; bId: string; aTitle: string; bTitle: string; slug: string }
interface Light { id: string; title: string; slug: string; status: string }
interface Item { id: string; title: string; slug: string; status: string }

async function api(body: any) {
  const res = await fetch('/api/admin/comparisons', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const d = await res.json().catch(() => ({ error: 'Server error (' + res.status + ')' }))
  if (!res.ok && !d.error && !d.reason) d.error = 'Failed'
  return { ok: res.ok, d }
}

function DevicePicker({ kind, label, value, onPick }: { kind: string; label: string; value: Light | null; onPick: (l: Light | null) => void }) {
  const [q, setQ] = React.useState('')
  const [rows, setRows] = React.useState<Light[]>([])
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => {
    if (!open) return
    const t = setTimeout(async () => {
      const r = await fetch('/api/admin/comparisons?devices=' + kind + '&q=' + encodeURIComponent(q))
      const d = await r.json().catch(() => ({ devices: [] }))
      setRows(d.devices || [])
    }, 250)
    return () => clearTimeout(t)
  }, [q, open, kind])
  return (
    <div className="relative space-y-1">
      <div className="text-xs font-medium">{label}</div>
      {value ? (
        <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
          <span className="font-medium">{value.title}</span>
          <button className="text-xs text-primary" onClick={() => { onPick(null); setQ('') }}>Change</button>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true) }} placeholder="Search title…" className="pl-8" />
          </div>
          {open && (
            <div className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-background shadow-lg">
              {rows.length === 0 && <div className="p-3 text-xs text-muted-foreground">No articles found.</div>}
              {rows.map((r) => (
                <button key={r.id} className="block w-full px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => { onPick(r); setOpen(false) }}>
                  {r.title} <span className="text-xs text-muted-foreground">{r.status === 'PUBLISHED' ? '' : '(draft)'}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function ComparisonsPage() {
  const { toast } = useToast()
  const [kinds, setKinds] = React.useState<KindStat[]>([])
  const [loading, setLoading] = React.useState(true)
  const [kind, setKind] = React.useState<string>('mobile')
  const [per, setPer] = React.useState(6)
  const [mode, setMode] = React.useState<'auto' | 'draft' | 'published'>('auto')
  const [plan, setPlan] = React.useState<{ total: number; pairs: Pair[] } | null>(null)
  const [planning, setPlanning] = React.useState(false)
  const [run, setRun] = React.useState<{ running: boolean; done: number; created: number; skipped: string[] } | null>(null)
  const stop = React.useRef(false)
  const [pa, setPa] = React.useState<Light | null>(null)
  const [pb, setPb] = React.useState<Light | null>(null)
  const [pairBusy, setPairBusy] = React.useState(false)
  const [items, setItems] = React.useState<Item[]>([])
  const [itemTotal, setItemTotal] = React.useState(0)
  const [q, setQ] = React.useState('')

  const loadKinds = React.useCallback(async () => {
    const r = await fetch('/api/admin/comparisons')
    const d = await r.json().catch(() => ({ kinds: [] }))
    setKinds(d.kinds || [])
    setLoading(false)
  }, [])
  const loadItems = React.useCallback(async () => {
    const r = await fetch('/api/admin/comparisons?kind=' + kind + '&q=' + encodeURIComponent(q))
    const d = await r.json().catch(() => ({ items: [], total: 0 }))
    setItems(d.items || [])
    setItemTotal(d.total || 0)
  }, [kind, q])
  React.useEffect(() => { loadKinds() }, [loadKinds])
  React.useEffect(() => { loadItems() }, [loadItems])
  React.useEffect(() => { setPlan(null); setPa(null); setPb(null) }, [kind])

  const current = kinds.find((k) => k.key === kind)

  const findPairs = async () => {
    setPlanning(true)
    try {
      const { ok, d } = await api({ action: 'plan', kind, perDevice: per })
      if (!ok) { toast({ title: 'Failed', description: d.error, variant: 'destructive' }); return }
      setPlan({ total: d.total, pairs: d.pairs })
    } finally { setPlanning(false) }
  }

  const createAll = async () => {
    if (!plan || plan.pairs.length === 0) return
    stop.current = false
    const todo = plan.pairs
    const state = { running: true, done: 0, created: 0, skipped: [] as string[] }
    setRun({ ...state })
    for (let i = 0; i < todo.length && !stop.current; i += 10) {
      const { d } = await api({ action: 'generate', kind, mode, pairs: todo.slice(i, i + 10) })
      if (!d.results) { state.skipped.push(d.error || 'Server error'); break }
      state.done = Math.min(todo.length, i + 10)
      state.created += d.created
      d.results.forEach((r: any) => { if (!r.ok && r.reason) state.skipped.push(r.reason) })
      setRun({ ...state })
    }
    setRun({ ...state, running: false })
    setPlan(null)
    loadKinds(); loadItems()
  }

  const createOne = async () => {
    if (!pa || !pb) return
    setPairBusy(true)
    try {
      const { ok, d } = await api({ action: 'pair', kind, aId: pa.id, bId: pb.id, mode })
      if (!ok) { toast({ title: 'Not created', description: d.reason || d.error, variant: 'destructive' }); return }
      toast({ title: d.created ? 'Comparison created' : 'Already exists', description: d.slug + ' (' + d.status + ')' })
      setPa(null); setPb(null)
      loadKinds(); loadItems()
    } finally { setPairBusy(false) }
  }

  const publishReady = async () => {
    const { d } = await api({ action: 'publish-ready', kind })
    toast({ title: (d.published || 0) + ' comparison(s) published', description: (d.waiting || 0) + ' still waiting for their articles to be published.' })
    loadKinds(); loadItems()
  }

  const remove = async (id: string) => {
    if (!confirm('Delete this comparison? The two articles are not touched.')) return
    await api({ action: 'delete', id })
    loadKinds(); loadItems()
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><ArrowRightLeft className="h-6 w-6" /> Comparisons</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Builds side-by-side comparison pages from the specifications already inside your articles (nothing is invented). Pick a kind, find pairs, create them as drafts or publish.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading && <Loader2 className="h-5 w-5 animate-spin" />}
        {kinds.map((k) => (
          <button key={k.key} onClick={() => setKind(k.key)} className={`rounded-xl border p-3 text-left transition ${kind === k.key ? 'border-primary ring-1 ring-primary' : 'hover:bg-muted/50'} ${k.devices === 0 ? 'opacity-60' : ''}`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">{k.label}</span>
              {!k.ready && <Badge variant="outline" className="text-[10px]">needs articles</Badge>}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{k.devices} articles · {k.published} published · {k.draft} draft comparisons</div>
          </button>
        ))}
      </div>

      {current && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{current.label} comparisons</CardTitle>
            <CardDescription>
              {current.ready ? `${current.devices} articles found (${current.devicesPublished} published).` : 'Import or publish more articles in this category first; at least two are needed.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-xs space-y-1">
                <div className="font-medium">Comparisons per article</div>
                <select value={per} onChange={(e) => setPer(Number(e.target.value))} className="h-9 rounded-md border bg-background px-2 text-sm">
                  {[2, 3, 4, 6, 8, 10, 12].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="text-xs space-y-1">
                <div className="font-medium">Status</div>
                <select value={mode} onChange={(e) => setMode(e.target.value as any)} className="h-9 rounded-md border bg-background px-2 text-sm">
                  <option value="auto">Publish when both articles are published, otherwise draft</option>
                  <option value="draft">Always draft</option>
                  <option value="published">Always published</option>
                </select>
              </label>
              <Button onClick={findPairs} disabled={!current.ready || planning}>
                {planning && <Loader2 className="mr-1 h-4 w-4 animate-spin" />} Find comparisons to create
              </Button>
              <Button variant="outline" onClick={publishReady}>Publish ready drafts</Button>
            </div>

            {plan && (
              <div className="rounded-lg border p-3 space-y-2">
                <div className="text-sm font-medium">{plan.total} new comparisons can be created.</div>
                {plan.total > 0 && (
                  <>
                    <ul className="text-xs text-muted-foreground list-disc pl-5">
                      {plan.pairs.slice(0, 6).map((p) => <li key={p.slug}>{p.aTitle} vs {p.bTitle}</li>)}
                      {plan.total > 6 && <li>…and {plan.total - 6} more</li>}
                    </ul>
                    <Button onClick={createAll} disabled={run?.running}>Create all {plan.total}</Button>
                  </>
                )}
              </div>
            )}

            {run && (
              <div className="rounded-lg border p-3 text-sm space-y-1">
                <div>{run.done} pairs processed · {run.created} created{run.running ? '…' : ' · finished'}</div>
                {run.skipped.length > 0 && <div className="text-xs text-muted-foreground">{run.skipped.length} skipped. First reason: {run.skipped[0]}</div>}
                {run.running && <Button size="sm" variant="outline" onClick={() => { stop.current = true }}>Stop</Button>}
              </div>
            )}

            <div className="rounded-lg border p-3 space-y-3">
              <div className="text-sm font-medium">Make one comparison by hand (any two articles)</div>
              <div className="grid gap-3 md:grid-cols-2">
                <DevicePicker kind={kind} label="First article" value={pa} onPick={setPa} />
                <DevicePicker kind={kind} label="Second article" value={pb} onPick={setPb} />
              </div>
              <Button onClick={createOne} disabled={!pa || !pb || pa.id === pb.id || pairBusy}>
                {pairBusy && <Loader2 className="mr-1 h-4 w-4 animate-spin" />} Create comparison
              </Button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="text-sm font-medium">Existing ({itemTotal})</div>
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="h-8 w-56 text-xs" />
              </div>
              {items.length === 0 && <p className="text-xs text-muted-foreground">No comparisons yet.</p>}
              {items.map((i) => (
                <div key={i.id} className="flex items-center justify-between gap-2 rounded border px-3 py-2 text-sm">
                  <span>{i.title}</span>
                  <span className="flex items-center gap-2">
                    <Badge variant={i.status === 'PUBLISHED' ? 'default' : 'secondary'}>{i.status === 'PUBLISHED' ? 'Published' : 'Draft'}</Badge>
                    <a href={'/posts/' + i.slug} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground"><ExternalLink className="h-4 w-4" /></a>
                    <button onClick={() => remove(i.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
