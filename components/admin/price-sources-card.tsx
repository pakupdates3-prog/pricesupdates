'use client'

import * as React from 'react'
import { Globe2, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/toaster'

interface Item { host: string; url: string; title: string; position: number }
interface List { country: string; code: string; syncedAt: string; items: Item[]; excluded: string[] }
interface Meta { countries: { name: string; code: string; currency: string }[]; categories: { id: string; label: string; ready: boolean }[]; synced?: { category: string; code: string; country: string; count: number; syncedAt: string }[] }

async function call(method: 'GET' | 'POST', url: string, body?: unknown) {
  try {
    const res = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined })
    const d = await res.json().catch(() => ({}))
    return { ok: res.ok && d.ok !== false, d }
  } catch (e: any) {
    return { ok: false, d: { error: e?.message || 'Network error' } }
  }
}

/** Price sources per country: the websites Google shows first for phone prices in that country. */
export function PriceSourcesCard({ existingHosts = [], targetLabel = '', onAdd }: { existingHosts?: string[]; targetLabel?: string; onAdd?: (urls: string[]) => void | Promise<void> }) {
  const { toast } = useToast()
  const [meta, setMeta] = React.useState<Meta | null>(null)
  const [country, setCountry] = React.useState('us')
  const [category, setCategory] = React.useState('mobile-phones')
  const [list, setList] = React.useState<List | null>(null)
  const [busy, setBusy] = React.useState(false)
  // websites already in Multi-Source (built-in ones and the ones you added there)
  const [msHosts, setMsHosts] = React.useState<string[]>([])
  const [msBusy, setMsBusy] = React.useState('')
  const loadMs = React.useCallback(async () => {
    const r = await call('GET', '/api/admin/multisource')
    if (r.ok) setMsHosts((r.d.sources || []).map((x: any) => String(x.host || '').replace(/^www\./, '').toLowerCase()).filter(Boolean))
  }, [])
  React.useEffect(() => { loadMs() }, [loadMs])
  const inMs = (host: string) => msHosts.some((h) => h === host || host.endsWith('.' + h) || h.endsWith('.' + host))
  const [tests, setTests] = React.useState<Record<string, { verdict: string; message: string } | 'running'>>({})
  const testSite = async (i: Item) => {
    setTests((t) => ({ ...t, [i.host]: 'running' }))
    const r = await call('POST', '/api/admin/multisource', { action: 'testsite', url: i.url })
    setTests((t) => ({ ...t, [i.host]: r.ok ? { verdict: r.d.verdict, message: r.d.message } : { verdict: 'failed', message: r.d.error || 'Test failed' } }))
  }
  const addToMs = async (i: Item) => {
    setMsBusy(i.host)
    const name = i.host.split('.')[0].replace(/^./, (c) => c.toUpperCase())
    const r = await call('POST', '/api/admin/multisource', { action: 'addsource', label: name, listUrl: i.url, contains: '' })
    setMsBusy('')
    if (!r.ok) { toast({ title: 'Could not add to Multi-Source', description: r.d.error, variant: 'destructive' }); return }
    toast({ title: 'Added to Multi-Source', description: name + ' is in the sources table there. Press "Read model list" on its row to test it; Remove it there if it does not work.', variant: 'success' })
    loadMs()
  }

  const loadMeta = React.useCallback(async () => {
    const r = await call('GET', '/api/admin/price-sources')
    if (r.ok) setMeta(r.d)
  }, [])
  const loadList = React.useCallback(async () => {
    const r = await call('GET', `/api/admin/price-sources?country=${country}&category=${category}`)
    if (r.ok) setList(r.d.list || null)
  }, [country, category])
  React.useEffect(() => { loadMeta() }, [loadMeta])
  React.useEffect(() => { loadList() }, [loadList])

  const sync = async () => {
    setBusy(true)
    const r = await call('POST', '/api/admin/price-sources', { action: 'sync', country, category })
    setBusy(false)
    if (!r.ok) { toast({ title: 'Sync failed', description: r.d.error, variant: 'destructive' }); return }
    setList(r.d.list)
    toast({ title: 'Synced', description: `${r.d.list.items.length} websites for ${r.d.list.country}.` })
    loadMeta()
  }
  const remove = async (host: string) => {
    const r = await call('POST', '/api/admin/price-sources', { action: 'remove', country, category, host })
    if (r.ok) setList(r.d.list)
  }
  const restore = async () => {
    const r = await call('POST', '/api/admin/price-sources', { action: 'restore', country, category })
    if (r.ok) { setList(r.d.list); toast({ title: 'Removed websites can come back on the next sync.' }) }
  }

  const cat = meta?.categories.find((c) => c.id === category)
  const cname = meta?.countries.find((c) => c.code === country)?.name || country

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle className="text-base font-semibold flex items-center gap-2"><Globe2 className="h-4 w-4 text-emerald-500" /> Price sources by country (Google)</CardTitle>
        <CardDescription>
          Pick a country and a category, press Sync: the websites Google shows first for prices in that country (top 30) become that country's price source list.
          Specs can come from anywhere, but prices should come from these real shops and price sites. Sync again any time for a fresh list; websites you remove stay excluded.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <select className="h-9 rounded-md border bg-background px-2" value={country} onChange={(e) => setCountry(e.target.value)}>
            {(meta?.countries || [{ name: 'United States', code: 'us', currency: 'USD' }]).map((c) => <option key={c.code} value={c.code}>{c.name} ({c.currency})</option>)}
          </select>
          <select className="h-9 rounded-md border bg-background px-2" value={category} onChange={(e) => setCategory(e.target.value)}>
            {(meta?.categories || [{ id: 'mobile-phones', label: 'Mobile Phones', ready: true }]).map((c) => <option key={c.id} value={c.id}>{c.label}{c.ready ? '' : ' (soon)'}</option>)}
          </select>
          <Button size="sm" disabled={busy || cat?.ready === false} onClick={sync}>
            {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />} Sync from Google
          </Button>
          {list && <span className="text-xs text-muted-foreground">Last sync: {new Date(list.syncedAt).toLocaleString()}</span>}
        </div>
        <div className="text-xs text-muted-foreground">Each sync uses 1 to 2 search credits (Serper key from Admin &gt; Search API Keys). Only Mobile Phones is ready; other categories come next.</div>

        {meta?.synced && meta.synced.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">Already synced:</span>
            {meta.synced.filter((s) => s.category === category).map((s) => (
              <button key={s.code} className="rounded-full border px-2 py-0.5 hover:bg-muted" onClick={() => setCountry(s.code)}>{s.country} · {s.count}</button>
            ))}
          </div>
        )}

        {list && list.items.length > 0 ? (
          <div className="overflow-hidden rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs"><tr><th className="p-2 w-10">#</th><th className="p-2">Website</th><th className="p-2">Page found</th><th className="p-2" /></tr></thead>
              <tbody>
                {list.items.map((i) => (
                  <tr key={i.host} className="border-t">
                    <td className="p-2 text-muted-foreground">{i.position}</td>
                    <td className="p-2 font-medium">{i.host}</td>
                    <td className="p-2 text-xs">
                      <a className="text-blue-600 hover:underline" href={i.url} target="_blank" rel="noreferrer noopener">{i.title || i.url}</a>
                      {tests[i.host] && tests[i.host] !== 'running' && (() => {
                        const t = tests[i.host] as { verdict: string; message: string }
                        const ok = t.verdict === 'works'
                        return <div className={'mt-1 ' + (ok ? 'text-green-600' : t.verdict === 'partial' ? 'text-amber-600' : 'text-destructive')}>{ok ? '✓ ' : t.verdict === 'partial' ? '≈ ' : '✗ '}{t.message}{ok ? ' Good for specs: press + Multi-Source.' : ' Not good for specs, but it can still be a price-only source: press Add (or Remove it).'}</div>
                      })()}
                    </td>
                    <td className="p-2 text-right whitespace-nowrap">
                      {onAdd && (existingHosts.includes(i.host)
                        ? <Badge variant="secondary" className="mr-1">In list</Badge>
                        : <Button size="sm" variant="outline" className="mr-1" onClick={() => onAdd([i.url])}>Add</Button>)}
                      <Button size="sm" variant="outline" className="mr-1" disabled={tests[i.host] === 'running'} onClick={() => testSite(i)}>{tests[i.host] === 'running' ? 'Testing…' : 'Test'}</Button>
                      {inMs(i.host)
                        ? <Badge variant="secondary" className="mr-1">In Multi-Source</Badge>
                        : <Button size="sm" variant="outline" className="mr-1" disabled={msBusy === i.host} onClick={() => addToMs(i)}>{msBusy === i.host ? '…' : '+ Multi-Source'}</Button>}
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(i.host)}>Remove</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">No list for {cname} yet. Press "Sync from Google".</div>
        )}
        {onAdd && list && list.items.some((i) => !existingHosts.includes(i.host)) && (
          <div className="flex items-center gap-2 text-xs">
            <Button size="sm" variant="outline" onClick={() => onAdd(list.items.filter((i) => !existingHosts.includes(i.host)).map((i) => i.url))}>Add all to the list below</Button>
            <span className="text-muted-foreground">"+ Multi-Source" adds it as a spec source on the Multi-Source page (test it there, remove it there if it does not work). "Add" puts the website into the list below ({targetLabel || 'selected category'}) and saves it.</span>
          </div>
        )}
        {list && list.excluded.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary">{list.excluded.length} removed</Badge>
            <button className="underline" onClick={restore}>Let removed websites back in on the next sync</button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
