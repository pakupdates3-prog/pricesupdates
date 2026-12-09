'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Settings,
  Save,
  Shield,
  Check,
  Info,
  Link2,
  Image as ImageIcon,
  Upload,
  Trash2,
  Sparkles,
  Globe,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'

export default function AdminSettingsPage() {
  const { toast } = useToast()

  const [siteName, setSiteName] = React.useState('Price Intelligence')
  const [siteTagline, setSiteTagline] = React.useState('Global Product Prices & Reviews')
  const [priceNoteText, setPriceNoteText] = React.useState(
    'Price Note: Prices may go up or down over time due to market conditions, availability, seller pricing, taxes, and other factors. We make every effort to keep the information updated, but prices may vary from the actual market price. For the most accurate current price, we recommend checking with nearby or authorized sellers before making a purchase.'
  )
  const [priceNoteEnabled, setPriceNoteEnabled] = React.useState(true)
  const [freshHours, setFreshHours] = React.useState(24)
  const [recentHours, setRecentHours] = React.useState(168)
  const [agingHours, setAgingHours] = React.useState(720)
  const [doubleOptin, setDoubleOptin] = React.useState(true)

  // Branding Images State
  const [headerLogo, setHeaderLogo] = React.useState('')
  const [footerLogo, setFooterLogo] = React.useState('')
  const [siteFavicon, setSiteFavicon] = React.useState('')
  const [headerLogoHeight, setHeaderLogoHeight] = React.useState('36')
  const [footerLogoHeight, setFooterLogoHeight] = React.useState('32')

  const [uploadingHeaderLogo, setUploadingHeaderLogo] = React.useState(false)
  const [uploadingFooterLogo, setUploadingFooterLogo] = React.useState(false)
  const [uploadingFavicon, setUploadingFavicon] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  // Load settings on mount
  React.useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          const s = data.settings
          if (s.site_name) setSiteName(s.site_name)
          if (s.site_tagline) setSiteTagline(s.site_tagline)
          if (s.price_note_text) setPriceNoteText(s.price_note_text)
          if (s.price_note_enabled !== undefined) setPriceNoteEnabled(s.price_note_enabled !== 'false')
          if (s.fresh_threshold_hours) setFreshHours(parseInt(s.fresh_threshold_hours, 10))
          if (s.recent_threshold_hours) setRecentHours(parseInt(s.recent_threshold_hours, 10))
          if (s.aging_threshold_hours) setAgingHours(parseInt(s.aging_threshold_hours, 10))
          if (s.double_optin_enabled !== undefined) setDoubleOptin(s.double_optin_enabled !== 'false')

          if (s.header_logo) setHeaderLogo(s.header_logo)
          if (s.footer_logo) setFooterLogo(s.footer_logo)
          if (s.site_favicon) setSiteFavicon(s.site_favicon)
          if (s.header_logo_height) setHeaderLogoHeight(s.header_logo_height)
          if (s.footer_logo_height) setFooterLogoHeight(s.footer_logo_height)
        }
      })
      .catch(() => {})
  }, [])

  // Universal image upload handler with automatic WebP conversion
  const handleImageUpload = async (
    file: File,
    type: 'header' | 'footer' | 'favicon'
  ) => {
    const formData = new FormData()
    formData.append('file', file)
    if (type === 'favicon') {
      formData.append('isFavicon', 'true')
    } else {
      formData.append('isLogo', 'true')
    }

    if (type === 'header') setUploadingHeaderLogo(true)
    if (type === 'footer') setUploadingFooterLogo(true)
    if (type === 'favicon') setUploadingFavicon(true)

    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')

      const webpUrl = data.asset.url

      if (type === 'header') {
        setHeaderLogo(webpUrl)
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ header_logo: webpUrl }),
        })
      } else if (type === 'footer') {
        setFooterLogo(webpUrl)
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ footer_logo: webpUrl }),
        })
      } else if (type === 'favicon') {
        setSiteFavicon(webpUrl)
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ site_favicon: webpUrl }),
        })
      }

      toast({
        title: 'Image Uploaded & Compressed',
        description: `Successfully converted to high-quality WebP format and saved.`,
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Upload Error',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      if (type === 'header') setUploadingHeaderLogo(false)
      if (type === 'footer') setUploadingFooterLogo(false)
      if (type === 'favicon') setUploadingFavicon(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          site_name: siteName,
          site_tagline: siteTagline,
          price_note_text: priceNoteText,
          price_note_enabled: priceNoteEnabled ? 'true' : 'false',
          fresh_threshold_hours: String(freshHours),
          recent_threshold_hours: String(recentHours),
          aging_threshold_hours: String(agingHours),
          double_optin_enabled: doubleOptin ? 'true' : 'false',
          header_logo: headerLogo,
          footer_logo: footerLogo,
          site_favicon: siteFavicon,
          header_logo_height: headerLogoHeight,
          footer_logo_height: footerLogoHeight,
        }),
      })

      if (!res.ok) throw new Error('Failed to save settings')

      toast({
        title: 'Settings Saved',
        description: 'All system settings, branding logos, and favicon updated successfully.',
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Error Saving Settings',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8 p-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <Settings className="h-7 w-7 text-blue-500" />
          <span>System Settings & Branding</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure site identity, Header Logo, Footer Logo, browser Favicon, price disclaimers, and data freshness thresholds.
        </p>
      </div>

      {/* Permalinks Shortcut Card */}
      <Card className="border-blue-500/30 bg-blue-500/5">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-semibold text-xs text-foreground">Permalinks & URL Structure</h4>
              <p className="text-[11px] text-muted-foreground">Configure custom post URL patterns (/%category%/%postname%/, /%postname%/, etc.).</p>
            </div>
          </div>
          <Button variant="outline" size="sm" asChild className="text-xs shrink-0 bg-background">
            <Link href="/admin/settings/permalinks">Configure Permalinks &rarr;</Link>
          </Button>
        </CardContent>
      </Card>

      <form onSubmit={handleSave} className="space-y-6">
        {/* ================= BRANDING & LOGOS ================= */}
        <Card className="border-2 border-primary/20 shadow-xs">
          <CardHeader className="pb-3 border-b bg-muted/10">
            <div className="flex items-center space-x-2">
              <ImageIcon className="h-5 w-5 text-primary" />
              <div>
                <CardTitle className="text-base font-bold">Site Branding & Logos (Auto-WebP Compression)</CardTitle>
                <CardDescription className="text-xs">
                  Upload images in ANY format (PNG, JPG, SVG, GIF, etc.). The system automatically compresses them into high-quality modern WebP format and adjusts dimensions.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pt-5">
            {/* 1. Header Logo */}
            <div className="p-4 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <Label className="text-xs font-bold text-foreground block">
                    Header Logo (Top Navigation)
                  </Label>
                  <span className="text-[11px] text-muted-foreground">
                    Displayed on the website header. Transparent PNG or SVG recommended.
                  </span>
                </div>
                {headerLogo && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setHeaderLogo('')}
                    className="text-xs text-rose-500 hover:text-rose-600 h-8 px-2"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    Remove Logo
                  </Button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                {/* Live Preview Box */}
                <div className="h-16 w-48 rounded-xl border border-dashed border-border flex items-center justify-center p-2 bg-muted/20 shrink-0">
                  {headerLogo ? (
                    <img
                      src={headerLogo}
                      alt="Header Logo Preview"
                      style={{ maxHeight: `${headerLogoHeight || 36}px` }}
                      className="w-auto object-contain"
                    />
                  ) : (
                    <div className="flex items-center space-x-2 text-muted-foreground text-xs font-medium">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span>Default Text Logo</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-2 w-full">
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleImageUpload(file, 'header')
                      }}
                      disabled={uploadingHeaderLogo}
                      className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:bg-primary file:text-primary-foreground"
                    />
                    {uploadingHeaderLogo && <span className="text-xs text-muted-foreground animate-pulse">Converting to WebP...</span>}
                  </div>

                  <div className="flex items-center gap-2">
                    <Label htmlFor="headerHeight" className="text-[11px] text-muted-foreground shrink-0">
                      Max Height (px):
                    </Label>
                    <Input
                      id="headerHeight"
                      type="number"
                      value={headerLogoHeight}
                      onChange={(e) => setHeaderLogoHeight(e.target.value)}
                      className="w-24 h-7 text-xs font-mono"
                      min="20"
                      max="80"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Footer Logo */}
            <div className="p-4 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <Label className="text-xs font-bold text-foreground block">
                    Footer Logo (Bottom Area)
                  </Label>
                  <span className="text-[11px] text-muted-foreground">
                    Displayed above the footer description. Leave empty to use default.
                  </span>
                </div>
                {footerLogo && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFooterLogo('')}
                    className="text-xs text-rose-500 hover:text-rose-600 h-8 px-2"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    Remove Logo
                  </Button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                <div className="h-14 w-44 rounded-xl border border-dashed border-border flex items-center justify-center p-2 bg-muted/20 shrink-0">
                  {footerLogo ? (
                    <img
                      src={footerLogo}
                      alt="Footer Logo Preview"
                      style={{ maxHeight: `${footerLogoHeight || 32}px` }}
                      className="w-auto object-contain"
                    />
                  ) : (
                    <div className="flex items-center space-x-2 text-muted-foreground text-xs font-medium">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span>Default Brand Icon</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-2 w-full">
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleImageUpload(file, 'footer')
                      }}
                      disabled={uploadingFooterLogo}
                      className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:bg-primary file:text-primary-foreground"
                    />
                    {uploadingFooterLogo && <span className="text-xs text-muted-foreground animate-pulse">Converting to WebP...</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Browser Favicon */}
            <div className="p-4 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <Label className="text-xs font-bold text-foreground block">
                    Browser Tab Favicon
                  </Label>
                  <span className="text-[11px] text-muted-foreground">
                    Displayed in browser tabs and bookmarks. Upload any square image/logo.
                  </span>
                </div>
                {siteFavicon && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSiteFavicon('')}
                    className="text-xs text-rose-500 hover:text-rose-600 h-8 px-2"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    Reset to Default
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-4 pt-1">
                <div className="h-12 w-12 rounded-xl border border-dashed border-border flex items-center justify-center bg-muted/20 shrink-0">
                  {siteFavicon ? (
                    <img
                      src={siteFavicon}
                      alt="Favicon Preview"
                      className="h-8 w-8 object-contain rounded-md"
                    />
                  ) : (
                    <Globe className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>

                <div className="flex-1 space-y-1">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleImageUpload(file, 'favicon')
                    }}
                    disabled={uploadingFavicon}
                    className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:bg-primary file:text-primary-foreground"
                  />
                  {uploadingFavicon && <span className="text-xs text-muted-foreground animate-pulse">Resizing &amp; converting to WebP icon...</span>}
                  <p className="text-[10px] text-muted-foreground">
                    Auto-resized to crisp 128x128 WebP icon suitable for all desktop and mobile browsers.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* General Site Information */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">General Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="siteName" className="text-xs font-semibold">
                Site Name
              </Label>
              <Input
                id="siteName"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="siteTagline" className="text-xs font-semibold">
                Tagline
              </Label>
              <Input
                id="siteTagline"
                value={siteTagline}
                onChange={(e) => setSiteTagline(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Mandatory Price Disclaimer Callout */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Mandatory Price Disclaimer</CardTitle>
                <CardDescription className="text-xs">
                  Required legal notice appended to all price intelligence guides.
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="noteActive"
                  checked={priceNoteEnabled}
                  onCheckedChange={setPriceNoteEnabled}
                />
                <Label htmlFor="noteActive" className="text-xs font-medium cursor-pointer">
                  Enabled
                </Label>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              rows={4}
              value={priceNoteText}
              onChange={(e) => setPriceNoteText(e.target.value)}
              className="text-xs leading-relaxed"
            />
            <p className="text-[11px] text-muted-foreground flex items-center">
              <Info className="h-3.5 w-3.5 mr-1 text-blue-500 shrink-0" />
              Automatically placed on all AI-generated articles and public product pages.
            </p>
          </CardContent>
        </Card>

        {/* Price Freshness Thresholds */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Price Freshness Thresholds (Hours)</CardTitle>
            <CardDescription className="text-xs">
              Determine when a recorded market price is marked as Fresh, Recent, Aging, or Stale.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Fresh Threshold (hours)</Label>
                <Input
                  type="number"
                  value={freshHours}
                  onChange={(e) => setFreshHours(parseInt(e.target.value, 10))}
                  className="font-mono text-xs"
                />
                <span className="text-[10px] text-muted-foreground">Default: 24 hrs</span>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Recent Threshold (hours)</Label>
                <Input
                  type="number"
                  value={recentHours}
                  onChange={(e) => setRecentHours(parseInt(e.target.value, 10))}
                  className="font-mono text-xs"
                />
                <span className="text-[10px] text-muted-foreground">Default: 168 hrs (7 days)</span>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Aging Threshold (hours)</Label>
                <Input
                  type="number"
                  value={agingHours}
                  onChange={(e) => setAgingHours(parseInt(e.target.value, 10))}
                  className="font-mono text-xs"
                />
                <span className="text-[10px] text-muted-foreground">Default: 720 hrs (30 days)</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscriber Policy */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Subscribers & Email Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="optin" className="text-xs font-semibold cursor-pointer">
                  Require Double Opt-In Verification
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Subscribers must click a secure verification link in their email before receiving price drop
                  alerts.
                </p>
              </div>
              <Switch id="optin" checked={doubleOptin} onCheckedChange={setDoubleOptin} />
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
            {saving ? 'Saving...' : 'Save System Settings'}
          </Button>
        </div>
      </form>
    </div>
  )
}
