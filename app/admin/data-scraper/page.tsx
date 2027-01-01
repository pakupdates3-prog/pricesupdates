'use client'

import * as React from 'react'
import { DatabaseZap, Loader2, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

interface Site {
  id: string
  label: string
  custom: boolean
  host: string
  models: number
  blocked: boolean
  blockedReason: string
}

const api = async (body: Record<string, unknown>) => {
  const res = await fetch('/api/admin/multisource', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const d: any = await res.json().catch(() => ({ error: `Server error (${res.status})` }))
  return { ok: res.ok, status: res.status, d }
}

/** Completes the specs of phones that are already on the site, from websites you add. */
export default function DataScraperPage() {
  const [sites, setSites] = React.useState<Site[]>([])
  const [link, setLink] = React.useState('')
  const [selected, setSelected] = React.useState<string[]>([])
  const [limit, setLimit] = React.useState('50')
  const [busy, setBusy] = React.useState(false)
  const [status, setStatus] = React.useState('')
  const [log, setLog] = React.useState<string[]>([])
  const stop = React.useRef(false)

  const add = (line: string) => setLog((l) => [line, ...l].slice(0, 300))

  const load = React.useCallback(async () => {
    const res = await fetch('/api/admin/multisource')
    const d = await res.json().catch(() => ({}))
    setSites(((d.sources || []) as Site[]).filter((s) => s.custom))
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  const addSite = async (e: React.FormEvent) => {
    e.preventDefault()
    let url = link.trim()
    if (!url) return
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`
    setBusy(true)
    setStatus('Testing the website…')
    const test = await api({ action: 'testsite', url })
    const message = test.d.message || test.d.error || 'No answer'
    if (test.d.verdict === 'works' || test.d.verdict === 'partial') {
      const r = await api({ action: 'addsource', listUrl: url })
      if (r.ok) {
        setSelected((s) => [...s, r.d.source.id])
        setLink('')
        add(`✓ ${r.d.source.label} added. ${message}`)
      } else add(`✗ ${r.d.error || 'Could not add the website'}`)
    } else add(`✗ ${url}: ${message}`)
    setStatus('')
    setBusy(false)
    load()
  }

  const removeSite = async (site: Site) => {
    if (!window.confirm(`Remove ${site.label} from the list?`)) return
    await api({ action: 'removesource', id: site.id })
    setSelected((s) => s.filter((x) => x !== site.id))
    load()
  }

  /** reads the phone list of one website until its last page */
  const readList = async (site: Site) => {
    const res = await fetch(`/api/admin/multisource?action=brands&source=${site.id}`)
    const d = await res.json()
    for (const brand of d.brands || []) {
      let done = brand.done
      for (let i = 0; !done && i < 20 && !stop.current; i++) {
        setStatus(`Reading the phone list of ${site.label}…`)
        const r = await api({ action: 'scan', source: site.id, brandUrl: brand.url, maxPages: 3 })
        if (!r.ok) {
          add(`✗ ${site.label}: ${r.d.error}`)
          break
        }
        done = r.d.done
      }
    }
  }

  const start = async () => {
    stop.current = false
    setBusy(true)
    try {
      for (const site of sites.filter((s) => selected.includes(s.id))) await readList(site)
      if (stop.current) return
      setStatus('Matching with the phones on your site…')
      const match = await api({ action: 'updstate', sources: selected, minSources: 1, refresh: true })
      if (!match.ok) throw new Error(match.d.error)
      const all: any[] = match.d.items || []
      const todo = all.filter((p) => p.state !== 'updated').slice(0, Math.max(1, Number(limit) || 50))
      add(`${all.length} phones of your site were found on these websites; ${todo.length} will be checked now.`)

      let changed = 0
      let failures = 0
      for (let i = 0; i < todo.length && !stop.current; i++) {
        const phone = todo[i]
        setStatus(`${phone.name} (${i + 1}/${todo.length})`)
        const r = await api({ action: 'import', key: phone.key, sources: selected, onlyExisting: true })
        if (r.status === 401 || r.status === 403) throw new Error('Your login expired. Sign in again.')
        if (r.ok) {
          failures = 0
          const n = r.d.saved?.merged?.count || 0
          if (n) changed++
          add(n ? `✓ ${phone.name}: ${n} missing item(s) added` : `• ${phone.name}: already complete`)
        } else {
          add(`✗ ${phone.name}: ${r.d.error || 'failed'}`)
          if (r.status === 429 && ++failures >= 3) {
            add('The websites are paused or blocked right now. Stopped; try again later.')
            break
          }
        }
      }
      add(`Finished. ${changed} phone(s) got new data.`)
    } catch (err: any) {
      add(`✗ ${err.message}`)
    } finally {
      setStatus('')
      setBusy(false)
      load()
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-8">
      <div className="border-b pb-5">
        <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
          <DatabaseZap className="h-7 w-7 text-blue-500" />
          Data Scraper
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Completes the specs of phones that are already on your site. Only missing items are added; existing data is kept, and no new post is created.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Websites</CardTitle>
          <CardDescription className="text-xs">
            Paste the link of a page that lists phones (better than the home page). Websites that refuse automatic reading cannot be used.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={addSite} className="flex gap-2">
            <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://example.com/mobiles/" className="text-sm" disabled={busy} />
            <Button type="submit" disabled={busy || !link.trim()} className="bg-blue-600 text-white hover:bg-blue-500">
              <Plus className="mr-1 h-4 w-4" /> Add website
            </Button>
          </form>

          {sites.length === 0 && <p className="text-xs text-muted-foreground">No website added yet.</p>}
          {sites.map((s) => (
            <div key={s.id} className="flex items-center gap-3 rounded-md border px-3 py-2 text-sm">
              <input
                type="checkbox"
                aria-label={`Use ${s.label}`}
                checked={selected.includes(s.id)}
                disabled={busy}
                onChange={(e) => setSelected((p) => (e.target.checked ? [...p, s.id] : p.filter((x) => x !== s.id)))}
              />
              <span className="font-semibold">{s.label}</span>
              <span className="text-xs text-muted-foreground">
                {s.host} · {s.models} phones read{s.blocked ? ` · paused: ${s.blockedReason}` : ''}
              </span>
              <Button variant="ghost" size="sm" className="ml-auto h-8 w-8 p-0" title="Remove website" disabled={busy} onClick={() => removeSite(s)}>
                <Trash2 className="h-4 w-4 text-rose-500" />
              </Button>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-3 border-t pt-4">
            <label className="flex items-center gap-2 text-xs">
              Phones per run
              <Input type="number" min={1} value={limit} onChange={(e) => setLimit(e.target.value)} className="h-9 w-24 text-xs" disabled={busy} />
            </label>
            <Button onClick={start} disabled={busy || selected.length === 0} className="bg-blue-600 text-white hover:bg-blue-500">
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Start
            </Button>
            {busy && (
              <Button variant="outline" onClick={() => (stop.current = true)}>
                Stop
              </Button>
            )}
            <span className="text-xs text-muted-foreground">{status || 'Keep this page open while it runs.'}</span>
          </div>

          {log.length > 0 && (
            <div className="max-h-96 overflow-y-auto rounded-md border bg-muted/20 p-3 text-xs leading-6">
              {log.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
