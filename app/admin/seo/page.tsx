'use client'

import * as React from 'react'
import Link from 'next/link'
import { BarChart3, Globe, Save, ExternalLink, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'

export default function AdminSeoSettingsPage() {
  const { toast } = useToast()

  const [siteTitle, setSiteTitle] = React.useState('Pricesupdates — Global Price Intelligence & Reviews')
  const [defaultMetaDesc, setDefaultMetaDesc] = React.useState(
    'Real-time verified market prices, product specifications, and comparison guides across Pakistan, India, UAE, US, UK, and European markets.'
  )
  const [googleVerify, setGoogleVerify] = React.useState('')
  const [bingVerify, setBingVerify] = React.useState('')
  const [enableSitemap, setEnableSitemap] = React.useState(true)
  const [enableRobots, setEnableRobots] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast({
        title: 'SEO Settings Updated',
        description: 'Global meta tags, sitemap parameters, and verification codes updated.',
        variant: 'success',
      })
    }, 500)
  }

  return (
    <div className="space-y-8 p-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <BarChart3 className="h-7 w-7 text-blue-500" />
          <span>SEO & Search Indexing Settings</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage site-wide meta tags, webmaster verification tags, and XML sitemaps for Google, Bing, and
          European search engines.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Default Search Metadata</CardTitle>
            <CardDescription className="text-xs">
              Fallback meta data used when an article or page has not specified custom SEO tags.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Default Site Title</Label>
              <Input
                value={siteTitle}
                onChange={(e) => setSiteTitle(e.target.value)}
                placeholder="Site Title"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Default Meta Description</Label>
              <Textarea
                rows={3}
                value={defaultMetaDesc}
                onChange={(e) => setDefaultMetaDesc(e.target.value)}
                placeholder="Default description under 160 characters"
              />
            </div>
          </CardContent>
        </Card>

        {/* Webmaster Verification */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Search Engine Verification</CardTitle>
            <CardDescription className="text-xs">
              Verify ownership in Google Search Console and Bing Webmaster Tools.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Google Search Console Verification Code</Label>
              <Input
                value={googleVerify}
                onChange={(e) => setGoogleVerify(e.target.value)}
                placeholder="google-site-verification=..."
                className="font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Bing Webmaster Verification Code</Label>
              <Input
                value={bingVerify}
                onChange={(e) => setBingVerify(e.target.value)}
                placeholder="msvalidate.01=..."
                className="font-mono text-xs"
              />
            </div>
          </CardContent>
        </Card>

        {/* Crawlers & Sitemaps */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Sitemaps & Crawlers</CardTitle>
            <CardDescription className="text-xs">
              Automated endpoints generated dynamically by Next.js.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <div className="space-y-0.5">
                <span className="font-semibold text-xs">XML Sitemap Endpoint</span>
                <p className="text-[11px] text-muted-foreground font-mono">/sitemap.xml</p>
              </div>
              <Button variant="ghost" size="xs" asChild>
                <Link href="/sitemap.xml" target="_blank">
                  <ExternalLink className="h-3.5 w-3.5 mr-1" />
                  View Live
                </Link>
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <div className="space-y-0.5">
                <span className="font-semibold text-xs">Robots.txt Directives</span>
                <p className="text-[11px] text-muted-foreground font-mono">/robots.txt</p>
              </div>
              <Button variant="ghost" size="xs" asChild>
                <Link href="/robots.txt" target="_blank">
                  <ExternalLink className="h-3.5 w-3.5 mr-1" />
                  View Live
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
          >
            <Save className="mr-1.5 h-4 w-4" />
            Save SEO Settings
          </Button>
        </div>
      </form>
    </div>
  )
}
