'use client'

import * as React from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

type State = 'pending' | 'newdata' | 'updated'
interface Item { key: string; name: string; sources: number; state: State; at?: string; added?: number; newFrom: string[]; post: { id: string; slug: string; status: string } | null }

async function api(body: unknown) {
  try {
    const res = await fetch('/api/admin/multisource', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    return { ok: res.ok, status: res.status, d: await res.json().catch(() => ({})) }
  } catch (e: any) { return { ok: false, status: 0, d: { error: e?.message || 'Network error' } } }
}

const when = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '')

/**
 * Bulk "add the missing specs" for phones that are ALREADY on your site, from the normal (non-blocking) sites.
 * Existing specs, status, slug and categories stay; only missing specs are added. The three lists show what is left to do.
 */
export function BulkSpecUpdate({ sources }: { sources: string[] }) {
  const [minSources, setMinSources] = React.useState(2)
  const [limit, setLimit] = React.useState(25)
  const [gap, setGap] = React.useState(3)
  const [busy, setBusy] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [items, setItems] = React.useState<Item[]>([])
  const [tab, setTab] = React.useState<State>('pending')
  const [log, setLog] = React.useState<string[]>([])
  const stop = React.useRef(false)
  const add = (m: string) => setLog((p) => [m, ...p.slice(0, 200)])

  const load = React.useCallback(async (refresh = false) => {
    setLoading(true)
    const r = await api({ action: 'updstate', sources, minSources, refresh })
    setLoading(false)
    if (r.ok) setItems(r.d.items || [])
    else add('✗ Could not read the list: ' + (r.d.error || r.status))
  }, [sources, minSources])
  React.useEffect(() => { if (sources.length) load() }, [load, sources.length])

  const by = (s: State) => items.filter((i) => i.state === s)
  const pending = by('pending'), newdata = by('newdata'), updated = by('updated')

  const runList = async (list: Item[]) => {
    const todo = list.slice(0, limit)
    if (!todo.length) return
    setBusy(true); stop.current = false
    add(`Updating ${todo.length} of ${list.length} phones…`)
    let paused = 0
    for (const t of todo) {
      if (stop.current) { add('Stopped.'); break }
      const r = await api({ action: 'import', key: t.key, sources, dryRun: false })
      const msg: string = r.d?.saved?.message || r.d?.error || ''
      if (r.ok) {
        const n = /(\d+) missing spec/.exec(msg)?.[1]
        add(n ? `✓ ${t.name}: ${n} missing spec(s) added` : `= ${t.name}: nothing to add (already complete)`)
        paused = 0
        setItems((p) => p.map((x) => (x.key === t.key ? { ...x, state: 'updated', at: new Date().toISOString(), added: Number(n || 0), newFrom: [] } : x)))
      } else {
        add(`✗ ${t.name}: ${msg || 'failed'}`)
        if (/paused|blocked|limit/i.test(msg) && ++paused >= 3) { add('⛔ Sources are paused by their limit. Stopped on purpose; try later.'); break }
      }
      await new Promise((res) => setTimeout(res, Math.max(1, gap) * 1000))
    }
    setBusy(false)
    load(true)
  }

  const Row = ({ i, action }: { i: Item; action?: React.ReactNode }) => (
    <tr className="border-t">
      <td className="p-2 font-medium">{i.name}</td>
      <td className="p-2 text-xs text-muted-foreground">{i.sources} site(s){i.state === 'newdata' && i.newFrom.length ? ` · new: ${i.newFrom.join(', ')}` : ''}</td>
      <td className="p-2 text-xs">{i.post ? <Badge variant={i.post.status === 'PUBLISHED' ? 'default' : 'secondary'}>{i.post.status === 'PUBLISHED' ? 'Published' : 'Draft'}</Badge> : null}</td>
      <td className="p-2 text-xs text-muted-foreground">{i.at ? `${when(i.at)}${i.added ? ` · +${i.added} specs` : ''}` : ''}</td>
      <td className="p-2 text-right whitespace-nowrap">
        {action}
        {i.post && <a className="ml-2 text-xs text-blue-600 hover:underline" href={`/posts/${i.post.slug}?preview=true`} target="_blank" rel="noreferrer noopener">Preview</a>}
        {i.post && <a className="ml-2 text-xs text-blue-600 hover:underline" href={`/admin/posts/${i.post.id}`} target="_blank" rel="noreferrer noopener">Edit / Publish</a>}
      </td>
    </tr>
  )

  const shown = tab === 'pending' ? pending : tab === 'newdata' ? newdata : updated
  const tabBtn = (id: State, label: string, n: number, tone: string) => (
    <button onClick={() => setTab(id)} className={`rounded-md border px-3 py-1.5 text-sm ${tab === id ? 'border-primary bg-primary/10 font-semibold' : ''}`}>
      {label} <span className={`ml-1 rounded px-1.5 text-xs ${tone}`}>{n}</span>
    </button>
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><RefreshCw className="h-4 w-4 text-blue-500" /> Update specs of phones already on your site (bulk)</CardTitle>
        <CardDescription>
          Reads each phone again from the normal sites and adds only the specs your post is missing. Existing specs, status (Published/Draft), slug and categories stay as they are.
          When a site gets the phone later, or you paste a new page for it, the phone moves to "New data available".
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5" title="A phone is listed here only if this many websites have it. More sites = more specs to add.">Phones found on at least <Input type="number" min={1} max={8} className="h-8 w-14" value={minSources} onChange={(e) => setMinSources(Math.max(1, Number(e.target.value) || 1))} /> site(s)</label>
          <label className="flex items-center gap-1.5" title="How many phones one click updates. Keeps each run short and gentle on the sites.">Phones per click <Input type="number" min={1} max={200} className="h-8 w-16" value={limit} onChange={(e) => setLimit(Math.max(1, Math.min(200, Number(e.target.value) || 25)))} /></label>
          <label className="flex items-center gap-1.5" title="Pause between two phones, so the websites are not hit too fast.">Wait between phones <Input type="number" min={1} max={60} className="h-8 w-14" value={gap} onChange={(e) => setGap(Math.max(1, Number(e.target.value) || 3))} /> s</label>
          <Button size="sm" variant="outline" disabled={loading || busy} onClick={() => load(true)}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Refresh lists'}</Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tabBtn('pending', 'Need update', pending.length, 'bg-amber-100 text-amber-800')}
          {tabBtn('newdata', 'New data available', newdata.length, 'bg-blue-100 text-blue-800')}
          {tabBtn('updated', 'Updated - ready to publish', updated.length, 'bg-emerald-100 text-emerald-800')}
          <span className="text-xs text-muted-foreground">{items.length} phones on your site with the chosen sources</span>
        </div>

        {(tab === 'pending' || tab === 'newdata') && (
          <div className="flex items-center gap-2">
            <Button disabled={busy || shown.length === 0} onClick={() => runList(shown)}>{busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}{tab === 'pending' ? 'Update specs now' : 'Update with new data'} ({Math.min(limit, shown.length)} of {shown.length})</Button>
            {busy && <Button variant="outline" onClick={() => { stop.current = true }}>Stop</Button>}
          </div>
        )}

        {shown.length === 0 ? (
          <div className="rounded-md border border-dashed p-4 text-muted-foreground">
            {tab === 'pending' ? 'Nothing is waiting: every phone on your site was already updated.' : tab === 'newdata' ? 'No phone has new data right now.' : 'No phone has been updated yet.'}
          </div>
        ) : (
          <div className="max-h-96 overflow-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-muted text-left text-xs"><tr><th className="p-2">Phone</th><th className="p-2">Data</th><th className="p-2">On site</th><th className="p-2">Last update</th><th className="p-2" /></tr></thead>
              <tbody>
                {shown.map((i) => <Row key={i.key} i={i} action={tab !== 'updated' ? <Button size="sm" variant="outline" disabled={busy} onClick={() => runList([i])}>Update</Button> : undefined} />)}
              </tbody>
            </table>
          </div>
        )}

        {log.length > 0 && <div className="max-h-48 overflow-auto rounded-md border bg-muted/30 p-3 font-mono text-xs space-y-0.5">{log.map((l, i) => <div key={i}>{l}</div>)}</div>}
      </CardContent>
    </Card>
  )
}
