'use client'

import * as React from 'react'
import {
  Link2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Save,
  Globe,
  DollarSign,
  Loader2,
  Info,
  ExternalLink,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useToast } from '@/components/ui/use-toast'

export default function AffiliatesPage() {
  const { toast } = useToast()
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  const [amazon, setAmazon] = React.useState({
    enabled: false,
    tag: '',
    apiKey: '',
    region: 'US',
  })

  const [daraz, setDaraz] = React.useState({
    enabled: false,
    affiliateId: '',
    apiKey: '',
  })

  const [custom, setCustom] = React.useState({
    enabled: false,
    disclosureText: 'We may earn an affiliate commission when you purchase through links on our site.',
  })

  // Load from API
  React.useEffect(() => {
    fetch('/api/affiliates')
      .then((res) => res.json())
      .then((data) => {
        if (data?.affiliates) {
          setAmazon(data.affiliates.amazon || amazon)
          setDaraz(data.affiliates.daraz || daraz)
          setCustom(data.affiliates.custom || custom)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const res = await fetch('/api/affiliates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amazon, daraz, custom }),
      })

      if (!res.ok) throw new Error('Failed to update affiliate settings')

      toast({
        title: 'Settings Saved',
        description: 'Affiliate integration parameters updated successfully.',
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Save Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-8 p-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <Link2 className="h-7 w-7 text-blue-500" />
            <span>Affiliate & Marketplace Monetization</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage commercial affiliate API integrations, store tags, and editorial disclosure settings.
          </p>
        </div>

        <Badge variant="outline" className="px-3 py-1.5 border-emerald-500/50 bg-emerald-500/10 text-emerald-400 flex items-center space-x-1.5">
          <ShieldCheck className="h-4 w-4" />
          <span>White-Label Guard: ACTIVE</span>
        </Badge>
      </div>

      {/* Strict Protection Alert */}
      <Alert className="border-blue-500/40 bg-blue-500/5 text-blue-300">
        <Info className="h-4 w-4 mr-2 text-blue-400" />
        <AlertTitle className="text-xs font-semibold">Strict Editorial Safeguard Active</AlertTitle>
        <AlertDescription className="text-xs leading-relaxed">
          Until you explicitly enable an affiliate program and enter your verified API credentials below, all generated articles, specifications tables, and price quotes will <strong>never mention Amazon, Daraz, or competitor store names</strong>. All quotes are cleanly branded as &ldquo;Official Retail&rdquo; and &ldquo;Authorized Distributors&rdquo;.
        </AlertDescription>
      </Alert>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Amazon Associates */}
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-base font-semibold flex items-center space-x-2">
                  <span>Amazon Associates Integration</span>
                  <Badge variant={amazon.enabled && amazon.apiKey ? 'default' : 'secondary'} className="text-[10px]">
                    {amazon.enabled && amazon.apiKey ? 'Connected' : 'Disabled (No Branding)'}
                  </Badge>
                </CardTitle>
                <CardDescription className="text-xs">
                  Connect Amazon Product Advertising API (PA-API) to pull verified live prices and affiliate buy links.
                </CardDescription>
              </div>
              <Switch
                checked={amazon.enabled}
                onCheckedChange={(checked) => setAmazon({ ...amazon, enabled: checked })}
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Associate Tracking Tag</Label>
                <Input
                  value={amazon.tag}
                  onChange={(e) => setAmazon({ ...amazon, tag: e.target.value })}
                  placeholder="e.g. yourstore-20"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Marketplace Region</Label>
                <select
                  value={amazon.region}
                  onChange={(e) => setAmazon({ ...amazon, region: e.target.value })}
                  className="w-full h-10 px-3 py-2 text-xs bg-background border border-input rounded-md"
                >
                  <option value="US">United States (Amazon.com)</option>
                  <option value="UK">United Kingdom (Amazon.co.uk)</option>
                  <option value="DE">Germany (Amazon.de)</option>
                  <option value="IN">India (Amazon.in)</option>
                  <option value="AE">UAE (Amazon.ae)</option>
                </select>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs font-semibold">PA-API Access Key</Label>
                <Input
                  type="password"
                  value={amazon.apiKey}
                  onChange={(e) => setAmazon({ ...amazon, apiKey: e.target.value })}
                  placeholder="AKIAIOSFODNN7EXAMPLE"
                  className="text-xs font-mono"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Daraz Affiliate Program */}
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-base font-semibold flex items-center space-x-2">
                  <span>Daraz Affiliate Program</span>
                  <Badge variant={daraz.enabled && daraz.apiKey ? 'default' : 'secondary'} className="text-[10px]">
                    {daraz.enabled && daraz.apiKey ? 'Connected' : 'Disabled (No Branding)'}
                  </Badge>
                </CardTitle>
                <CardDescription className="text-xs">
                  Connect Daraz Open Platform to generate regional South Asia price feeds and commission links.
                </CardDescription>
              </div>
              <Switch
                checked={daraz.enabled}
                onCheckedChange={(checked) => setDaraz({ ...daraz, enabled: checked })}
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Partner / Affiliate ID</Label>
                <Input
                  value={daraz.affiliateId}
                  onChange={(e) => setDaraz({ ...daraz, affiliateId: e.target.value })}
                  placeholder="e.g. 1048292"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Daraz App API Key</Label>
                <Input
                  type="password"
                  value={daraz.apiKey}
                  onChange={(e) => setDaraz({ ...daraz, apiKey: e.target.value })}
                  placeholder="Paste Daraz API App Secret"
                  className="text-xs font-mono"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Affiliate Disclosure & Legal */}
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">FTC & Legal Affiliate Disclosure</CardTitle>
            <CardDescription className="text-xs">
              This statement will automatically appear in articles whenever active affiliate links are embedded.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={custom.disclosureText}
              onChange={(e) => setCustom({ ...custom, disclosureText: e.target.value })}
              rows={3}
              className="text-xs"
            />
          </CardContent>
        </Card>

        {/* Save Bar */}
        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-6 shadow"
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving Configuration…
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Affiliate Settings
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
