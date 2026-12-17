'use client'

import * as React from 'react'
import { ArrowRight, CheckCircle2, Loader2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'

interface P { id: string; title: string; slug: string }
interface Dir {
  sourceId: string; sourceTitle: string; targetId: string; targetTitle: string
  linked: boolean; outLinks: number; mentions: Array<{ anchor: string; context: string }>
}

const SENTENCES = [
  'Buyers who are still deciding often compare it with {links}.',
  'If you want to see how it stacks up, have a look at {links}.',
  'For a similar option in the same range, see {links}.',
  'You may also want to read about {links} before you choose.',
  'Related models worth checking: {links}.',
]

function variants(title: string): string[] {
  const t = title.replace(/\s+/g, ' ').trim()
  const w = t.split(' ')
  const out = [t]
  if (w.length >= 3) out.push(w.slice(1).join(' '))
  out.push(t + ' price', t + ' specifications', 'the ' + t)
  return Array.from(new Set(out)).slice(0, 5)
}

function Picker({ label, value, onPick }: { label: string; value: P | null; onPick: (p: P | null) => void }) {
  const [q, setQ] = React.useState('')
  const [rows, setRows] = React.useState<P[]>([])
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => {
    if (!open) return
    const t = setTimeout(async () => {
      const r = await fetch('/api/admin/internal-links?page=1&q=' + encodeURIComponent(q))
      const d = await r.json().catch(() => ({ posts: [] }))
      setRows(d.posts || [])
    }, 250)
    return () => clearTimeout(t)
  }, [q, open])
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
            <Input value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true) }} placeholder="Search article title…" className="pl-8" />
          </div>
          {open && (
            <div className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-background shadow-lg">
              {rows.length === 0 && <div className="p-3 text-xs text-muted-foreground">No articles found.</div>}
              {rows.map((r) => (
                <button key={r.id} className="block w-full px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => { onPick(r); setOpen(false) }}>
                  {r.title}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function Direction({ d, onDone }: { d: Dir; onDone: () => void }) {
  const { toast } = useToast()
  const [mode, setMode] = React.useState<'text' | 'line'>(d.mentions.length ? 'text' : 'line')
  const [anchor, setAnchor] = React.useState(d.mentions[0]?.anchor || variants(d.targetTitle)[0])
  const [tpl, setTpl] = React.useState(SENTENCES[0])
  const [busy, setBusy] = React.useState(false)
  const [ok, setOk] = React.useState(false)

  const approve = async () => {
    setBusy(true)
    try {
      const res = await fetch('/api/admin/internal-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          mode === 'line'
            ? { sourceId: d.sourceId, targetId: d.targetId, anchor, mode: 'custom', template: tpl }
            : { sourceId: d.sourceId, targetId: d.targetId, anchor }
        ),
      })
      const r = await res.json().catch(() => ({ error: 'Server error (' + res.status + ')' }))
      if (!res.ok) { toast({ title: 'Link not added', description: r.error, variant: 'destructive' }); return }
      setOk(true)
      toast({ title: 'Link added', description: d.sourceTitle + ' now links to ' + d.targetTitle + '. A revision was saved.' })
      onDone()
    } finally { setBusy(false) }
  }

  return (
    <div className="rounded-lg border p-3 space-y-2">
      <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
        {d.sourceTitle} <ArrowRight className="h-3.5 w-3.5" /> {d.targetTitle}
      </div>
      {ok ? (
        <span className="text-xs text-emerald-700 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Link added</span>
      ) : d.linked ? (
        <p className="text-xs text-muted-foreground">This article already links to that page.</p>
      ) : (
        <>
          <div className="flex gap-3 text-xs">
            <label className="flex items-center gap-1"><input type="radio" checked={mode === 'text'} onChange={() => { setMode('text'); setAnchor(d.mentions[0]?.anchor || '') }} /> Link words already in the text ({d.mentions.length} found)</label>
            <label className="flex items-center gap-1"><input type="radio" checked={mode === 'line'} onChange={() => { setMode('line'); setAnchor(variants(d.targetTitle)[0]) }} /> Add a short related line</label>
          </div>
          {mode === 'text' ? (
            <div className="space-y-1.5">
              {d.mentions.length === 0 && <p className="text-xs text-muted-foreground">None of the likely words appear in a normal paragraph. Type the exact words from the article below, or use a related line.</p>}
              {d.mentions.map((m) => (
                <label key={m.anchor} className="block cursor-pointer rounded border p-2 text-xs hover:bg-muted/50">
                  <span className="flex items-center gap-2 font-medium"><input type="radio" name={'m-' + d.sourceId} checked={anchor === m.anchor} onChange={() => setAnchor(m.anchor)} /> {m.anchor}</span>
                  <span className="mt-1 block italic text-muted-foreground">{m.context}</span>
                </label>
              ))}
              <Input value={anchor} onChange={(e) => setAnchor(e.target.value)} className="h-8 text-xs" placeholder="Words to link (must already be in the article)" />
            </div>
          ) : (
            <div className="space-y-1.5">
              {SENTENCES.map((t, n) => {
                const a = (() => { const v = variants(d.targetTitle); return v[n % v.length] })()
                const pre = t.replace('{links}', a)
                return (
                  <label key={n} className="flex cursor-pointer items-start gap-2 rounded border p-2 text-xs hover:bg-muted/50">
                    <input type="radio" className="mt-0.5" name={'l-' + d.sourceId} checked={tpl === t && anchor === a} onChange={() => { setTpl(t); setAnchor(a) }} />
                    <span>{pre.split(a)[0]}<u className="text-primary">{a}</u>{pre.split(a).slice(1).join(a)}</span>
                  </label>
                )
              })}
              <div className="flex flex-wrap items-center gap-2 text-xs"><span className="text-muted-foreground">Link words</span><Input value={anchor} onChange={(e) => setAnchor(e.target.value)} className="h-7 w-56 text-xs" /></div>
              <textarea value={tpl} onChange={(e) => setTpl(e.target.value)} rows={2} className="w-full rounded-md border bg-background p-2 text-xs" />
            </div>
          )}
          <Button size="sm" onClick={approve} disabled={busy || anchor.trim().length < 3}>
            {busy && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />} Approve this link
          </Button>
        </>
      )}
    </div>
  )
}

export function InternalLinkPair({ onChanged }: { onChanged: () => void }) {
  const { toast } = useToast()
  const [a, setA] = React.useState<P | null>(null)
  const [b, setB] = React.useState<P | null>(null)
  const [res, setRes] = React.useState<{ a: Dir; b: Dir } | null>(null)
  const [busy, setBusy] = React.useState(false)

  const suggest = async () => {
    if (!a || !b) return
    setBusy(true)
    try {
      const r = await fetch('/api/admin/internal-links', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'pair', aId: a.id, bId: b.id }) })
      const d = await r.json().catch(() => ({ error: 'Server error' }))
      if (!r.ok) { toast({ title: 'Failed', description: d.error, variant: 'destructive' }); return }
      setRes(d)
    } finally { setBusy(false) }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Link two articles yourself</CardTitle>
        <CardDescription>Pick any two articles. The tool suggests the words to link in both directions; you choose, edit and approve each one.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <Picker label="Article A" value={a} onPick={(p) => { setA(p); setRes(null) }} />
          <Picker label="Article B" value={b} onPick={(p) => { setB(p); setRes(null) }} />
        </div>
        <Button onClick={suggest} disabled={!a || !b || a.id === b.id || busy}>
          {busy && <Loader2 className="mr-1 h-4 w-4 animate-spin" />} Suggest link words
        </Button>
        {a && b && a.id === b.id && <p className="text-xs text-destructive">Choose two different articles.</p>}
        {res && (
          <div className="grid gap-3 lg:grid-cols-2">
            <Direction key={res.a.sourceId + res.a.targetId} d={res.a} onDone={onChanged} />
            <Direction key={res.b.sourceId + res.b.targetId} d={res.b} onDone={onChanged} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
