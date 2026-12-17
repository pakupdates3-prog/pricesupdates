'use client'

import * as React from 'react'
import { Link2, Loader2, Search, ArrowRight, CheckCircle2, Lightbulb, Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { InternalLinkPair } from '@/components/admin/internal-link-pair'

interface Row { id: string; title: string; slug: string; status: string; outLinks: number }
interface Out { targetId: string; targetTitle: string; targetSlug: string; type: 'mention' | 'related'; anchor: string; context?: string; reason: string }
interface In { sourceId: string; sourceTitle: string; anchor: string; context: string }
interface Detail { post: { id: string; title: string; slug: string; outLinks: number; url: string }; outbound: Out[]; inbound: In[]; alreadyLinkedFrom: number; maxLinks: number }

interface PlanItem { targetId: string; targetTitle: string; targetSlug: string; anchor: string; context: string; on: boolean }
interface PlanLine { targets: Array<{ id: string; title: string; slug: string; on: boolean }>; template: string; on: boolean }
interface ReviewPlan { sourceId: string; title: string; slug: string; include: boolean; text: PlanItem[]; line: PlanLine | null }

const toReview = (p: any): ReviewPlan => ({
  sourceId: p.sourceId,
  title: p.title,
  slug: p.slug,
  include: true,
  text: p.text.map((t: any) => ({ ...t, on: true })),
  line: p.line ? { template: p.line.template, on: true, targets: p.line.targets.map((t: any) => ({ ...t, on: true })) } : null,
})

const SENTENCES = [
  'Buyers who are still deciding often compare it with {links}.',
  'If you want to see how it stacks up, have a look at {links}.',
  'For a similar option in the same range, see {links}.',
  'You may also want to read about {links} before you choose.',
  'Related models worth checking: {links}.',
]

function anchorOptions(title: string): string[] {
  const t = title.replace(/\s+/g, ' ').trim()
  const w = t.split(' ')
  const out = [t]
  if (w.length >= 3) out.push(w.slice(1).join(' '))
  out.push(t + ' price', t + ' specifications', 'the ' + t)
  return Array.from(new Set(out)).slice(0, 5)
}

export default function InternalLinksPage() {
  const { toast } = useToast()
  const [q, setQ] = React.useState('')
  const [page, setPage] = React.useState(1)
  const [pages, setPages] = React.useState(1)
  const [rows, setRows] = React.useState<Row[]>([])
  const [loading, setLoading] = React.useState(true)
  const [detail, setDetail] = React.useState<Detail | null>(null)
  const [detailLoading, setDetailLoading] = React.useState(false)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [done, setDone] = React.useState<Set<string>>(new Set())

  const [autoBusy, setAutoBusy] = React.useState(false)
  const [allRun, setAllRun] = React.useState<{ running: boolean; processed: number; total: number; added: number } | null>(null)
  const stopAll = React.useRef(false)

  const loadList = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/internal-links?q=${encodeURIComponent(q)}&page=${page}`)
      if (res.ok) {
        const d = await res.json().catch(() => ({ error: "Server error (" + res.status + "). Please try again." }))
        setRows(d.posts)
        setPages(d.pages)
      }
    } finally {
      setLoading(false)
    }
  }, [q, page])

  React.useEffect(() => {
    const t = setTimeout(loadList, 250)
    return () => clearTimeout(t)
  }, [loadList])

  const open = async (id: string) => {
    setDetailLoading(true)
    setDone(new Set())
    try {
      const res = await fetch(`/api/admin/internal-links?postId=${id}`)
      if (res.ok) setDetail(await res.json())
    } finally {
      setDetailLoading(false)
    }
  }

  const [review, setReview] = React.useState<{ plans: ReviewPlan[]; scanning: boolean; progress: string } | null>(null)
  const [committing, setCommitting] = React.useState(false)

  const post = async (body: any) => {
    const res = await fetch('/api/admin/internal-links', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await res.json().catch(() => ({ error: "Server error (" + res.status + "). Please try again." }))
    if (!res.ok) throw new Error(d.error || 'Failed')
    return d
  }

  // Step 1: only PLAN. Nothing is changed until the admin approves.
  const autoThis = async () => {
    if (!detail) return
    setAutoBusy(true)
    try {
      const d = await post({ action: 'plan', sourceId: detail.post.id })
      if (d.plans.length === 0) {
        toast({ title: 'Nothing to add', description: 'This article already has all the natural links it can carry.' })
      } else {
        setReview({ plans: d.plans.map(toReview), scanning: false, progress: '' })
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } catch (e: any) {
      toast({ title: 'Failed', description: e.message, variant: 'destructive' })
    } finally {
      setAutoBusy(false)
    }
  }

  const autoAll = async () => {
    stopAll.current = false
    let offset = 0
    setAllRun({ running: true, processed: 0, total: 0, added: 0 })
    setReview({ plans: [], scanning: true, progress: 'Scanning…' })
    try {
      for (;;) {
        const d = await post({ action: 'plan-all', offset, limit: 5 })
        offset = d.processed
        setReview((r) => ({ plans: [...(r?.plans || []), ...d.plans.map(toReview)], scanning: !d.done, progress: d.processed + ' / ' + d.total + ' articles checked' }))
        setAllRun({ running: !d.done, processed: d.processed, total: d.total, added: 0 })
        if (d.done || stopAll.current) break
      }
    } catch (e: any) {
      toast({ title: 'Stopped', description: e.message, variant: 'destructive' })
    } finally {
      setAllRun((r) => (r ? { ...r, running: false } : r))
      setReview((r) => (r ? { ...r, scanning: false } : r))
    }
  }

  const patchPlan = (i: number, fn: (p: ReviewPlan) => ReviewPlan) =>
    setReview((r) => (r ? { ...r, plans: r.plans.map((p, k) => (k === i ? fn(p) : p)) } : r))

  // Step 2: apply only what is ticked (with any edits)
  const approve = async () => {
    if (!review) return
    const chosen = review.plans
      .filter((p) => p.include)
      .map((p) => ({
        sourceId: p.sourceId,
        text: p.text.filter((t) => t.on).map((t) => ({ targetId: t.targetId, anchor: t.anchor })),
        line: p.line && p.line.on ? { targetIds: p.line.targets.filter((t) => t.on).map((t) => t.id), template: p.line.template } : null,
      }))
      .filter((p) => p.text.length || (p.line && p.line.targetIds.length))
    if (chosen.length === 0) {
      toast({ title: 'Nothing selected', description: 'Tick at least one link to approve.' })
      return
    }
    setCommitting(true)
    try {
      let applied = 0
      const skipped: string[] = []
      for (let i = 0; i < chosen.length; i += 20) {
        const d = await post({ action: 'commit', plans: chosen.slice(i, i + 20) })
        applied += d.applied
        d.results.forEach((r: any) => r.skipped.forEach((x: string) => skipped.push(r.title + ' - ' + x)))
      }
      toast({
        title: applied + ' link(s) added',
        description: skipped.length ? skipped.length + ' skipped: ' + skipped.slice(0, 2).join('; ') : 'Old text of each article was saved as a revision.',
      })
      setReview(null)
      setAllRun(null)
      loadList()
      if (detail) open(detail.post.id)
    } catch (e: any) {
      toast({ title: 'Failed', description: e.message, variant: 'destructive' })
    } finally {
      setCommitting(false)
    }
  }

  // inline review for ONE suggestion: choose the link words / sentence, then add or cancel
  const [pick, setPick] = React.useState<null | { key: string; sourceId: string; targetId: string; title: string; kind: 'mention' | 'related'; anchor: string; template: string }>(null)

  const applyCustom = async () => {
    if (!pick) return
    setBusy(pick.key)
    try {
      const res = await fetch('/api/admin/internal-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          pick.kind === 'related'
            ? { sourceId: pick.sourceId, targetId: pick.targetId, anchor: pick.anchor, mode: 'custom', template: pick.template }
            : { sourceId: pick.sourceId, targetId: pick.targetId, anchor: pick.anchor }
        ),
      })
      const d = await res.json().catch(() => ({ error: 'Server error (' + res.status + '). Please try again.' }))
      if (!res.ok) {
        toast({ title: 'Link not added', description: d.error, variant: 'destructive' })
        return
      }
      setDone((x) => new Set(x).add(pick.key))
      toast({ title: 'Link added', description: 'The article now has ' + d.outLinks + ' internal link(s). A revision of the old text was saved.' })
      setPick(null)
      loadList()
    } finally {
      setBusy(null)
    }
  }

  const apply = async (key: string, sourceId: string, targetId: string, anchor: string, mode?: 'sentence') => {
    setBusy(key)
    try {
      const res = await fetch('/api/admin/internal-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceId, targetId, anchor, mode }),
      })
      const d = await res.json().catch(() => ({ error: "Server error (" + res.status + "). Please try again." }))
      if (!res.ok) {
        toast({ title: 'Link not added', description: d.error, variant: 'destructive' })
        return
      }
      setDone((s) => new Set(s).add(key))
      toast({ title: 'Link added', description: `The article now has ${d.outLinks} internal link(s). A revision of the old text was saved.` })
      loadList()
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Link2 className="h-6 w-6 text-primary" /> Internal Links
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Pick an article to see (1) which other articles it should link to and (2) which articles should link to it.
          A link is only placed on words that already exist in the text, never in headings, tables or existing links,
          so every link reads naturally. Every change saves a revision first, so it can be undone from the post editor.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <Button onClick={autoAll} disabled={!!allRun?.running}>
            {allRun?.running ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Wand2 className="h-4 w-4 mr-1" />}
            Find links for all articles
          </Button>
          {allRun?.running && <Button variant="outline" onClick={() => { stopAll.current = true }}>Stop scanning</Button>}
          <span className="text-xs text-muted-foreground">
            {allRun ? `${allRun.processed} / ${allRun.total || '…'} articles checked${allRun.running ? '…' : ' · finished'}` : 'Scans every article and shows the suggested links for you to approve, edit or cancel. Nothing changes until you approve.'}
          </span>
        </CardContent>
      </Card>

      {review && (
        <Card className="border-primary/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              Review suggested links ({review.plans.filter((p) => p.include).length} of {review.plans.length} articles selected)
            </CardTitle>
            <CardDescription>
              {review.progress} Tick what you want, change the link word or the sentence if needed, then approve. Nothing is saved until you press Approve.
            </CardDescription>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button onClick={approve} disabled={committing || review.scanning || review.plans.length === 0}>
                {committing && <Loader2 className="h-4 w-4 animate-spin mr-1" />} Approve selected
              </Button>
              <Button variant="outline" onClick={() => { setReview(null); setAllRun(null) }} disabled={committing}>Cancel</Button>
              <Button variant="ghost" size="sm" onClick={() => setReview((r) => r && { ...r, plans: r.plans.map((p) => ({ ...p, include: true })) })}>Select all</Button>
              <Button variant="ghost" size="sm" onClick={() => setReview((r) => r && { ...r, plans: r.plans.map((p) => ({ ...p, include: false })) })}>Select none</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[560px] overflow-auto">
            {review.plans.length === 0 && !review.scanning && <p className="text-sm text-muted-foreground">No new links to suggest.</p>}
            {review.plans.map((p, i) => (
              <div key={p.sourceId} className={`rounded-lg border p-3 space-y-2 ${p.include ? '' : 'opacity-50'}`}>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" checked={p.include} onChange={(e) => patchPlan(i, (x) => ({ ...x, include: e.target.checked }))} />
                  {p.title}
                </label>
                {p.text.map((t, k) => (
                  <div key={t.targetId} className="ml-6 space-y-1 border-l pl-3">
                    <label className="flex flex-wrap items-center gap-2 text-xs">
                      <input type="checkbox" checked={t.on} onChange={(e) => patchPlan(i, (x) => ({ ...x, text: x.text.map((y, n) => (n === k ? { ...y, on: e.target.checked } : y)) }))} />
                      <span className="text-muted-foreground">Link the words</span>
                      <Input
                        value={t.anchor}
                        onChange={(e) => patchPlan(i, (x) => ({ ...x, text: x.text.map((y, n) => (n === k ? { ...y, anchor: e.target.value } : y)) }))}
                        className="h-7 w-56 text-xs"
                      />
                      <ArrowRight className="h-3 w-3" /> <span className="font-medium">{t.targetTitle}</span>
                    </label>
                    {t.context && <div className="text-[11px] bg-muted/60 rounded p-1.5 italic">{t.context}</div>}
                  </div>
                ))}
                {p.line && (
                  <div className="ml-6 space-y-1 border-l pl-3">
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <input type="checkbox" checked={p.line.on} onChange={(e) => patchPlan(i, (x) => ({ ...x, line: x.line && { ...x.line, on: e.target.checked } }))} />
                      Add one short related line linking to:
                    </label>
                    <div className="flex flex-wrap gap-3 text-xs">
                      {p.line.targets.map((t, k) => (
                        <label key={t.id} className="flex items-center gap-1">
                          <input type="checkbox" checked={t.on} onChange={(e) => patchPlan(i, (x) => ({ ...x, line: x.line && { ...x.line, targets: x.line.targets.map((y, n) => (n === k ? { ...y, on: e.target.checked } : y)) } }))} />
                          {t.title}
                        </label>
                      ))}
                    </div>
                    <textarea
                      value={p.line.template}
                      onChange={(e) => patchPlan(i, (x) => ({ ...x, line: x.line && { ...x.line, template: e.target.value } }))}
                      rows={2}
                      className="w-full rounded-md border bg-background p-2 text-xs"
                    />
                    <div className="text-[11px] text-muted-foreground">Sentence shown in the article. Keep <code>{'{links}'}</code> where the links should appear.</div>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <InternalLinkPair onChanged={loadList} />

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Articles</CardTitle>
            <div className="relative">
              <Search className="h-4 w-4 absolute left-2.5 top-2.5 text-muted-foreground" />
              <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="Search title or slug" className="pl-8" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            {loading && <div className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading</div>}
            {rows.map((r) => (
              <button
                key={r.id}
                onClick={() => open(r.id)}
                className={`w-full text-left rounded-md border p-2 hover:bg-muted/60 ${detail?.post.id === r.id ? 'border-primary bg-muted/60' : ''}`}
              >
                <div className="text-sm font-medium line-clamp-1">{r.title}</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="outline" className="text-[10px]">{r.status}</Badge>
                  <span className="text-xs text-muted-foreground">{r.outLinks} internal link{r.outLinks === 1 ? '' : 's'}</span>
                </div>
              </button>
            ))}
            {!loading && rows.length === 0 && <p className="text-sm text-muted-foreground">No articles found.</p>}
            <div className="flex items-center justify-between pt-2">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-xs text-muted-foreground">Page {page} of {pages}</span>
              <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {detailLoading && <div className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Analysing…</div>}
          {!detail && !detailLoading && (
            <Card><CardContent className="p-6 text-sm text-muted-foreground">Select an article on the left.</CardContent></Card>
          )}
          {detail && !detailLoading && (
            <>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{detail.post.title}</CardTitle>
                  <CardDescription>
                    {detail.post.outLinks} internal link(s) now (keep it under {detail.maxLinks}). {detail.alreadyLinkedFrom} similar article(s) already link to this one.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={autoThis} disabled={autoBusy}>
                    {autoBusy ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Wand2 className="h-4 w-4 mr-1" />}
                    Review suggested links
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">This article should link to</CardTitle>
                  <CardDescription>Use the shown phrase as the link text.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {detail.outbound.length === 0 && <p className="text-sm text-muted-foreground">No suggestions right now.</p>}
                  {detail.outbound.map((s) => {
                    const key = 'o' + s.targetId
                    return (
                      <div key={key} className="rounded-lg border p-3 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <Badge variant="secondary">anchor: {s.anchor}</Badge>
                          <ArrowRight className="h-3.5 w-3.5" />
                          <span className="font-medium">{s.targetTitle}</span>
                          <span className="text-xs text-muted-foreground font-mono">/posts/{s.targetSlug}</span>
                        </div>
                        {s.context && <div className="text-xs bg-muted/60 rounded p-2 italic">{s.context}</div>}
                        <div className="text-xs text-muted-foreground flex items-start gap-1.5"><Lightbulb className="h-3.5 w-3.5 mt-0.5 shrink-0" />{s.reason}</div>
                        {done.has(key) ? (
                          <span className="text-xs text-emerald-700 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Link added</span>
                        ) : pick?.key === key ? (
                          <div className="rounded-md border border-primary/40 p-3 space-y-2">
                            {pick.kind === 'related' ? (
                              <>
                                <div className="text-xs font-medium">Choose how it should read (you can edit it):</div>
                                {SENTENCES.map((tpl, n) => {
                                  const opts = anchorOptions(s.targetTitle)
                                  const anc = opts[n % opts.length]
                                  const preview = tpl.replace('{links}', anc)
                                  return (
                                    <label key={n} className="flex items-start gap-2 text-xs cursor-pointer rounded border p-2 hover:bg-muted/50">
                                      <input type="radio" name={'opt-' + key} className="mt-0.5" checked={pick.template === tpl && pick.anchor === anc} onChange={() => setPick({ ...pick, template: tpl, anchor: anc })} />
                                      <span>{preview.split(anc)[0]}<u className="text-primary">{anc}</u>{preview.split(anc).slice(1).join(anc)}</span>
                                    </label>
                                  )
                                })}
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="text-muted-foreground">Link words</span>
                                  <Input value={pick.anchor} onChange={(e) => setPick({ ...pick, anchor: e.target.value })} className="h-7 w-56 text-xs" />
                                </div>
                                <textarea value={pick.template} onChange={(e) => setPick({ ...pick, template: e.target.value })} rows={2} className="w-full rounded-md border bg-background p-2 text-xs" />
                                <div className="text-[11px] text-muted-foreground">Keep <code>{'{links}'}</code> where the link should appear.</div>
                              </>
                            ) : (
                              <>
                                <div className="text-xs font-medium">The link will be placed on these words in the text:</div>
                                <Input value={pick.anchor} onChange={(e) => setPick({ ...pick, anchor: e.target.value })} className="h-8 text-xs" />
                              </>
                            )}
                            <div className="flex gap-2">
                              <Button size="sm" disabled={busy === key} onClick={applyCustom}>
                                {busy === key && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />} Approve
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => setPick(null)}>Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() =>
                              setPick({
                                key, sourceId: detail.post.id, targetId: s.targetId, title: s.targetTitle,
                                kind: s.type === 'mention' ? 'mention' : 'related',
                                anchor: s.type === 'mention' ? s.anchor : anchorOptions(s.targetTitle)[0],
                                template: SENTENCES[0],
                              })
                            }
                          >
                            Review and add
                          </Button>
                        )}
                      </div>
                    )
                  })}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">These articles should link to this one</CardTitle>
                  <CardDescription>Their text already mentions this article, so linking is natural.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {detail.inbound.length === 0 && <p className="text-sm text-muted-foreground">No suggestions right now.</p>}
                  {detail.inbound.map((s) => {
                    const key = 'i' + s.sourceId
                    return (
                      <div key={key} className="rounded-lg border p-3 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-medium">{s.sourceTitle}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                          <Badge variant="secondary">anchor: {s.anchor}</Badge>
                        </div>
                        <div className="text-xs bg-muted/60 rounded p-2 italic">{s.context}</div>
                        {done.has(key) ? (
                          <span className="text-xs text-emerald-700 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Link added</span>
                        ) : (
                          <Button size="sm" disabled={busy === key} onClick={() => apply(key, s.sourceId, detail.post.id, s.anchor)}>
                            {busy === key && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />} Add this link
                          </Button>
                        )}
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
