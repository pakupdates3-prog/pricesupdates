'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  CalendarClock,
  Sparkles,
  RefreshCw,
  Check,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Layers,
  Save,
  CheckCircle2,
  Clock,
  Search,
  Sliders,
  HelpCircle,
  ArrowUpRight,
  Database,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'

interface CategoryScanItem {
  categoryId: string
  categoryName: string
  categorySlug: string
  totalPosts: number
  outdatedCount: number
  outdatedPosts: { id: string; title: string; slug: string; detectedYear: number }[]
}

interface YearRolloverConfig {
  enabled: boolean
  currentYear: number
  autoRollCategories: string[]
  fixedCategories: string[]
  allowDynamicRuntime: boolean
}

export default function YearRolloverAdminPage() {
  const { toast } = useToast()

  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [currentYear, setCurrentYear] = React.useState<number>(new Date().getFullYear())
  const [config, setConfig] = React.useState<YearRolloverConfig>({
    enabled: true,
    currentYear: new Date().getFullYear(),
    autoRollCategories: [],
    fixedCategories: [],
    allowDynamicRuntime: true,
  })
  const [categories, setCategories] = React.useState<CategoryScanItem[]>([])
  const [searchQuery, setSearchQuery] = React.useState('')

  // Batch Sync Form State
  const [batchSourceYear, setBatchSourceYear] = React.useState<string>(String(new Date().getFullYear() - 1))
  const [batchTargetYear, setBatchTargetYear] = React.useState<string>(String(new Date().getFullYear()))
  const [selectedBatchCategories, setSelectedBatchCategories] = React.useState<Set<string>>(new Set())
  const [batchSyncing, setBatchSyncing] = React.useState(false)

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/year-rollover')
      const data = await res.json()
      if (data?.success) {
        setCurrentYear(data.currentYear)
        setConfig(data.config)
        setCategories(data.categories)

        // Default batch categories to all that have autoRoll enabled
        const autoSet = new Set<string>(data.config.autoRollCategories || [])
        setSelectedBatchCategories(autoSet)
      } else {
        toast({ title: 'Error', description: data?.error || 'Failed to load year rollover data', variant: 'destructive' })
      }
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadData()
  }, [])

  // Toggle Category Auto-Roll Mode
  const toggleCategoryMode = (slug: string) => {
    setConfig((prev) => {
      const isAuto = prev.autoRollCategories.includes(slug)
      let nextAuto = [...prev.autoRollCategories]
      let nextFixed = [...prev.fixedCategories]

      if (isAuto) {
        // Switch to Fixed
        nextAuto = nextAuto.filter((s) => s !== slug)
        if (!nextFixed.includes(slug)) nextFixed.push(slug)
      } else {
        // Switch to Auto
        nextFixed = nextFixed.filter((s) => s !== slug)
        if (!nextAuto.includes(slug)) nextAuto.push(slug)
      }

      return {
        ...prev,
        autoRollCategories: nextAuto,
        fixedCategories: nextFixed,
      }
    })
  }

  // Save Configuration
  const handleSaveConfig = async () => {
    try {
      setSaving(true)
      const res = await fetch('/api/admin/year-rollover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_config',
          enabled: config.enabled,
          allowDynamicRuntime: config.allowDynamicRuntime,
          autoRollCategories: config.autoRollCategories,
          fixedCategories: config.fixedCategories,
        }),
      })
      const data = await res.json()
      if (data?.success) {
        toast({ title: 'Success', description: 'Year rollover rules saved successfully.', variant: 'success' })
      } else {
        throw new Error(data?.error || 'Failed to save configuration')
      }
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  // Toggle Batch Category Selection
  const toggleBatchCategory = (slug: string) => {
    setSelectedBatchCategories((prev) => {
      const next = new Set(prev)
      if (next.has(slug)) {
        next.delete(slug)
      } else {
        next.add(slug)
      }
      return next
    })
  }

  const selectAllBatchCategories = () => {
    setSelectedBatchCategories(new Set(categories.map((c) => c.categorySlug)))
  }

  const unselectAllBatchCategories = () => {
    setSelectedBatchCategories(new Set())
  }

  // Execute Batch DB Sync
  const handleRunBatchSync = async () => {
    const sYear = parseInt(batchSourceYear, 10)
    const tYear = parseInt(batchTargetYear, 10)

    if (isNaN(sYear) || isNaN(tYear)) {
      toast({ title: 'Invalid Year', description: 'Please provide valid 4-digit years.', variant: 'destructive' })
      return
    }

    if (sYear === tYear) {
      toast({ title: 'Same Year', description: 'Source and target years must be different.', variant: 'destructive' })
      return
    }

    if (selectedBatchCategories.size === 0) {
      toast({ title: 'No Categories Selected', description: 'Select at least one category to update.', variant: 'destructive' })
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to batch update post titles and content from ${sYear} to ${tYear} across ${selectedBatchCategories.size} categories?\n\nThis will permanently update database records.`
    )
    if (!confirmed) return

    try {
      setBatchSyncing(true)
      const res = await fetch('/api/admin/year-rollover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'batch_sync',
          categorySlugs: Array.from(selectedBatchCategories),
          sourceYear: sYear,
          targetYear: tYear,
        }),
      })

      const data = await res.json()
      if (data?.success) {
        toast({
          title: 'Batch Year Sync Completed! 🎉',
          description: data.message,
          variant: 'success',
        })
        loadData()
      } else {
        throw new Error(data?.error || 'Failed to run batch sync')
      }
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    } finally {
      setBatchSyncing(false)
    }
  }

  // Filter Categories
  const filteredCategories = categories.filter((c) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return c.categoryName.toLowerCase().includes(q) || c.categorySlug.toLowerCase().includes(q)
  })

  const totalOutdatedPosts = categories.reduce((sum, c) => sum + c.outdatedCount, 0)

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex items-center space-x-2 text-muted-foreground text-sm">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Loading Year Rollover & Evergreen Engine...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2.5">
              <CalendarClock className="h-6 w-6 text-primary" />
              <span>Annual Year Rollover & Evergreen SEO</span>
            </h1>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs font-mono font-bold">
              Current: {currentYear}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Automatically roll past calendar years (e.g. 2025/2026 ➔ {currentYear}) forward in post titles, headings, and Google metadata per category.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            onClick={loadData}
            variant="outline"
            size="sm"
            className="text-xs"
            disabled={loading}
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Scan Years
          </Button>
          <Button
            onClick={handleSaveConfig}
            size="sm"
            className="text-xs font-semibold"
            disabled={saving}
          >
            <Save className="h-3.5 w-3.5 mr-1.5" />
            {saving ? 'Saving...' : 'Save Category Rules'}
          </Button>
        </div>
      </div>

      {/* Outdated Posts Alert Banner */}
      {totalOutdatedPosts > 0 ? (
        <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1 flex-1">
            <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200">
              {totalOutdatedPosts} Posts Detected With Older Year Mentions
            </h4>
            <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
              When <strong>Dynamic Runtime Rollover</strong> is active, visitors and Google Search will automatically see the current year ({currentYear}) for all enabled categories without any manual edits. You can also run the 1-click database sync below to permanently update database records.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              All Titles Are Up To Date for {currentYear}!
            </h4>
            <p className="text-xs text-emerald-800 dark:text-emerald-300">
              Every post matches current year {currentYear} or is protected by fixed category rules.
            </p>
          </div>
        </div>
      )}

      {/* Global Master Switches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>Evergreen Year Engine Status</span>
              </span>
              <Switch
                checked={config.enabled}
                onCheckedChange={(val) => setConfig((prev) => ({ ...prev, enabled: val }))}
              />
            </CardTitle>
            <CardDescription className="text-xs">
              Master switch to enable annual dynamic year resolution across the website.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2">
            <p>
              When <strong>Enabled</strong>, titles like <em>"Shah Rukh Khan Net Worth 2025"</em> or posts with <code>{'{year}'}</code> automatically display as <strong>{currentYear}</strong> for all designated evergreen categories.
            </p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>Runtime Dynamic Replacement</span>
              </span>
              <Switch
                checked={config.allowDynamicRuntime}
                onCheckedChange={(val) => setConfig((prev) => ({ ...prev, allowDynamicRuntime: val }))}
              />
            </CardTitle>
            <CardDescription className="text-xs">
              Dynamically rolls the year forward on page render without altering database tables.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2">
            <p>
              Visitors and Google crawlers immediately receive <strong>{currentYear}</strong> in titles, OpenGraph tags, and H1 headings even if the database has the previous year.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Category Rules Configuration Table */}
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" />
                <span>Category Rollover Rules (Auto-Roll vs Fixed Year)</span>
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Configure which categories should automatically roll to the current year ({currentYear}) and which should remain locked to historical years.
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Filter categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 text-xs h-8"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-muted/40 border-y text-muted-foreground font-semibold">
                <tr>
                  <th className="py-2.5 px-4 text-left">Category Name</th>
                  <th className="py-2.5 px-4 text-left">Slug</th>
                  <th className="py-2.5 px-4 text-center">Total Posts</th>
                  <th className="py-2.5 px-4 text-center">Older Year Posts</th>
                  <th className="py-2.5 px-4 text-right">Rollover Behavior</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredCategories.map((cat) => {
                  const isAutoRoll = config.autoRollCategories.includes(cat.categorySlug) ||
                    (!config.fixedCategories.includes(cat.categorySlug) && (cat.categorySlug === 'celebrities' || cat.categorySlug.includes('net-worth')))

                  return (
                    <tr key={cat.categoryId} className="hover:bg-muted/20 transition">
                      <td className="py-3 px-4 font-bold text-foreground">
                        {cat.categoryName}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-muted-foreground">
                        {cat.categorySlug}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant="outline" className="text-[10px] font-mono">
                          {cat.totalPosts}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {cat.outdatedCount > 0 ? (
                          <Badge variant="destructive" className="text-[10px] font-mono">
                            {cat.outdatedCount} outdated
                          </Badge>
                        ) : (
                          <span className="text-[10px] text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          type="button"
                          variant={isAutoRoll ? 'default' : 'secondary'}
                          size="sm"
                          onClick={() => toggleCategoryMode(cat.categorySlug)}
                          className="h-7 text-[11px] font-semibold"
                        >
                          {isAutoRoll ? (
                            <span className="flex items-center gap-1.5">
                              <Check className="h-3 w-3" />
                              <span>Auto-Roll ({currentYear})</span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>Keep Fixed Year</span>
                            </span>
                          )}
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* One-Click Batch Database Sync Tool */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Database className="h-4 w-4 text-primary" />
            <span>One-Click Permanent Database Year Sync (Batch Update)</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Want to rewrite the database titles directly? Choose the source and target year, select the categories, and update all posts in 1 click.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Source Year (To Find in Titles)</Label>
              <Input
                type="number"
                value={batchSourceYear}
                onChange={(e) => setBatchSourceYear(e.target.value)}
                className="text-xs"
                placeholder="2025"
              />
              <span className="text-[10px] text-muted-foreground">The old year currently in the titles.</span>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Target Year (New Year to Set)</Label>
              <Input
                type="number"
                value={batchTargetYear}
                onChange={(e) => setBatchTargetYear(e.target.value)}
                className="text-xs"
                placeholder={String(currentYear)}
              />
              <span className="text-[10px] text-muted-foreground">The new year you want to replace it with.</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <Label className="font-semibold">Select Categories to Update:</Label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={selectAllBatchCategories}
                  className="text-primary hover:underline font-medium text-[11px]"
                >
                  Select All
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={unselectAllBatchCategories}
                  className="text-muted-foreground hover:underline text-[11px]"
                >
                  Unselect All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-3 rounded-lg border bg-muted/20">
              {categories.map((cat) => {
                const isSelected = selectedBatchCategories.has(cat.categorySlug)
                return (
                  <label
                    key={cat.categoryId}
                    className="flex items-center space-x-2 text-xs cursor-pointer p-1 rounded hover:bg-muted/40 transition select-none"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleBatchCategory(cat.categorySlug)}
                      className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
                    />
                    <span className="truncate">{cat.categoryName}</span>
                  </label>
                )
              })}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end">
            <Button
              type="button"
              onClick={handleRunBatchSync}
              disabled={batchSyncing}
              className="text-xs font-bold"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${batchSyncing ? 'animate-spin' : ''}`} />
              {batchSyncing ? 'Running Batch Update...' : `Update Selected Categories (${batchSourceYear} ➔ ${batchTargetYear})`}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* SEO Advice & Documentation Box */}
      <div className="p-5 rounded-2xl border border-primary/20 bg-primary/5 space-y-3">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-primary" />
          <span>SEO Best Practices for Year Rollover</span>
        </h3>
        <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-5 leading-relaxed">
          <li>
            <strong>Celebrity Net Worth & Evergreen Articles:</strong> Users search Google with the current year (e.g. <em>"Bill Gates Net Worth {currentYear}"</em>). Keeping these categories set to <strong>Auto-Roll</strong> guarantees your content ranks consistently at the top year after year.
          </li>
          <li>
            <strong>Vehicles & Historical Hardware (Cars / Bikes):</strong> Keep these set to <strong>Fixed Year</strong> (e.g. <em>"Toyota Corolla 2018"</em> or <em>"iPhone 11 2019"</em>) so specific production years are never altered.
          </li>
          <li>
            <strong>Using the <code>{'{year}'}</code> Token:</strong> When publishing new articles in the AI Generator or CMS, you can write <code>Bill Gates Net Worth {'{year}'}</code> in the title. It will always automatically display the active year!
          </li>
        </ul>
      </div>
    </div>
  )
}
