'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRightLeft, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface D { title: string; slug: string }
interface KindOpt { key: string; label: string }

function Box({ kind, label, value, onPick }: { kind: string; label: string; value: D | null; onPick: (d: D | null) => void }) {
  const [q, setQ] = React.useState('')
  const [rows, setRows] = React.useState<D[]>([])
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => {
    if (!open) return
    const t = setTimeout(async () => {
      const r = await fetch('/api/compare/devices?kind=' + kind + '&q=' + encodeURIComponent(q))
      const d = await r.json().catch(() => ({ devices: [] }))
      setRows(d.devices || [])
    }, 250)
    return () => clearTimeout(t)
  }, [q, open, kind])
  return (
    <div className="relative">
      <div className="mb-1 text-xs font-medium text-muted-foreground">{label}</div>
      {value ? (
        <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2 text-sm">
          <span className="font-medium">{value.title}</span>
          <button className="text-xs text-primary" onClick={() => { onPick(null); setQ('') }}>Change</button>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true) }} placeholder="Search a model…" className="pl-8" />
          </div>
          {open && (
            <div className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-background shadow-lg">
              {rows.length === 0 && <div className="p-3 text-xs text-muted-foreground">Nothing found yet.</div>}
              {rows.map((r) => (
                <button key={r.slug} className="block w-full px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => { onPick(r); setOpen(false) }}>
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

export function ComparePicker({ kinds }: { kinds: KindOpt[] }) {
  const router = useRouter()
  const [kind, setKind] = React.useState(kinds[0]?.key || 'mobile')
  const [a, setA] = React.useState<D | null>(null)
  const [b, setB] = React.useState<D | null>(null)
  return (
    <div className="mx-auto max-w-3xl rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap gap-2">
        {kinds.map((k) => (
          <button
            key={k.key}
            onClick={() => { setKind(k.key); setA(null); setB(null) }}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${kind === k.key ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
          >
            {k.label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <Box kind={kind} label="First" value={a} onPick={setA} />
        <div className="hidden pb-2 text-muted-foreground sm:block"><ArrowRightLeft className="h-5 w-5" /></div>
        <Box kind={kind} label="Second" value={b} onPick={setB} />
      </div>
      <Button className="mt-4 w-full sm:w-auto" disabled={!a || !b || a.slug === b.slug} onClick={() => router.push(`/compare/view?a=${a!.slug}&b=${b!.slug}&kind=${kind}`)}>
        Compare
      </Button>
    </div>
  )
}
