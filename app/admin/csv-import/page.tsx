'use client'

import * as React from 'react'
import { FileSpreadsheet, Loader2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { csvToPhones, csvRealCount, type CsvPhone } from '@/lib/specs/csv'

type RowState = 'ready' | 'too-few' | 'running' | 'saved' | 'exists' | 'error'
interface Row extends CsvPhone { state: RowState; note?: string; facts: number }

const SAMPLE = `Brand,Model Name,Display Size,Display Type,Resolution,Main Camera,Selfie Camera,Chipset,OS,RAM,Storage,Battery,Charging,Weight,SIM
Samsung,Galaxy A37,6.7 inches,Super AMOLED 120Hz,1080 x 2340 pixels,50 MP + 8 MP + 5 MP,12 MP,Exynos 1480,Android 16,8GB,256GB,5000 mAh,25W wired,196 g,Nano-SIM + eSIM
`

export default function CsvImportPage() {
  const { toast } = useToast()
  const [rows, setRows] = React.useState<Row[]>([])
  const [unmapped, setUnmapped] = React.useState<string[]>([])
  const [fileName, setFileName] = React.useState('')
  const [running, setRunning] = React.useState(false)
  const [batch, setBatch] = React.useState(25)
  const [logs, setLogs] = React.useState<string[]>([])
  const stopRef = React.useRef(false)

  const log = (m: string) => setLogs((p) => [m, ...p.slice(0, 80)])

  const onFile = async (f: File | null) => {
    if (!f) return
    setFileName(f.name)
    const text = await f.text()
    const { phones, unmapped } = csvToPhones(text)
    setUnmapped(unmapped)
    setRows(
      phones.map((p) => {
        const facts = csvRealCount(p.specs)
        return { ...p, facts, state: facts >= 3 ? 'ready' : 'too-few' }
      })
    )
    setLogs([])
    if (!phones.length) toast({ title: 'No rows found', description: 'The file needs a header row and a model-name column.', variant: 'warning' })
  }

  const pending = rows.filter((r) => r.state === 'ready' || r.state === 'error')

  const run = async () => {
    const queue = rows.map((r, i) => ({ r, i })).filter((x) => x.r.state === 'ready' || x.r.state === 'error').slice(0, batch)
    if (!queue.length) return
    stopRef.current = false
    setRunning(true)
    const setState = (i: number, state: RowState, note?: string) => setRows((p) => p.map((r, k) => (k === i ? { ...r, state, note } : r)))
    let ok = 0
    for (const { r, i } of queue) {
      if (stopRef.current) break
      setState(i, 'running')
      try {
        const res = await fetch('/api/specs/fetch-single', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            modelName: r.name,
            imageUrl: r.imageUrl || undefined,
            specs: r.specs,
            category: 'mobile-phones',
            status: 'DRAFT',
            sourceMode: 'BULK',
            forceOverwrite: false,
          }),
        })
        const d = await res.json().catch(() => ({ error: 'Server error (' + res.status + ')' }))
        if (!res.ok) throw new Error(d.error || 'Failed')
        if (d.isDuplicate && d.merged) {
          setState(i, 'exists', d.merged.mode === 'regenerated' ? 'rebuilt from real specs' : d.merged.count ? d.merged.count + ' missing spec(s) added' : 'nothing missing')
          log(`🔁 ${r.name}: already on the site, ${d.merged.mode === 'regenerated' ? 'rebuilt from real specs' : 'checked'}`)
        } else if (d.isDuplicate) {
          setState(i, 'exists', 'duplicate skipped')
          log(`⚠️ ${r.name}: duplicate skipped`)
        } else {
          setState(i, 'saved')
          log(`✓ ${r.name}: saved as Draft`)
        }
        ok++
      } catch (e: any) {
        setState(i, 'error', e.message)
        log(`✗ ${r.name}: ${e.message}`)
      }
      await new Promise((res) => setTimeout(res, 600))
    }
    setRunning(false)
    toast({ title: stopRef.current ? 'Stopped' : 'Batch finished', description: `${ok} row(s) processed as Draft.`, variant: 'success' })
  }

  const downloadSample = () => {
    const blob = new Blob([SAMPLE], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'phones-sample.csv'
    a.click()
  }

  const count = (s: RowState) => rows.filter((r) => r.state === s).length

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold"><FileSpreadsheet className="h-6 w-6" /> CSV Import</h1>
        <p className="text-sm text-muted-foreground">
          Import phone specifications from a CSV file you own or are licensed to use. No website is contacted; every post is saved as Draft and only the values in your file are used.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">1. Choose the file</CardTitle>
          <CardDescription>
            Column names are matched automatically (Brand, Model Name, Display Size, Main Camera, Chipset, OS, RAM, Storage, Battery, Charging, Weight, SIM, Announced…).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted">
              <Upload className="h-4 w-4" /> Select CSV
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => onFile(e.target.files?.[0] || null)} />
            </label>
            <Button variant="outline" size="sm" onClick={downloadSample}>Download sample file</Button>
            {fileName && <span className="text-sm text-muted-foreground">{fileName}</span>}
          </div>
          {unmapped.length > 0 && (
            <p className="text-xs text-muted-foreground">Columns not recognised (ignored): {unmapped.join(', ')}</p>
          )}
        </CardContent>
      </Card>

      {rows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">2. Import as Draft</CardTitle>
            <CardDescription>
              {rows.length} rows · {count('ready') + count('error')} ready · {count('saved')} saved · {count('exists')} already on the site · {count('too-few')} skipped (fewer than 3 real specs)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm">Per run
                <select className="ml-2 rounded-md border bg-background px-2 py-1 text-sm" value={batch} onChange={(e) => setBatch(Number(e.target.value))} disabled={running}>
                  {[10, 25, 50, 100, 200].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <Button onClick={run} disabled={running || pending.length === 0}>
                {running ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importing…</> : `Import next ${Math.min(batch, pending.length)} as Draft`}
              </Button>
              {running && <Button variant="outline" onClick={() => { stopRef.current = true }}>Stop</Button>}
            </div>

            {logs.length > 0 && (
              <div className="max-h-40 overflow-auto rounded-md border bg-muted/30 p-3 font-mono text-xs space-y-0.5">
                {logs.map((l, i) => <div key={i}>{l}</div>)}
              </div>
            )}

            <div className="max-h-[480px] overflow-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-muted text-left text-xs">
                  <tr><th className="p-2">Phone</th><th className="p-2">Real specs</th><th className="p-2">Status</th></tr>
                </thead>
                <tbody>
                  {rows.slice(0, 500).map((r, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-2">{r.name}</td>
                      <td className="p-2">{r.facts}</td>
                      <td className="p-2">
                        <Badge variant={r.state === 'saved' || r.state === 'exists' ? 'default' : r.state === 'error' || r.state === 'too-few' ? 'destructive' : 'secondary'}>
                          {r.state === 'too-few' ? 'skipped' : r.state}
                        </Badge>
                        {r.note && <span className="ml-2 text-xs text-muted-foreground">{r.note}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 500 && <div className="p-2 text-xs text-muted-foreground">Showing the first 500 of {rows.length} rows (all are imported in order).</div>}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
