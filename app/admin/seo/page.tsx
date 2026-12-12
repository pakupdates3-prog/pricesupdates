'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  BarChart3,
  Save,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Loader2,
  Plus,
  Trash2,
  Copy,
  FileText,
  ShieldCheck,
  Globe,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { VERIFICATION_ENGINES } from '@/lib/seo-verification'

interface VerifyFile {
  name: string
  content: string
}

interface CheckResult {
  label: string
  kind: string
  ok: boolean
  detail: string
}

type PageStatus = 'missing' | 'placeholder' | 'draft' | 'published'

interface RecPage {
  slug: string
  title: string
  group: string
  regions: string
  description: string
  needsAddress: boolean
  status: PageStatus
}

const STATUS_LABEL: Record<PageStatus, { text: string; cls: string }> = {
  missing: { text: 'Not created', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  placeholder: { text: 'Placeholder text', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  draft: { text: 'Draft', cls: 'bg-slate-500/15 text-slate-600 dark:text-slate-300' },
  published: { text: 'Live', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
}

export default function AdminSeoSettingsPage() {
  const { toast } = useToast()

  /* ---------- default metadata + verification ---------- */
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [siteTitle, setSiteTitle] = React.useState('')
  const [defaultDesc, setDefaultDesc] = React.useState('')
  const [codes, setCodes] = React.useState<Record<string, string>>({})
  const [customMetaRaw, setCustomMetaRaw] = React.useState('')
  const [files, setFiles] = React.useState<VerifyFile[]>([])
  const [checking, setChecking] = React.useState(false)
  const [checkResults, setCheckResults] = React.useState<CheckResult[] | null>(null)

  /* ---------- recommended pages ---------- */
  const [pages, setPages] = React.useState<RecPage[]>([])
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [overwrite, setOverwrite] = React.useState(false)
  const [creating, setCreating] = React.useState(false)
  const [pageResults, setPageResults] = React.useState<{ slug: string; result: string; reason?: string }[] | null>(null)
  const [siteName, setSiteName] = React.useState('Pricesupdates')
  const [email, setEmail] = React.useState('')
  const [legalName, setLegalName] = React.useState('')
  const [address, setAddress] = React.useState('')
  const [country, setCountry] = React.useState('')

  const sitemapUrl = typeof window !== 'undefined' ? `${window.location.origin}/sitemap.xml` : '/sitemap.xml'

  const loadPages = React.useCallback(async () => {
    const res = await fetch('/api/admin/recommended-pages', { cache: 'no-store' })
    if (!res.ok) return
    const data = await res.json()
    const list: RecPage[] = data.pages || []
    setPages(list)
    setSelected(new Set(list.filter((p) => (p.status === 'missing' || p.status === 'placeholder') && !p.needsAddress).map((p) => p.slug)))
  }, [])

  React.useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/admin/seo', { cache: 'no-store' })
        if (res.ok) {
          const d = await res.json()
          setSiteTitle(d.siteTitle || '')
          setDefaultDesc(d.defaultDescription || '')
          setCodes(d.engines || {})
          setFiles(d.files || [])
          setCustomMetaRaw(
            (d.customMeta || []).map((t: { name: string; content: string }) => `<meta name="${t.name}" content="${t.content}" />`).join('\n')
          )
        }
        await loadPages()
      } finally {
        setLoading(false)
      }
    })()
  }, [loadPages])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteTitle,
          defaultDescription: defaultDesc,
          engines: codes,
          customMetaRaw,
          files,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast({
          title: 'Could not save',
          description: (data.errors && data.errors.join(' ')) || data.error || 'Please check the fields.',
          variant: 'destructive',
        })
      } else {
        toast({
          title: 'SEO settings saved',
          description: 'Verification tags are now live in your site <head>. Use "Check live site" to confirm.',
          variant: 'success',
        })
        setCheckResults(null)
      }
    } finally {
      setSaving(false)
    }
  }

  const handleCheck = async () => {
    setChecking(true)
    setCheckResults(null)
    try {
      const res = await fetch('/api/admin/seo/check', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        toast({ title: 'Check failed', description: data.error || 'Could not reach the live site.', variant: 'destructive' })
      } else if (!data.results.length) {
        toast({ title: 'Nothing to check', description: 'Save at least one verification code or file first.' })
      } else {
        setCheckResults(data.results)
      }
    } finally {
      setChecking(false)
    }
  }

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text)
    toast({ title: 'Copied', description: text })
  }

  const toggle = (slug: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(slug) ? next.delete(slug) : next.add(slug)
      return next
    })

  const handleCreate = async () => {
    setCreating(true)
    setPageResults(null)
    try {
      const res = await fetch('/api/admin/recommended-pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slugs: Array.from(selected), siteName, email, legalName, address, country, overwrite }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast({ title: 'Could not create pages', description: data.error || 'Please check the form.', variant: 'destructive' })
      } else {
        setPageResults(data.results)
        const made = data.results.filter((r: { result: string }) => r.result !== 'skipped').length
        toast({ title: `${made} page(s) published`, description: 'They are live and included in your sitemap.', variant: 'success' })
        await loadPages()
      }
    } finally {
      setCreating(false)
    }
  }

  const groups = Array.from(new Set(pages.map((p) => p.group)))

  if (loading) {
    return (
      <div className="p-8 flex items-center text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Loading SEO settings…
      </div>
    )
  }

  return (
    <div className="space-y-8 p-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <BarChart3 className="h-7 w-7 text-blue-500" />
          <span>SEO &amp; Search Indexing Settings</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Verify your site with search engines, submit your sitemap and publish the legal / trust pages Google and other
          search engines expect for visitors in the EU, USA and other countries.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Default metadata */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Default Search Metadata</CardTitle>
            <CardDescription className="text-xs">
              Fallback title and description used when a page has not set its own SEO tags. Leave empty to keep built-in defaults.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Default Site Title</Label>
              <Input value={siteTitle} onChange={(e) => setSiteTitle(e.target.value)} placeholder="Pricesupdates — Global Price Intelligence" maxLength={120} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Default Meta Description</Label>
              <Textarea rows={3} value={defaultDesc} onChange={(e) => setDefaultDesc(e.target.value)} placeholder="Under 160 characters" maxLength={320} />
            </div>
          </CardContent>
        </Card>

        {/* Verification codes */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Search Engine Verification
            </CardTitle>
            <CardDescription className="text-xs">
              Paste the verification code (or the whole &lt;meta&gt; tag) each search engine gives you, press Save, then go back to the
              engine and click Verify. The tag is added to your site&apos;s &lt;head&gt; automatically — no code editing needed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {VERIFICATION_ENGINES.map((engine) => (
              <div key={engine.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <Label className="text-xs font-semibold">{engine.label}</Label>
                  <a
                    href={engine.consoleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-blue-600 hover:underline inline-flex items-center"
                  >
                    Open {engine.label.split(' ')[0]} <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
                <Input
                  value={codes[engine.id] || ''}
                  onChange={(e) => setCodes((c) => ({ ...c, [engine.id]: e.target.value }))}
                  placeholder={engine.placeholder}
                  className="font-mono text-xs"
                  autoComplete="off"
                  spellCheck={false}
                />
                <p className="text-[11px] text-muted-foreground">
                  Adds <code>{`<meta name="${engine.metaName}" content="…" />`}</code>
                  {engine.note ? ` — ${engine.note}` : ''}
                </p>
              </div>
            ))}

            <div className="space-y-1.5 pt-2 border-t">
              <Label className="text-xs font-semibold">Any other search engine / tool (meta tags)</Label>
              <Textarea
                rows={3}
                value={customMetaRaw}
                onChange={(e) => setCustomMetaRaw(e.target.value)}
                placeholder={'<meta name="some-engine-verification" content="abc123" />'}
                className="font-mono text-xs"
                spellCheck={false}
              />
              <p className="text-[11px] text-muted-foreground">
                Paste one or more full &lt;meta name=… content=…&gt; tags exactly as the search engine shows them. Only meta tags are accepted.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Verification files */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-500" /> Verification Files (HTML file method)
            </CardTitle>
            <CardDescription className="text-xs">
              Some engines ask you to upload a file instead (for example <code>google1a2b3c4d5e6f.html</code>, <code>BingSiteAuth.xml</code>,{' '}
              <code>yandex_xxxx.html</code>). Enter the file name and its contents here and we serve it at your site root.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {files.length === 0 && <p className="text-xs text-muted-foreground">No files added.</p>}
            {files.map((f, i) => (
              <div key={i} className="rounded-lg border p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Input
                    value={f.name}
                    onChange={(e) => setFiles((fs) => fs.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                    placeholder="google1a2b3c4d5e6f.html"
                    className="font-mono text-xs"
                    spellCheck={false}
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))} aria-label="Remove file">
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
                <Textarea
                  rows={2}
                  value={f.content}
                  onChange={(e) => setFiles((fs) => fs.map((x, j) => (j === i ? { ...x, content: e.target.value } : x)))}
                  placeholder="File contents, e.g. google-site-verification: google1a2b3c4d5e6f.html"
                  className="font-mono text-xs"
                  spellCheck={false}
                />
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setFiles((fs) => [...fs, { name: '', content: '' }])}>
              <Plus className="h-4 w-4 mr-1" /> Add verification file
            </Button>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="outline" onClick={handleCheck} disabled={checking}>
            {checking ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-1.5" />}
            Check live site
          </Button>
          <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white font-medium">
            {saving ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
            Save SEO Settings
          </Button>
        </div>

        {checkResults && (
          <Card>
            <CardContent className="pt-5 space-y-2">
              {checkResults.map((r, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  {r.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-red-500" />}
                  <span className="font-medium">{r.label}</span>
                  <span className="text-xs text-muted-foreground">({r.kind}) — {r.detail}</span>
                </div>
              ))}
              <p className="text-[11px] text-muted-foreground pt-1">
                If a tag is &quot;not found yet&quot;, wait a minute (cache) and check again. This tests your live public homepage, which is exactly what search engines see.
              </p>
            </CardContent>
          </Card>
        )}
      </form>

      {/* Sitemap */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Globe className="h-4 w-4 text-blue-500" /> Sitemap &amp; Crawlers
          </CardTitle>
          <CardDescription className="text-xs">
            Your sitemap is generated automatically and includes all published posts, pages, categories and country pages. After verifying, submit it in each engine.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between gap-2 p-3 rounded-lg border bg-muted/20">
            <div className="min-w-0">
              <span className="font-semibold text-xs">XML Sitemap — submit this URL</span>
              <p className="text-[11px] text-muted-foreground font-mono truncate">{sitemapUrl}</p>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button type="button" variant="ghost" size="sm" onClick={() => copy(sitemapUrl)}>
                <Copy className="h-3.5 w-3.5 mr-1" /> Copy
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/sitemap.xml" target="_blank">
                  <ExternalLink className="h-3.5 w-3.5 mr-1" /> View
                </Link>
              </Button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 p-3 rounded-lg border bg-muted/20">
            <div>
              <span className="font-semibold text-xs">Robots.txt</span>
              <p className="text-[11px] text-muted-foreground font-mono">/robots.txt</p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/robots.txt" target="_blank">
                <ExternalLink className="h-3.5 w-3.5 mr-1" /> View
              </Link>
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Yahoo, AOL, DuckDuckGo and Ecosia use Bing&apos;s index, so submitting your sitemap to Bing Webmaster Tools covers them. Yahoo/AOL have no separate verification.
          </p>
        </CardContent>
      </Card>

      {/* Recommended pages */}
      <Card id="recommended-pages">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <FileText className="h-4 w-4 text-purple-500" /> Recommended Pages (EU, UK, USA &amp; other countries)
          </CardTitle>
          <CardDescription className="text-xs">
            Legal and trust pages Google, AdSense and regulators expect. Fill in your details, tick the pages you want and press Create — they are
            published instantly, added to your sitemap and can be edited later under Pages. These are good-faith templates; please review them
            (ideally with a lawyer) and keep them true to how you actually run the site.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Site name</Label>
              <Input value={siteName} onChange={(e) => setSiteName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Public contact email *</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@yourdomain.com" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Business / owner name (optional)</Label>
              <Input value={legalName} onChange={(e) => setLegalName(e.target.value)} placeholder="Company or your name" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Country of operation (optional)</Label>
              <Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Pakistan" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-semibold">Postal address (optional — required only for the German Impressum)</Label>
              <Textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, City, Postal code" />
            </div>
          </div>

          <div className="space-y-4">
            {groups.map((g) => (
              <div key={g} className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{g}</h3>
                <div className="rounded-lg border divide-y">
                  {pages
                    .filter((p) => p.group === g)
                    .map((p) => {
                      const st = STATUS_LABEL[p.status]
                      const blocked = p.needsAddress && !address.trim()
                      return (
                        <label key={p.slug} className={`flex items-start gap-3 p-3 text-sm cursor-pointer ${blocked ? 'opacity-60' : ''}`}>
                          <input
                            type="checkbox"
                            className="mt-1 h-4 w-4"
                            checked={selected.has(p.slug)}
                            onChange={() => toggle(p.slug)}
                            disabled={blocked}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium">{p.title}</span>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${st.cls}`}>{st.text}</span>
                              <span className="text-[11px] text-muted-foreground font-mono">/{p.slug}</span>
                            </div>
                            <p className="text-[11px] text-muted-foreground mt-0.5">{p.description}</p>
                            <p className="text-[11px] text-muted-foreground">For: {p.regions}</p>
                            {blocked && <p className="text-[11px] text-amber-600">Enter a postal address above to enable this page.</p>}
                          </div>
                        </label>
                      )
                    })}
                </div>
              </div>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" className="h-4 w-4" checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)} />
            Overwrite pages that already have my own content (by default only missing pages and short placeholder text are replaced)
          </label>

          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSelected(new Set(pages.filter((p) => !(p.needsAddress && !address.trim())).map((p) => p.slug)))}
              >
                Select all
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
                Clear
              </Button>
            </div>
            <Button
              type="button"
              onClick={handleCreate}
              disabled={creating || selected.size === 0}
              className="bg-purple-600 hover:bg-purple-700 text-white font-medium"
            >
              {creating ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Plus className="h-4 w-4 mr-1.5" />}
              Create / publish {selected.size} page{selected.size === 1 ? '' : 's'}
            </Button>
          </div>

          {pageResults && (
            <div className="rounded-lg border p-3 space-y-1">
              {pageResults.map((r) => (
                <div key={r.slug} className="text-xs flex items-center gap-2">
                  {r.result === 'skipped' ? <XCircle className="h-3.5 w-3.5 text-amber-500" /> : <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                  <span className="font-mono">/{r.slug}</span>
                  <span className="text-muted-foreground">
                    {r.result}
                    {r.reason ? ` — ${r.reason}` : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
