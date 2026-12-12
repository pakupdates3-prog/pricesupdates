'use client'

import * as React from 'react'
import { KeyRound, Plus, Trash2, RefreshCw, Info, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'

interface KeyInfo {
  id: string
  label: string
  masked: string
  status: 'active' | 'exhausted' | 'disabled' | 'unreadable'
  reason?: string | null
  used: number
  addedAt: string
}

const STATUS: Record<KeyInfo['status'], { text: string; cls: string }> = {
  active: { text: 'Active / Chal rahi', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  exhausted: { text: 'Finished or invalid / Khatam ya ghalat', cls: 'bg-rose-100 text-rose-800 border-rose-200' },
  disabled: { text: 'Turned off / Band', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  unreadable: { text: 'Unreadable, add again / Dobara add karein', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
}

/** English first, Roman Urdu underneath, so the panel can be handed to anyone. */
function Bi({ en, ur, className }: { en: React.ReactNode; ur: React.ReactNode; className?: string }) {
  return (
    <span className={className}>
      <span className="block">{en}</span>
      <span className="block text-[0.85em] italic text-muted-foreground">{ur}</span>
    </span>
  )
}

export default function ResearchKeysPage() {
  const { toast } = useToast()
  const [keys, setKeys] = React.useState<KeyInfo[]>([])
  const [envKeySet, setEnvKeySet] = React.useState(false)
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [label, setLabel] = React.useState('')
  const [keyValue, setKeyValue] = React.useState('')

  const apply = (data: any) => {
    setKeys(data.keys || [])
    setEnvKeySet(!!data.envKeySet)
  }

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/research-keys')
      if (res.ok) apply(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/research-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, key: keyValue }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast({ title: 'Key was not added / Key add nahi hui', description: data.error, variant: 'destructive' })
        return
      }
      apply(data)
      setLabel('')
      setKeyValue('')
      toast({ title: 'Key added / Key add ho gayi', description: 'Checked with Serper and now in use. / Serper se check ho kar ab use mein hai.' })
    } finally {
      setSaving(false)
    }
  }

  const act = async (id: string, action: 'enable' | 'disable' | 'reset') => {
    const res = await fetch('/api/admin/research-keys', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    })
    if (res.ok) apply(await res.json())
  }

  const remove = async (id: string) => {
    if (!window.confirm('Delete this key? / Is key ko hata dein?')) return
    const res = await fetch('/api/admin/research-keys?id=' + encodeURIComponent(id), { method: 'DELETE' })
    if (res.ok) apply(await res.json())
  }

  const hasWorking = keys.some((k) => k.status === 'active') || envKeySet

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <KeyRound className="h-6 w-6 text-primary" /> Search API Keys / Search ki Keys
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          <Bi
            en="Competitor research reads Google results through Serper.dev. When one key runs out of credits, add a new key here. The site automatically uses the next working key."
            ur="Competitor research ke liye Google results Serper.dev se aate hain. Jab ek key ke credits khatam ho jayen, yahan nayi key add kar dein. Site khud agli chalti hui key use karti hai."
          />
        </p>
      </div>

      {!loading && !hasWorking && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
          <Bi
            en="There is no working key right now, so research is stopped. Add a new key below."
            ur="Abhi koi chalti hui key nahi hai, isliye research band hai. Neeche nayi key add karein."
          />
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Keys / Keys ki list</CardTitle>
          <CardDescription>
            <Bi
              en="The top key is used first. The full key is never shown again."
              ur="Upar wali pehle use hoti hai. Poori key kabhi dubara nahi dikhai jati."
            />
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading… / Load ho raha hai…
            </div>
          )}
          {!loading && keys.length === 0 && !envKeySet && (
            <p className="text-sm text-muted-foreground">
              <Bi en="No key has been added yet." ur="Abhi tak koi key add nahi hui." />
            </p>
          )}
          {keys.map((k) => (
            <div key={k.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
              <div className="min-w-0">
                <div className="font-semibold text-sm">{k.label}</div>
                <div className="text-xs text-muted-foreground font-mono">
                  {k.masked} · {k.used} searches used / use hui · {new Date(k.addedAt).toLocaleDateString()}
                </div>
                {k.reason && k.status === 'exhausted' && <div className="text-xs text-rose-700 mt-0.5">{k.reason}</div>}
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={STATUS[k.status].cls}>
                  {STATUS[k.status].text}
                </Badge>
                {k.status === 'exhausted' && (
                  <Button size="sm" variant="outline" onClick={() => act(k.id, 'reset')} title="Try again / Dobara try karein">
                    <RefreshCw className="h-3.5 w-3.5" />
                  </Button>
                )}
                {k.status === 'active' && (
                  <Button size="sm" variant="outline" onClick={() => act(k.id, 'disable')}>
                    Turn off / Band karein
                  </Button>
                )}
                {k.status === 'disabled' && (
                  <Button size="sm" variant="outline" onClick={() => act(k.id, 'enable')}>
                    Turn on / Chalayein
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => remove(k.id)} title="Delete / Hatayein">
                  <Trash2 className="h-4 w-4 text-rose-600" />
                </Button>
              </div>
            </div>
          ))}
          {envKeySet && (
            <div className="flex items-center justify-between rounded-lg border border-dashed p-3 text-sm">
              <span>Server environment key (Hostinger) / Server ki key</span>
              <Badge variant="outline">Backup, used last / Backup, aakhir mein use hoti hai</Badge>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add a new key / Nayi key add karein</CardTitle>
          <CardDescription>
            <a href="https://serper.dev" target="_blank" rel="noopener noreferrer" className="underline">
              serper.dev
            </a>{' '}
            <Bi
              en="Create an account, copy the key from the API Key page and paste it here."
              ur="par account banayein, API Key page se key copy karein aur yahan paste karein."
            />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={add} className="space-y-3">
            <div>
              <Label htmlFor="label">Name (optional) / Naam (zaroori nahi)</Label>
              <Input id="label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Account 2 / Jaise: Account 2" maxLength={60} />
            </div>
            <div>
              <Label htmlFor="key">Serper API key / Serper ki key</Label>
              <Input
                id="key"
                type="password"
                autoComplete="off"
                value={keyValue}
                onChange={(e) => setKeyValue(e.target.value)}
                placeholder="Paste here / Yahan paste karein"
                required
              />
            </div>
            <Button type="submit" disabled={saving || keyValue.trim().length < 16}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
              Add key / Key add karein
            </Button>
            <p className="text-xs text-muted-foreground flex items-start gap-1.5">
              <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              <Bi
                en="The key is checked with Serper when added (costs 1 credit). Invalid or empty keys are not saved."
                ur="Add karte waqt key Serper se check hoti hai (1 credit lagta hai). Galat ya khatam key add nahi hogi."
              />
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
