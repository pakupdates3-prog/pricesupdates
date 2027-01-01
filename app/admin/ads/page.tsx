'use client'

import * as React from 'react'
import {
  Megaphone,
  CheckCircle2,
  XCircle,
  Edit,
  Shield,
  Smartphone,
  Monitor,
  Layers,
  Save,
  AlertCircle,
  Eye,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { ALL_AD_PLACEMENTS, AdPlacementKey } from '@/lib/ads'

export default function AdminAdsPage() {
  const { toast } = useToast()
  const [placements, setPlacements] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  // AdSense account code (goes into <head> of every public page)
  const [adsenseCode, setAdsenseCode] = React.useState('')
  const [adsenseClient, setAdsenseClient] = React.useState('')
  const [adsenseSaving, setAdsenseSaving] = React.useState(false)

  React.useEffect(() => {
    fetch('/api/admin/adsense')
      .then((r) => r.json())
      .then((d) => {
        setAdsenseClient(d.client || '')
        setAdsenseCode(d.client || '')
      })
      .catch(() => {})
  }, [])

  const saveAdsense = async () => {
    setAdsenseSaving(true)
    try {
      const res = await fetch('/api/admin/adsense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: adsenseCode }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Could not save')
      setAdsenseClient(d.client)
      setAdsenseCode(d.client)
      toast({ title: d.client ? 'AdSense code saved' : 'AdSense code removed', description: d.client, variant: 'success' })
    } catch (err: any) {
      toast({ title: 'Save Failed', description: err.message, variant: 'destructive' })
    } finally {
      setAdsenseSaving(false)
    }
  }

  // Edit Dialog State
  const [editingPlacement, setEditingPlacement] = React.useState<any | null>(null)
  const [adName, setAdName] = React.useState('')
  const [adCode, setAdCode] = React.useState('')
  const [isActive, setIsActive] = React.useState(true)
  const [deviceTarget, setDeviceTarget] = React.useState<'ALL' | 'MOBILE' | 'DESKTOP'>('ALL')
  const [isInterstitial, setIsInterstitial] = React.useState(false)
  const [interstitialFrequency, setInterstitialFrequency] = React.useState(1)
  const [interstitialDismissible, setInterstitialDismissible] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  const fetchPlacements = async () => {
    try {
      const res = await fetch('/api/ads')
      const data = await res.json()
      if (data?.placements) {
        setPlacements(data.placements)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchPlacements()
  }, [])

  const openEditor = (placementItem: (typeof ALL_AD_PLACEMENTS)[0]) => {
    const existing = placements.find((p) => p.key === placementItem.key)
    const latestConfig = existing?.configurations?.[0]

    setEditingPlacement(placementItem)
    setAdName(latestConfig?.name || `${placementItem.name} Ad Unit`)
    setAdCode(latestConfig?.adCode || '')
    setIsActive(latestConfig?.isActive ?? true)
    setDeviceTarget(latestConfig?.deviceTarget || 'ALL')

    const isOverlay = placementItem.key === 'interstitial-popup-ad'
    setIsInterstitial(isOverlay)
    setInterstitialFrequency(latestConfig?.interstitialFrequency || 1)
    setInterstitialDismissible(latestConfig?.interstitialDismissible ?? true)
  }

  const handleSaveAd = async () => {
    if (!editingPlacement) return
    if (!adCode.trim()) {
      toast({
        title: 'Ad Code Required',
        description: 'Please paste your AdSense or custom ad code snippet.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          placementKey: editingPlacement.key,
          name: adName,
          adCode,
          isActive,
          deviceTarget,
          isInterstitial,
          interstitialFrequency,
          interstitialDismissible,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save ad configuration')

      toast({
        title: 'Ad Configured',
        description: `Ad for ${editingPlacement.name} updated successfully.`,
        variant: 'success',
      })

      setEditingPlacement(null)
      fetchPlacements()
    } catch (err: any) {
      toast({ title: 'Save Failed', description: err.message, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <Megaphone className="h-7 w-7 text-blue-500" />
          <span>Centralized Advertisement Management</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure advertising snippets once. Ads will display automatically across selected placements,
          with strict controls for popup/interstitial units to safeguard Core Web Vitals and SEO.
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Google AdSense account code</CardTitle>
            <Badge variant={adsenseClient ? 'success' : 'secondary'} className="text-[10px]">
              {adsenseClient ? 'ACTIVE' : 'NOT SET'}
            </Badge>
          </div>
          <CardDescription className="text-xs">
            Paste the code AdSense gives you to verify the site. It goes into the head of every public page, and /ads.txt is filled in too.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
          <Textarea
            rows={3}
            value={adsenseCode}
            onChange={(e) => setAdsenseCode(e.target.value)}
            placeholder={'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-..."></script>'}
            className="font-mono text-xs"
          />
          <Button size="sm" onClick={saveAdsense} disabled={adsenseSaving}>
            {adsenseSaving ? 'Saving...' : 'Save AdSense code'}
          </Button>
        </CardContent>
      </Card>

      {/* Grid of 14 Placements */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ALL_AD_PLACEMENTS.map((placement) => {
          const dbPlacement = placements.find((p) => p.key === placement.key)
          const config = dbPlacement?.configurations?.[0]
          const isConfigured = Boolean(config?.adCode)
          const isCurrentlyActive = config?.isActive ?? false

          return (
            <Card
              key={placement.key}
              className={`flex flex-col justify-between hover:border-primary/40 transition duration-200 ${
                placement.key === 'interstitial-popup-ad' ? 'border-amber-500/40' : ''
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-base font-semibold">{placement.name}</CardTitle>
                    <p className="text-[11px] font-mono text-muted-foreground">{placement.key}</p>
                  </div>
                  <Badge variant={isCurrentlyActive ? 'success' : 'secondary'} className="text-[10px]">
                    {isCurrentlyActive ? 'ACTIVE' : 'INACTIVE'}
                  </Badge>
                </div>
                <CardDescription className="text-xs pt-1 line-clamp-2">
                  {placement.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3 pt-0">
                <div className="rounded bg-muted/40 p-2.5 text-[11px] text-muted-foreground flex items-center justify-between">
                  <span>Suggested Size:</span>
                  <span className="font-mono font-medium text-foreground">{placement.suggestedSize}</span>
                </div>

                {placement.key === 'interstitial-popup-ad' && (
                  <div className="text-[10px] text-amber-600 dark:text-amber-400 bg-amber-500/10 p-2 rounded border border-amber-500/20">
                    ⚠ Interstitial Popup has separate delay, frequency, and dismiss controls.
                  </div>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditor(placement)}
                  className="w-full text-xs"
                >
                  <Edit className="h-3.5 w-3.5 mr-1.5" />
                  {isConfigured ? 'Edit Configuration' : 'Configure Ad Code'}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Ad Configuration Modal Dialog */}
      <Dialog open={Boolean(editingPlacement)} onOpenChange={() => setEditingPlacement(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-base">
              <Megaphone className="h-5 w-5 text-blue-500" />
              <span>Configure Placement: {editingPlacement?.name}</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Paste your HTML/JavaScript ad code from Google AdSense, Mediavine, or custom banners.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Ad Unit Name</Label>
              <Input
                value={adName}
                onChange={(e) => setAdName(e.target.value)}
                placeholder="e.g. Header Leaderboard 728x90"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Ad Code Snippet (HTML / JS)</Label>
              <Textarea
                rows={6}
                value={adCode}
                onChange={(e) => setAdCode(e.target.value)}
                placeholder={'<script async src="https://pagead2.googlesyndication.com/..."></script>\n<ins class="adsbygoogle" ...></ins>'}
                className="font-mono text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Device Targeting</Label>
                <select
                  value={deviceTarget}
                  onChange={(e) => setDeviceTarget(e.target.value as any)}
                  className="w-full h-10 px-3 py-2 text-xs bg-background border border-input rounded-md"
                >
                  <option value="ALL">All Devices</option>
                  <option value="MOBILE">Mobile Only</option>
                  <option value="DESKTOP">Desktop Only</option>
                </select>
              </div>

              <div className="flex items-center space-x-3 pt-6">
                <Switch id="adActive" checked={isActive} onCheckedChange={setIsActive} />
                <Label htmlFor="adActive" className="text-xs font-semibold cursor-pointer">
                  Enable Ad Unit
                </Label>
              </div>
            </div>

            {/* Popup / Interstitial Specific Safeguards */}
            {editingPlacement?.key === 'interstitial-popup-ad' && (
              <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5 space-y-3">
                <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                  Interstitial UX & SEO Safeguards
                </h4>

                <div className="flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <Label htmlFor="dismissible" className="font-medium cursor-pointer">
                      Mandatory Dismiss Button (Close X)
                    </Label>
                    <p className="text-[11px] text-muted-foreground">
                      Prevents penalty under Google intrusive interstitial guidelines.
                    </p>
                  </div>
                  <Switch
                    id="dismissible"
                    checked={interstitialDismissible}
                    onCheckedChange={setInterstitialDismissible}
                  />
                </div>

                <div className="space-y-1.5 text-xs">
                  <Label className="font-medium">Frequency Cap (Max displays per session)</Label>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    value={interstitialFrequency}
                    onChange={(e) => setInterstitialFrequency(parseInt(e.target.value, 10))}
                    className="w-24 h-8 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEditingPlacement(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={saving}
              onClick={handleSaveAd}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Save className="h-3.5 w-3.5 mr-1.5" />
              Save Placement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
