'use client'

import * as React from 'react'
import { Link2, Loader2, Search, ArrowRight, CheckCircle2, Lightbulb } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'

interface Row { id: string; title: string; slug: string; status: string; outLinks: number }
interface Out { targetId: string; targetTitle: string; targetSlug: string; type: 'mention' | 'related'; anchor: string; context?: string; reason: string }
interface In { sourceId: string; sourceTitle: string; anchor: string; context: string }
interface Detail { post: { id: string; title: string; slug: string; outLinks: number; url: string }; outbound: Out[]; inbound: In[]; alreadyLinkedFrom: number; maxLinks: number }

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

  const loadList = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/internal-links?q=${encodeURIComponent(q)}&page=${page}`)
      if (res.ok) {
        const d = await res.json()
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

  const apply = async (key: string, sourceId: string, targetId: string, anchor: string) => {
    setBusy(key)
    try {
      const res = await fetch('/api/admin/internal-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceId, targetId, anchor }),
      })
      const d = await res.json()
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
                        {s.type === 'mention' ? (
                          done.has(key) ? (
                            <span className="text-xs text-emerald-700 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Link added</span>
                          ) : (
                            <Button size="sm" disabled={busy === key} onClick={() => apply(key, detail.post.id, s.targetId, s.anchor)}>
                              {busy === key && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />} Add this link
                            </Button>
                          )
                        ) : (
                          <Badge variant="outline">Add a sentence first, then link it</Badge>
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
