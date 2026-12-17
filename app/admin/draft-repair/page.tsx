'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'

interface Item { id: string; title: string; slug: string; status: string; legacy: boolean; hasImage: boolean }

export default function DraftRepairPage() {
  const [data, setData] = useState<{ total: number; legacy: number; noImage: number; items: Item[] } | null>(null)
  const [logs, setLogs] = useState<string[]>([])
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(0)
  const stopRef = useRef(false)

  const load = async () => {
    const res = await fetch('/api/admin/draft-audit')
    if (res.ok) setData(await res.json())
  }
  useEffect(() => { load() }, [])

  const log = (m: string) => setLogs((p) => [m, ...p.slice(0, 80)])

  const run = async () => {
    if (!data) return
    stopRef.current = false
    setRunning(true)
    setDone(0)
    let blocked = 0
    for (const it of data.items) {
      if (stopRef.current) break
      try {
        const res = await fetch('/api/specs/fetch-single', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ modelName: it.title, category: 'mobile-phones', status: 'DRAFT', sourceMode: 'BULK' }),
        })
        const j = await res.json()
        if (res.ok && j.merged) { blocked = 0; log(`✓ ${it.title}: ${j.message}${j.merged.research?.length ? ' (' + j.merged.research[0] + ')' : ''}`) }
        else { log(`✗ ${it.title}: ${j.error || j.message || res.status}`); if (res.status === 422 || res.status === 500) blocked++ }
      } catch (e: any) { log(`✗ ${it.title}: ${e.message}`); blocked++ }
      setDone((d) => d + 1)
      if (blocked >= 5) { log('Stopped: the source site is refusing requests (rate limit). Wait 10-15 minutes and press Start again.'); break }
      await new Promise((r) => setTimeout(r, 3000))
    }
    setRunning(false)
    load()
  }

  return (
    <div className="space-y-4 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Repair existing posts</h1>
        <p className="text-sm text-muted-foreground">
          Older imports were built with placeholder specs and prices. This tool re-reads the real specifications of each model and
          rebuilds the article (drafts) or adds the missing specs (published). Status, slug and categories stay as they are, and the
          previous text is kept in the post history.
        </p>
      </div>
      {data && (
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div className="rounded-lg border p-3"><div className="text-muted-foreground">Mobile posts</div><div className="text-xl font-bold">{data.total}</div></div>
          <div className="rounded-lg border p-3"><div className="text-muted-foreground">With placeholder data</div><div className="text-xl font-bold">{data.legacy}</div></div>
          <div className="rounded-lg border p-3"><div className="text-muted-foreground">Without featured image</div><div className="text-xl font-bold">{data.noImage}</div></div>
        </div>
      )}
      <div className="flex items-center gap-2">
        <Button onClick={run} disabled={running || !data || data.items.length === 0}>{running ? `Repairing… ${done}/${data?.items.length}` : `Start repair (${data?.items.length ?? 0} posts, 1 every 3 s)`}</Button>
        {running && <Button variant="outline" onClick={() => { stopRef.current = true }}>Stop</Button>}
      </div>
      <div className="rounded-lg border bg-muted/30 p-3 text-xs font-mono space-y-1 max-h-[420px] overflow-auto">
        {logs.length === 0 ? <span className="text-muted-foreground">Log appears here.</span> : logs.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  )
}
