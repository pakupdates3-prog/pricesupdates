'use client'

import * as React from 'react'
import { Loader2, Store, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'

interface Country { code: string; name: string; currency: string; flag?: string }
interface Shop { host: string; url: string; title: string; position: number }
interface Matched { title: string; slug: string; price: number; previous?: number; status: string; shopName: string; url?: string; saved?: boolean }

async function call(method: 'GET' | 'POST', url: string, body?: unknown) {
  try {
    const res = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined })
    const d = await res.json().catch(() => ({}))
    return { ok: res.ok && d.ok !== false, d }
  } catch (e: any) {
    return { ok: false, d: { error: e?.message || 'Network error' } }
  }
}

const money = (n: number, cur: string) => {
  try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: n >= 1000 ? 0 : 2 }).format(n) } catch { return `${cur} ${n.toLocaleString()}` }
}

/** Shop prices per country: read current prices from shops and set them on your posts (Mobile Phones). */
export function ShopPricesPanel() {
  const { toast } = useToast()
  const [countries, setCountries] = React.useState<Country[]>([])
  const [code, setCode] = React.useState('pk')
  const [category, setCategory] = React.useState('mobile-phones')
  const [currency, setCurrency] = React.useState('')
  const [shops, setShops] = React.useState<Shop[]>([])
  const [newUrl, setNewUrl] = React.useState('')
  const [pages, setPages] = React.useState(3)
  const [preview, setPreview] = React.useState(true)
  const [busy, setBusy] = React.useState('')
  const [log, setLog] = React.useState<string[]>([])
  const [rows, setRows] = React.useState<(Matched & { host: string })[]>([])
  const [cats, setCats] = React.useState<{ id: string; label: string; scope: string; countries: string[] | null }[]>([])
  const [brands, setBrands] = React.useState<{ name: string; posts: number }[]>([])
  const [pick, setPick] = React.useState<string[]>([])
  const [selected, setSelected] = React.useState<string[]>([])
  // ticked shops: only these are fetched. Remembered in this browser for each category + country.
  const [pickedShops, setPickedShops] = React.useState<string[]>([])
  const stop = React.useRef(false)
  const addLog = (m: string) => setLog((p) => [m, ...p.slice(0, 150)])

  React.useEffect(() => {
    fetch('/api/countries').then((r) => r.json()).then((d) => { if (d.countries?.length) setCountries(d.countries) }).catch(() => undefined)
  }, [])

  React.useEffect(() => {
    call('GET', `/api/admin/shop-prices?meta=1&category=${category}`).then((r) => { if (r.ok) { setCats(r.d.categories || []); setBrands(r.d.brands || []); setPick([]) } })
  }, [category])

  const catInfo = cats.find((c) => c.id === category)
  const shownCountries = (countries.length ? countries : [{ code: 'PK', name: 'Pakistan', currency: 'PKR' }]).filter((c) => !catInfo?.countries || catInfo.countries.includes(c.code.toLowerCase()))
  React.useEffect(() => {
    if (shownCountries.length && !shownCountries.some((c) => c.code.toLowerCase() === code)) setCode(shownCountries[0].code.toLowerCase())
  }, [category, countries, cats]) // eslint-disable-line react-hooks/exhaustive-deps

  const load = React.useCallback(async () => {
    const r = await call('GET', `/api/admin/shop-prices?country=${code}&category=${category}`)
    if (r.ok) { setShops(r.d.list?.items || []); setCurrency(r.d.currency || '') }
  }, [code, category])
  React.useEffect(() => { load(); setRows([]); setLog([]); setSelected([]) }, [load])

  const pickKey = `shop-pick:${category}:${code}`
  React.useEffect(() => {
    try { setPickedShops(JSON.parse(localStorage.getItem(pickKey) || '[]')) } catch { setPickedShops([]) }
  }, [pickKey])
  const pickShops = (hosts: string[]) => {
    setPickedShops(hosts)
    try { localStorage.setItem(pickKey, JSON.stringify(hosts)) } catch { /* private window */ }
  }
  const picked = shops.filter((s) => pickedShops.includes(s.host))
  const targets = picked.length ? picked : shops

  const act = async (action: string, extra: Record<string, unknown> = {}) => {
    const r = await call('POST', '/api/admin/shop-prices', { action, country: code, category, ...extra })
    if (!r.ok) { toast({ title: 'Could not do that', description: r.d.error, variant: 'destructive' }); return false }
    setShops(r.d.list?.items || [])
    return true
  }

  const fetchShop = async (s: Shop): Promise<boolean> => {
    addLog(`… ${s.host}`)
    const r = await call('POST', '/api/admin/shop-prices', { action: 'fetch', country: code, category, host: s.host, pages, dryRun: preview, brands: pick })
    if (!r.ok) { addLog(`✗ ${s.host}: ${r.d.error || 'failed'}`); return !/paused|limit|429/i.test(r.d.error || '') }
    const d = r.d
    if (!d.products) { addLog(`✗ ${s.host}: ${d.message || 'no products with prices found'}`); return true }
    const m = (d.matched || []) as Matched[]
    addLog(`✓ ${s.host}: ${d.products} products read (${d.pages} page${d.pages === 1 ? '' : 's'}), ${m.length} are on your site, ${d.unmatched} are not${d.message ? ' · ' + d.message : ''}`)
    setSelected((p) => p.filter((k) => !k.endsWith('|' + s.host)))
    setRows((p) => [...m.map((x) => ({ ...x, host: s.host })), ...p.filter((x) => x.host !== s.host)])
    return !/paused/i.test(d.message || '')
  }

  const fetchAll = async () => {
    setBusy('all'); stop.current = false
    for (const s of targets) {
      if (stop.current) break
      const goOn = await fetchShop(s)
      if (!goOn) { addLog('⛔ A shop is paused by its limit. Stopped on purpose.'); break }
    }
    setBusy('')
    toast({ title: preview ? 'Preview finished' : 'Prices saved', description: preview ? 'Nothing was saved. Untick "Preview only" to save.' : 'Posts now show these shop prices to visitors of this country.' })
  }

  const rowKey = (r: { slug: string; host: string }) => r.slug + '|' + r.host
  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(rowKey(r)))

  /** save the prices of the ticked rows, 50 at a time */
  const applySelected = async () => {
    const chosen = rows.filter((r) => selected.includes(rowKey(r)))
    setBusy('apply'); stop.current = false
    let saved = 0, skipped = 0
    for (let i = 0; i < chosen.length && !stop.current; i += 50) {
      const r = await call('POST', '/api/admin/shop-prices', { action: 'apply', country: code, category, items: chosen.slice(i, i + 50) })
      if (!r.ok) { toast({ title: 'Could not save the prices', description: r.d.error, variant: 'destructive' }); break }
      const done = new Map<string, string>((r.d.results || []).map((x: { slug: string; host: string; status: string }) => [rowKey(x), x.status]))
      for (const st of done.values()) st === 'saved' ? saved++ : skipped++
      setRows((p) => p.map((x) => done.has(rowKey(x)) ? { ...x, status: done.get(rowKey(x))!, saved: true } : x))
      setSelected((p) => p.filter((k) => !done.has(k)))
      addLog(`✓ Saved ${saved} of ${chosen.length} selected prices${skipped ? `, ${skipped} skipped` : ''}`)
    }
    setBusy('')
    toast({ title: `${saved} prices saved`, description: skipped ? `${skipped} skipped, see the Result column.` : 'Posts now show these prices to visitors of this country.' })
  }

  const catLabel = cats.find((c) => c.id === category)?.label || 'Mobile Phones'
  const countryName = countries.find((c) => c.code.toLowerCase() === code)?.name || code.toUpperCase()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2"><Store className="h-4 w-4 text-emerald-500" /> Shop prices by country and category</CardTitle>
        <CardDescription>
          Choose a country, keep only real shops/stores in its list, press Fetch. For every phone the shop has that is also on your site, the shop's current price is set for that country
          (shown to visitors of that country in their own currency). Specs stay the same everywhere; only the price follows the country. Old posts get the current price too, because it is read when the page opens.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <select className="h-9 rounded-md border bg-background px-2 font-medium" value={category} onChange={(e) => setCategory(e.target.value)}>
            {(cats.length ? cats : [{ id: 'mobile-phones', label: 'Mobile Phones' }]).map((c) => <option key={c.id} value={c.id}>Category: {c.label}</option>)}
          </select>
          <select className="h-9 rounded-md border bg-background px-2" value={code} onChange={(e) => setCode(e.target.value)}>
            {shownCountries.map((c) => <option key={c.code} value={c.code.toLowerCase()}>{c.flag ? c.flag + ' ' : ''}{c.name} ({c.currency})</option>)}
          </select>
          {catInfo?.scope === 'pk' && <Badge variant="outline">Pakistan only</Badge>}
          {catInfo?.scope === 'regional' && <Badge variant="outline">Only countries where people search this ({catInfo.countries?.length})</Badge>}
          <Badge variant="secondary">Currency: {currency || '…'}</Badge>
          <label className="flex items-center gap-1.5">Pages per shop
            <Input type="number" min={1} max={40} className="h-8 w-16" value={pages} onChange={(e) => setPages(Math.max(1, Math.min(40, Number(e.target.value) || 1)))} />
          </label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={preview} onChange={(e) => setPreview(e.target.checked)} /> Preview only (do not save)</label>
        </div>

        {brands.length > 0 && (
          <div className="rounded-md border p-3 text-sm space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium">Sub-categories (brands)</span>
              <span className="text-xs text-muted-foreground">{pick.length === 0 ? 'None ticked = all brands are updated' : `${pick.length} ticked: only these are updated`}</span>
              <Button size="sm" variant="ghost" onClick={() => setPick(brands.map((b) => b.name))}>Tick all</Button>
              <Button size="sm" variant="ghost" onClick={() => setPick([])}>Clear</Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {brands.map((b) => (
                <label key={b.name} className={`flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${pick.includes(b.name) ? 'bg-primary/10 border-primary' : ''}`}>
                  <input type="checkbox" className="h-3 w-3" checked={pick.includes(b.name)} onChange={() => setPick((p) => p.includes(b.name) ? p.filter((x) => x !== b.name) : [...p, b.name])} />
                  <span className="capitalize">{b.name}</span><span className="text-muted-foreground">{b.posts}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-md border border-dashed p-3 space-y-2 text-sm">
          <div className="font-medium">{catLabel} shops for {countryName} ({shops.length})</div>
          <div className="flex flex-wrap items-center gap-2">
            <Input className="h-8 w-80" placeholder="Shop's mobile list link (https://…)" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} />
            <Button size="sm" variant="outline" disabled={!/^https?:\/\//i.test(newUrl.trim()) || !!busy} onClick={async () => { if (await act('addsource', { url: newUrl })) setNewUrl('') }}>Add shop</Button>
            <Button size="sm" variant="outline" disabled={!!busy} onClick={async () => { setBusy('sync'); const before = shops.length; const r = await call('POST', '/api/admin/shop-prices', { action: 'sync', country: code, category }); if (r.ok) { const items = r.d.list?.items || []; setShops(items); toast({ title: items.length > before ? `${items.length - before} new shops added` : 'No new shops found', description: 'Your saved shops were kept.' }) } else toast({ title: 'Could not do that', description: r.d.error, variant: 'destructive' }); setBusy('') }}>
              {busy === 'sync' ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1 h-4 w-4" />} Sync shops from Google
            </Button>
          </div>
          {shops.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={picked.length === shops.length} disabled={!!busy} onChange={() => pickShops(picked.length === shops.length ? [] : shops.map((s) => s.host))} /> Select all shops
              </label>
              <span className="text-xs text-muted-foreground">{picked.length ? `${picked.length} ticked: only these are fetched` : 'None ticked = all shops are fetched'}</span>
              {picked.length > 0 && (
                <Button size="sm" variant="ghost" className="text-destructive" disabled={!!busy} onClick={async () => {
                  if (!window.confirm(`Remove ${picked.length} ticked shop(s) from this list?`)) return
                  setBusy('remove')
                  for (const s of picked) if (!(await act('removesource', { host: s.host }))) break
                  pickShops([]); setBusy('')
                }}>Remove ticked</Button>
              )}
            </div>
          )}
          {shops.length === 0 ? <div className="text-muted-foreground">No shops yet. Add a shop's mobile list link, or sync from Google.</div> : (
            <table className="w-full text-sm">
              <tbody>
                {shops.map((s) => (
                  <tr key={s.host} className="border-t">
                    <td className="w-8 p-1.5"><input type="checkbox" aria-label={`Fetch ${s.host}`} checked={pickedShops.includes(s.host)} disabled={!!busy} onChange={() => pickShops(pickedShops.includes(s.host) ? pickedShops.filter((h) => h !== s.host) : [...pickedShops, s.host])} /></td>
                    <td className="p-1.5 font-medium">{s.host}</td>
                    <td className="p-1.5 text-xs"><a className="text-blue-600 hover:underline" href={s.url} target="_blank" rel="noreferrer noopener">{s.title || s.url}</a></td>
                    <td className="p-1.5 text-right whitespace-nowrap">
                      <Button size="sm" variant="outline" className="mr-1" disabled={!!busy} onClick={async () => { setBusy(s.host); await fetchShop(s); setBusy('') }}>{busy === s.host ? '…' : 'Fetch'}</Button>
                      <Button size="sm" variant="ghost" className="text-destructive" disabled={!!busy} onClick={() => act('removesource', { host: s.host })}>Remove</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button disabled={!!busy || shops.length === 0} onClick={fetchAll}>
            {busy === 'all' ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}{preview ? `Fetch prices (preview) for ${countryName}` : `Fetch and save prices for ${countryName}`}{picked.length ? ` from ${picked.length} ticked shop${picked.length > 1 ? 's' : ''}` : ''}{pick.length ? ` (${pick.length} brand${pick.length > 1 ? 's' : ''})` : ''}
          </Button>
          {busy === 'all' && <Button variant="outline" onClick={() => { stop.current = true }}>Stop</Button>}
        </div>

        {log.length > 0 && <div className="max-h-40 overflow-auto rounded-md border bg-muted/30 p-3 font-mono text-xs space-y-0.5">{log.map((l, i) => <div key={i}>{l}</div>)}</div>}

        {rows.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-1.5 font-medium">
              <input type="checkbox" checked={allSelected} disabled={!!busy} onChange={() => setSelected(allSelected ? [] : rows.map(rowKey))} /> Select all ({rows.length})
            </label>
            <Button disabled={!!busy || selected.length === 0} onClick={applySelected}>
              {busy === 'apply' ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}Set price for selected ({selected.length})
            </Button>
            {busy === 'apply' && <Button variant="outline" onClick={() => { stop.current = true }}>Stop</Button>}
          </div>
        )}

        {rows.length > 0 && (
          <div className="overflow-hidden rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs"><tr><th className="w-8 p-2"><input type="checkbox" aria-label="Select all" checked={allSelected} disabled={!!busy} onChange={() => setSelected(allSelected ? [] : rows.map(rowKey))} /></th><th className="p-2">Phone on your site</th><th className="p-2">Shop price ({currency})</th><th className="p-2">Before</th><th className="p-2">Shop</th><th className="p-2">Result</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.slug + r.host + i} className="border-t">
                    <td className="p-2"><input type="checkbox" aria-label={`Select ${r.title}`} checked={selected.includes(rowKey(r))} disabled={!!busy} onChange={() => setSelected((p) => p.includes(rowKey(r)) ? p.filter((k) => k !== rowKey(r)) : [...p, rowKey(r)])} /></td>
                    <td className="p-2"><a className="hover:underline" href={`/posts/${r.slug}?preview=true`} target="_blank" rel="noreferrer noopener">{r.title}</a><div className="text-xs text-muted-foreground">{r.shopName}</div></td>
                    <td className="p-2 font-medium">{money(r.price, currency || 'USD')}</td>
                    <td className="p-2 text-muted-foreground">{r.previous !== undefined ? money(r.previous, currency || 'USD') : '-'}</td>
                    <td className="p-2 text-xs">{r.host}</td>
                    <td className="p-2"><Badge variant={r.status === 'unchanged' ? 'secondary' : r.status.startsWith('skipped') ? 'destructive' : 'outline'}>{preview && !r.saved && r.status !== 'unchanged' ? 'would be ' + r.status : r.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
