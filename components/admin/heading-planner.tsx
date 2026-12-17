'use client'

import * as React from 'react'
import { Loader2, Search, ArrowUp, ArrowDown, Trash2, Plus, ListTree, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'

interface Row { id: string; level: number; text: string; sites: string[]; bodies: string[] }
interface Source { domain: string; url?: string; ok: boolean; headings?: number; error?: string }

async function post(body: unknown) {
  try {
    const res = await fetch('/api/admin/heading-planner', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await res.json().catch(() => ({}))
    return { ok: res.ok && d.ok !== false, d }
  } catch (e: any) { return { ok: false, d: { error: e?.message || 'Network error' } } }
}

const tokens = (t: string) => new Set(t.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2))
const similar = (a: string, b: string) => {
  const x = tokens(a), y = tokens(b)
  if (!x.size || !y.size) return false
  let n = 0; x.forEach((w) => { if (y.has(w)) n++ })
  return n / Math.min(x.size, y.size) >= 0.8 && n >= 2
}

/** Steps: country + topic + number of sites -> headings -> edit into one structure -> NLP words -> optional article. */
export function HeadingPlanner() {
  const { toast } = useToast()
  const [countries, setCountries] = React.useState<string[]>(['Pakistan'])
  const [country, setCountry] = React.useState('Pakistan')
  const [topic, setTopic] = React.useState('')
  const [count, setCount] = React.useState(10)
  const [busy, setBusy] = React.useState('')
  const [rows, setRows] = React.useState<Row[]>([])
  const [sources, setSources] = React.useState<Source[]>([])
  const [words, setWords] = React.useState<Record<string, string[]>>({})
  const [html, setHtml] = React.useState('')
  const [write, setWrite] = React.useState(false)
  const [warn, setWarn] = React.useState<string[]>([])
  const nextId = React.useRef(1000)

  React.useEffect(() => {
    fetch('/api/countries').then((r) => r.json()).then((d) => {
      const names: string[] = (d.countries || []).map((c: any) => c.name).filter(Boolean)
      if (names.length) setCountries(names)
    }).catch(() => undefined)
  }, [])

  const find = async () => {
    setBusy('find'); setWords({}); setHtml(''); setWarn([])
    const r = await post({ action: 'collect', topic, country, count })
    setBusy('')
    if (!r.ok) { setSources(r.d.sources || []); toast({ title: 'Could not collect headings', description: r.d.error, variant: 'destructive' }); return }
    setRows(r.d.headings || []); setSources(r.d.sources || []); setWarn(r.d.warnings || [])
    toast({ title: `${(r.d.headings || []).length} headings found`, description: 'Edit them below, then build the final structure.' })
  }

  const upd = (id: string, patch: Partial<Row>) => setRows((p) => p.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  const move = (i: number, d: number) => setRows((p) => { const a = [...p]; const j = i + d; if (j < 0 || j >= a.length) return p; [a[i], a[j]] = [a[j], a[i]]; return a })
  const del = (id: string) => setRows((p) => p.filter((r) => r.id !== id))
  const addAfter = (i: number) => setRows((p) => { const a = [...p]; const lvl = a[i]?.level ?? 2; a.splice(i + 1, 0, { id: 'n' + nextId.current++, level: lvl, text: '', sites: [], bodies: [] }); return a })

  // headings that repeat (same words) so you can remove or reword them
  const dupOf = React.useMemo(() => {
    const m = new Map<string, number>()
    rows.forEach((r, i) => { for (let j = 0; j < i; j++) if (rows[j].text && r.text && similar(rows[j].text, r.text)) { m.set(r.id, j + 1); break } })
    return m
  }, [rows])

  const clean = rows.filter((r) => r.text.trim())
  const outline = clean.map((r) => `${'  '.repeat(Math.max(0, r.level - 1))}H${r.level}: ${r.text.trim()}`).join('\n')
  const tags = clean.map((r) => `<h${r.level}>${r.text.trim()}</h${r.level}>`).join('\n')
  const copy = (t: string, what: string) => { navigator.clipboard?.writeText(t).then(() => toast({ title: `${what} copied` })) }

  const runNlp = async () => {
    setBusy('nlp'); setHtml('')
    const r = await post({ action: write ? 'article' : 'nlp', topic, category: 'article', headings: clean.map((x) => ({ id: x.id, level: x.level, text: x.text.trim(), bodies: x.bodies })) })
    setBusy('')
    if (!r.ok) { toast({ title: 'Failed', description: r.d.error, variant: 'destructive' }); return }
    setWords(r.d.words || {}); setHtml(r.d.html || ''); setWarn(r.d.warnings || [])
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><ListTree className="h-5 w-5 text-blue-500" /> Heading Planner (any topic, any country)</CardTitle>
        <CardDescription>
          1) choose country and write a model/article/topic, 2) choose how many Google sites to read, 3) edit the H1-H5 list into your final structure,
          4) get NLP words for those headings, 5) optionally write the article. Same headings from different sites are shown once.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap items-end gap-3 text-sm">
          <label className="space-y-1"><div className="text-xs font-semibold">Country</div>
            <select className="h-9 rounded-md border bg-background px-2" value={country} onChange={(e) => setCountry(e.target.value)}>
              {countries.map((c) => <option key={c}>{c}</option>)}
            </select></label>
          <label className="min-w-[260px] flex-1 space-y-1"><div className="text-xs font-semibold">Model / article / topic</div>
            <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Vivo V80 price in Pakistan" onKeyDown={(e) => { if (e.key === 'Enter' && topic.trim() && !busy) find() }} /></label>
          <label className="space-y-1"><div className="text-xs font-semibold">Sites to read (3-20)</div>
            <Input type="number" min={3} max={20} className="w-24" value={count} onChange={(e) => setCount(Math.max(3, Math.min(20, Number(e.target.value) || 10)))} /></label>
          <Button disabled={!topic.trim() || !!busy} onClick={find}>{busy === 'find' ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Search className="mr-1.5 h-4 w-4" />}Find headings</Button>
        </div>

        {warn.map((w, i) => <div key={i} className="rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">{w}</div>)}

        {sources.length > 0 && (
          <details className="text-xs">
            <summary className="cursor-pointer text-muted-foreground">Sites read: {sources.filter((s) => s.ok).length} ok, {sources.filter((s) => !s.ok).length} skipped</summary>
            <div className="mt-2 flex flex-wrap gap-1.5">{sources.map((s, i) => <Badge key={i} variant={s.ok ? 'secondary' : 'outline'} title={s.error || ''}>{s.domain}{s.ok ? ` (${s.headings})` : ` ✗ ${s.error || ''}`}</Badge>)}</div>
          </details>
        )}

        {rows.length > 0 && (
          <>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">Headings ({rows.length})</span>
                <span className="text-xs text-muted-foreground">Edit text, change level, move, delete or add. Repeats are marked.</span>
                {dupOf.size > 0 && <Button size="sm" variant="outline" onClick={() => setRows((p) => p.filter((r) => !dupOf.has(r.id)))}>Remove all {dupOf.size} repeats</Button>}
              </div>
              <div className="max-h-[480px] space-y-1 overflow-y-auto rounded-md border p-2">
                {rows.map((r, i) => (
                  <div key={r.id} className="flex items-center gap-1.5" style={{ paddingLeft: (r.level - 1) * 14 }}>
                    <select className="h-8 w-16 rounded border bg-background px-1 text-xs font-mono" value={r.level} onChange={(e) => upd(r.id, { level: Number(e.target.value) })}>
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>H{n}</option>)}
                    </select>
                    <Input className="h-8 flex-1 text-sm" value={r.text} placeholder="Heading text" onChange={(e) => upd(r.id, { text: e.target.value })} />
                    {dupOf.has(r.id) ? <Badge variant="destructive" className="text-[10px] whitespace-nowrap">repeat of #{dupOf.get(r.id)}</Badge>
                      : r.sites.length > 0 ? <Badge variant={r.sites.length > 1 ? 'default' : 'secondary'} className="text-[10px] whitespace-nowrap" title={r.sites.join(', ')}>{r.sites.length} site{r.sites.length > 1 ? 's' : ''}</Badge>
                        : <Badge variant="outline" className="text-[10px]">yours</Badge>}
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => move(i, -1)}><ArrowUp className="h-3.5 w-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => move(i, 1)}><ArrowDown className="h-3.5 w-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7" title="Add a heading below" onClick={() => addAfter(i)}><Plus className="h-3.5 w-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => del(r.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                ))}
              </div>
              <Button size="sm" variant="outline" onClick={() => setRows((p) => [...p, { id: 'n' + nextId.current++, level: 2, text: '', sites: [], bodies: [] }])}><Plus className="mr-1 h-3.5 w-3.5" />Add heading at the end</Button>
            </div>

            <div className="space-y-2 rounded-md border p-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">Final structure ({clean.length} headings)</span>
                <Button size="sm" variant="outline" onClick={() => copy(outline, 'Structure')}><Copy className="mr-1 h-3.5 w-3.5" />Copy outline</Button>
                <Button size="sm" variant="outline" onClick={() => copy(tags, 'HTML headings')}><Copy className="mr-1 h-3.5 w-3.5" />Copy as HTML</Button>
              </div>
              <Textarea readOnly rows={Math.min(14, clean.length + 1)} className="font-mono text-xs" value={outline} />
            </div>

            <div className="space-y-2 rounded-md border border-dashed p-3 text-sm">
              <div className="font-medium">NLP words for these headings</div>
              <p className="text-xs text-muted-foreground">Taken from the text under the same headings on the competitor pages (your own added headings only get words from their own title).</p>
              <label className="flex items-center gap-2"><input type="checkbox" checked={write} onChange={(e) => setWrite(e.target.checked)} /> Also write a short article from these headings (only uses the NLP words, nothing is invented)</label>
              <Button disabled={!!busy || clean.length === 0} onClick={runNlp}>{busy === 'nlp' ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}{write ? 'Fetch NLP words and write article' : 'Fetch NLP words'}</Button>
              <div className="text-xs text-muted-foreground">If you do not need content, just copy the structure above.</div>
            </div>

            {Object.keys(words).length > 0 && (
              <div className="space-y-1.5">
                {clean.map((r) => (
                  <div key={r.id} className="rounded border p-2 text-xs">
                    <div className="mb-1 flex items-center gap-2"><Badge variant="outline" className="font-mono">H{r.level}</Badge><span className="font-medium">{r.text}</span>
                      <Button size="sm" variant="ghost" className="ml-auto h-6 px-2 text-[11px]" onClick={() => copy((words[r.id] || []).join(', '), 'Words')}>Copy words</Button></div>
                    <div className="text-muted-foreground">{(words[r.id] || []).join(', ') || 'No words found'}</div>
                  </div>
                ))}
              </div>
            )}

            {html && (
              <div className="space-y-2 rounded-md border p-3">
                <div className="flex items-center gap-2 text-sm font-medium">Article<Button size="sm" variant="outline" onClick={() => copy(html, 'Article HTML')}><Copy className="mr-1 h-3.5 w-3.5" />Copy HTML</Button></div>
                <div className="prose prose-sm max-w-none rounded border bg-muted/20 p-3" dangerouslySetInnerHTML={{ __html: html }} />
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
