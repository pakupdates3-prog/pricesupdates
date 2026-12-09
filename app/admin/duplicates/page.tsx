'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  CopyCheck,
  AlertTriangle,
  RefreshCw,
  Trash2,
  CheckCircle2,
  ExternalLink,
  ShieldAlert,
  ArrowRight,
  Eye,
  Edit3,
  Layers,
  Sparkles,
  Check,
  RotateCcw,
  FileText,
  CheckCheck,
  X,
  HelpCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'

interface DuplicatePair {
  id: string
  similarity: number
  matchReason: string
  primary: {
    id: string
    title: string
    slug: string
    status: string
    createdAt: string
    categoryName?: string
  }
  secondary: {
    id: string
    title: string
    slug: string
    status: string
    createdAt: string
    categoryName?: string
  }
}

interface PassedDuplicatePair {
  id: string
  pairKey: string
  slugKey: string
  primaryId: string
  secondaryId: string
  primaryTitle: string
  secondaryTitle: string
  primarySlug: string
  secondarySlug: string
  passedAt: string
  reason?: string
}

interface NotificationAlert {
  id: string
  title: string
  message: string
  createdAt: string
  isRead: boolean
  entityId?: string
}

export default function DuplicatesManagerPage() {
  const { toast } = useToast()
  const [loading, setLoading] = React.useState(true)
  const [scanning, setScanning] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState<'detected' | 'passed' | 'logs'>('detected')

  const [duplicatePairs, setDuplicatePairs] = React.useState<DuplicatePair[]>([])
  const [passedPairs, setPassedPairs] = React.useState<PassedDuplicatePair[]>([])
  const [recentAlerts, setRecentAlerts] = React.useState<NotificationAlert[]>([])
  const [resolvingId, setResolvingId] = React.useState<string | null>(null)

  // Quick Edit Modal State
  const [editModalOpen, setEditModalOpen] = React.useState(false)
  const [editingPost, setEditingPost] = React.useState<{
    id: string
    title: string
    slug: string
    status: string
  } | null>(null)
  const [savingEdit, setSavingEdit] = React.useState(false)

  // Fetch duplicates & passed list
  const fetchDuplicates = React.useCallback(async () => {
    try {
      const res = await fetch('/api/duplicates')
      const data = await res.json()
      if (res.ok) {
        setDuplicatePairs(data.duplicatePairs || [])
        setPassedPairs(data.passedPairs || [])
        setRecentAlerts(data.recentDuplicateAlerts || [])
      }
    } catch (err: any) {
      toast({
        title: 'Error loading duplicates',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
      setScanning(false)
    }
  }, [toast])

  React.useEffect(() => {
    fetchDuplicates()
  }, [fetchDuplicates])

  const handleScan = () => {
    setScanning(true)
    fetchDuplicates()
  }

  // 1. PASS HANDLER: Marks pair as OK / Valid Variant
  const handlePass = async (pair: DuplicatePair) => {
    try {
      setResolvingId(pair.id)
      const res = await fetch('/api/duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'pass',
          pairId: pair.id,
          primaryId: pair.primary.id,
          secondaryId: pair.secondary.id,
          primaryTitle: pair.primary.title,
          secondaryTitle: pair.secondary.title,
          primarySlug: pair.primary.slug,
          secondarySlug: pair.secondary.slug,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to pass duplicate pair')

      toast({
        title: 'Marked as OK / Passed! ✅',
        description: `"${pair.primary.title}" and "${pair.secondary.title}" are saved as valid distinct models. They will never show as duplicates again.`,
        variant: 'success',
      })

      // Update UI state
      setDuplicatePairs((prev) => prev.filter((p) => p.id !== pair.id))
      if (data.passedPairs) {
        setPassedPairs(data.passedPairs)
      }
    } catch (err: any) {
      toast({
        title: 'Action Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setResolvingId(null)
    }
  }

  // UNPASS HANDLER: Re-evaluates a passed pair
  const handleUnpass = async (targetKey: string, title1: string, title2: string) => {
    try {
      setResolvingId(targetKey)
      const res = await fetch('/api/duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'unpass',
          pairId: targetKey,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to unpass pair')

      toast({
        title: 'Pair Unpassed',
        description: `"${title1}" and "${title2}" will be re-evaluated on subsequent scans.`,
        variant: 'default',
      })

      if (data.passedPairs) {
        setPassedPairs(data.passedPairs)
      }
      // Re-scan to update active list
      fetchDuplicates()
    } catch (err: any) {
      toast({
        title: 'Action Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setResolvingId(null)
    }
  }

  // 2. REMOVE HANDLER: Trashes selected post(s)
  const handleRemove = async (
    pairId: string,
    action: 'remove_primary' | 'remove_secondary' | 'remove_both',
    primaryId: string,
    secondaryId: string,
    targetName: string
  ) => {
    if (!confirm(`Are you sure you want to remove ${targetName}? It will be moved to trash.`)) {
      return
    }

    try {
      setResolvingId(pairId)
      const res = await fetch('/api/duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, primaryId, secondaryId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to remove post')

      toast({
        title: 'Post Removed 🗑️',
        description: data.message,
        variant: 'success',
      })

      // Remove the pair from UI state
      setDuplicatePairs((prev) => prev.filter((p) => p.id !== pairId))
    } catch (err: any) {
      toast({
        title: 'Action Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setResolvingId(null)
    }
  }

  // 3. EDIT HANDLER: Quick Edit Modal
  const openEditModal = (post: { id: string; title: string; slug: string; status: string }) => {
    setEditingPost({ ...post })
    setEditModalOpen(true)
  }

  const handleSaveQuickEdit = async () => {
    if (!editingPost) return
    try {
      setSavingEdit(true)
      const res = await fetch('/api/duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'quick_edit',
          postId: editingPost.id,
          title: editingPost.title,
          slug: editingPost.slug,
          status: editingPost.status,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update post')

      toast({
        title: 'Post Updated Successfully! ✏️',
        description: `"${editingPost.title}" has been updated in database.`,
        variant: 'success',
      })

      setEditModalOpen(false)
      setEditingPost(null)
      // Refresh list to recalculate similarities
      fetchDuplicates()
    } catch (err: any) {
      toast({
        title: 'Update Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSavingEdit(false)
    }
  }

  return (
    <div className="space-y-8 p-6 sm:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <CopyCheck className="h-7 w-7" />
            </div>
            <span>Duplicate Content &amp; Model Manager</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Scan website content to detect similar models. Take action: <strong>Edit</strong> to differentiate, <strong>Remove</strong> duplicate models, or <strong>Pass</strong> distinct model variants (e.g. S26+ vs S26 Ultra).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={handleScan}
            disabled={scanning}
            className="space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm"
          >
            <RefreshCw className={`h-4 w-4 ${scanning ? 'animate-spin' : ''}`} />
            <span>{scanning ? 'Scanning Website...' : 'Scan Website for Duplicates'}</span>
          </Button>
        </div>
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4" />
              <span>Detected Conflicts</span>
            </CardDescription>
            <CardTitle className="text-3xl font-black text-amber-900 dark:text-amber-200">
              {duplicatePairs.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {duplicatePairs.length === 0
              ? 'Zero duplicates! Your catalog is clean.'
              : 'Requires review: Edit, Remove, or Pass.'}
          </CardContent>
        </Card>

        {/* Metric 2 */}
        <Card className="border-emerald-500/20 bg-emerald-500/5">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCheck className="h-4 w-4" />
              <span>Approved / Passed Models</span>
            </CardDescription>
            <CardTitle className="text-3xl font-black text-emerald-900 dark:text-emerald-200">
              {passedPairs.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Whitelisted as valid distinct variants.
          </CardContent>
        </Card>

        {/* Metric 3 */}
        <Card className="border-blue-500/20 bg-blue-500/5">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4" />
              <span>Blocked Imports</span>
            </CardDescription>
            <CardTitle className="text-3xl font-black text-blue-900 dark:text-blue-200">
              {recentAlerts.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Intercepted before polluting the database.
          </CardContent>
        </Card>

        {/* Metric 4 */}
        <Card className="border-slate-500/20 bg-slate-500/5">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Auto-Guard Engine</span>
            </CardDescription>
            <CardTitle className="text-2xl font-black text-foreground flex items-center gap-2">
              <span>Active</span>
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Single &amp; Bulk Importer protection.
          </CardContent>
        </Card>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('detected')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'detected'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>Detected Duplicates ({duplicatePairs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('passed')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'passed'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border'
          }`}
        >
          <CheckCheck className="h-3.5 w-3.5" />
          <span>Passed / Whitelisted Models ({passedPairs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'logs'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border'
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Import Block Log ({recentAlerts.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: DETECTED DUPLICATES */}
      {/* ========================================================================= */}
      {activeTab === 'detected' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-muted/40 p-3 rounded-xl border">
            <div className="flex items-center gap-2 text-xs font-medium text-foreground">
              <span className="font-bold text-amber-600 dark:text-amber-400">Available Actions:</span>
              <span><strong>1: Edit</strong> (Adjust name/slug) • <strong>2: Remove</strong> (Trash duplicate) • <strong>3: Pass</strong> (Approve distinct models e.g. S26+ vs S26 Ultra)</span>
            </div>
            <span className="text-xs text-muted-foreground font-mono">
              Showing {duplicatePairs.length} conflicting model pairs
            </span>
          </div>

          {loading ? (
            <div className="text-center py-16 rounded-2xl border bg-card space-y-3">
              <RefreshCw className="h-8 w-8 text-primary animate-spin mx-auto" />
              <p className="text-sm font-semibold">Scanning models for duplicates &amp; token similarity...</p>
            </div>
          ) : duplicatePairs.length === 0 ? (
            <div className="text-center py-16 rounded-2xl border bg-card space-y-3">
              <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-foreground">No Duplicate Models Found</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Every model in your catalog is either unique or has been approved in the &ldquo;Passed / Whitelisted&rdquo; list.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {duplicatePairs.map((pair) => (
                <Card key={pair.id} className="border-2 border-amber-500/40 shadow-sm overflow-hidden">
                  {/* Top Bar with Match Reason and Primary PASS Button */}
                  <CardHeader className="bg-amber-500/10 border-b py-3 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Badge className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold px-2.5 py-0.5">
                        {pair.similarity}% Match
                      </Badge>
                      <span className="text-xs font-semibold text-foreground">
                        {pair.matchReason}
                      </span>
                    </div>

                    {/* OPTION 3: PASS (Prominent Action at Pair Level) */}
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        disabled={resolvingId === pair.id}
                        onClick={() => handlePass(pair)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                        title="Mark these as distinct legitimate models. They will never appear in duplicate scan again."
                      >
                        <CheckCheck className="h-3.5 w-3.5 stroke-[2.5]" />
                        <span>3: Pass (Mark as OK / Valid Variant)</span>
                      </Button>
                    </div>
                  </CardHeader>

                  {/* Side-by-Side Model Comparison */}
                  <CardContent className="p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Post A */}
                      <div className="p-4 rounded-xl border bg-card space-y-3 relative flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                              Model A (Post #1)
                            </span>
                            <Badge variant="outline" className="text-[10px] text-emerald-600 bg-emerald-500/10">
                              {pair.primary.status}
                            </Badge>
                          </div>
                          <h4 className="text-base font-bold text-foreground leading-snug">
                            {pair.primary.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-mono text-[11px] text-blue-600 dark:text-blue-400">
                              /posts/{pair.primary.slug}
                            </span>
                            <span>•</span>
                            <Badge variant="secondary" className="text-[10px]">
                              {pair.primary.categoryName}
                            </Badge>
                          </div>
                        </div>

                        {/* Actions for Post A */}
                        <div className="pt-3 border-t flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <Button variant="outline" size="xs" asChild>
                              <Link href={`/posts/${pair.primary.slug}`} target="_blank">
                                <Eye className="h-3 w-3 mr-1" />
                                <span>View</span>
                              </Link>
                            </Button>

                            {/* OPTION 1: EDIT POST A */}
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => openEditModal(pair.primary)}
                              className="text-xs font-semibold text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-950"
                            >
                              <Edit3 className="h-3 w-3 mr-1" />
                              <span>1: Edit Post A</span>
                            </Button>
                          </div>

                          {/* OPTION 2: REMOVE POST A */}
                          <Button
                            variant="destructive"
                            size="xs"
                            disabled={resolvingId === pair.id}
                            onClick={() =>
                              handleRemove(
                                pair.id,
                                'remove_primary',
                                pair.primary.id,
                                pair.secondary.id,
                                `Post A: "${pair.primary.title}"`
                              )
                            }
                            className="text-xs font-semibold"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            <span>2: Remove Post A</span>
                          </Button>
                        </div>
                      </div>

                      {/* Post B */}
                      <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 space-y-3 relative flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">
                              Model B (Post #2 / Similar)
                            </span>
                            <Badge variant="outline" className="text-[10px] text-rose-600 bg-rose-500/10">
                              {pair.secondary.status}
                            </Badge>
                          </div>
                          <h4 className="text-base font-bold text-foreground leading-snug">
                            {pair.secondary.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-mono text-[11px] text-blue-600 dark:text-blue-400">
                              /posts/{pair.secondary.slug}
                            </span>
                            <span>•</span>
                            <Badge variant="secondary" className="text-[10px]">
                              {pair.secondary.categoryName}
                            </Badge>
                          </div>
                        </div>

                        {/* Actions for Post B */}
                        <div className="pt-3 border-t flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <Button variant="outline" size="xs" asChild>
                              <Link href={`/posts/${pair.secondary.slug}`} target="_blank">
                                <Eye className="h-3 w-3 mr-1" />
                                <span>View</span>
                              </Link>
                            </Button>

                            {/* OPTION 1: EDIT POST B */}
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => openEditModal(pair.secondary)}
                              className="text-xs font-semibold text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-950"
                            >
                              <Edit3 className="h-3 w-3 mr-1" />
                              <span>1: Edit Post B</span>
                            </Button>
                          </div>

                          {/* OPTION 2: REMOVE POST B */}
                          <Button
                            variant="destructive"
                            size="xs"
                            disabled={resolvingId === pair.id}
                            onClick={() =>
                              handleRemove(
                                pair.id,
                                'remove_secondary',
                                pair.primary.id,
                                pair.secondary.id,
                                `Post B: "${pair.secondary.title}"`
                              )
                            }
                            className="text-xs font-semibold"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            <span>2: Remove Post B</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>

                  {/* Card Bottom Toolbar */}
                  <CardFooter className="bg-muted/30 border-t py-2.5 px-5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>
                        Example: If <strong>Galaxy S26+</strong> and <strong>Galaxy S26 Ultra</strong> are both legitimate products, click <strong>&ldquo;3: Pass&rdquo;</strong> to approve them.
                      </span>
                    </div>

                    <Button
                      variant="ghost"
                      size="xs"
                      disabled={resolvingId === pair.id}
                      onClick={() =>
                        handleRemove(
                          pair.id,
                          'remove_both',
                          pair.primary.id,
                          pair.secondary.id,
                          'BOTH posts'
                        )
                      }
                      className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      <span>Remove Both Posts</span>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: PASSED / WHITELISTED MODELS */}
      {/* ========================================================================= */}
      {activeTab === 'passed' && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <CheckCheck className="h-5 w-5 text-emerald-600" />
                  <span>Approved &amp; Whitelisted Models ({passedPairs.length})</span>
                </CardTitle>
                <CardDescription className="text-xs mt-1">
                  These model pairs have been approved by you as distinct valid variants (e.g. Galaxy S26+ vs S26 Ultra). They will never be flagged as duplicates during scans.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {passedPairs.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <p className="text-sm text-muted-foreground">No models have been passed yet.</p>
                <p className="text-xs text-muted-foreground">
                  When you encounter legitimate model variations like Plus and Ultra, click &ldquo;Pass (Mark as OK)&rdquo; to whitelist them.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Model A (Primary)</TableHead>
                    <TableHead className="text-xs">Model B (Variant)</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                    <TableHead className="text-xs">Approved On</TableHead>
                    <TableHead className="text-xs text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {passedPairs.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="text-xs">
                        <div className="font-bold text-foreground">{p.primaryTitle}</div>
                        <div className="font-mono text-[10px] text-muted-foreground">/posts/{p.primarySlug}</div>
                      </TableCell>
                      <TableCell className="text-xs">
                        <div className="font-bold text-foreground">{p.secondaryTitle}</div>
                        <div className="font-mono text-[10px] text-muted-foreground">/posts/{p.secondarySlug}</div>
                      </TableCell>
                      <TableCell className="text-xs">
                        <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold">
                          Passed &amp; Valid
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {p.passedAt ? new Date(p.passedAt).toLocaleDateString() : 'Active'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="xs"
                          disabled={resolvingId === p.id}
                          onClick={() => handleUnpass(p.id, p.primaryTitle, p.secondaryTitle)}
                          className="text-xs border-border hover:bg-amber-50 hover:text-amber-700 hover:border-amber-300"
                        >
                          <RotateCcw className="h-3 w-3 mr-1" />
                          <span>Undo Pass (Re-evaluate)</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: IMPORT BLOCK LOG */}
      {/* ========================================================================= */}
      {activeTab === 'logs' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center space-x-2">
              <ShieldAlert className="h-4 w-4 text-blue-500" />
              <span>Real-Time Blocked Duplicate Import Log ({recentAlerts.length})</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Every time someone attempts to re-import a model that already exists, the AI engine blocks the import and logs the incident here.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {recentAlerts.length === 0 ? (
              <div className="text-center py-12 text-sm text-muted-foreground">
                No import attempts have been blocked yet.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Event</TableHead>
                    <TableHead className="text-xs">Details</TableHead>
                    <TableHead className="text-xs">Time</TableHead>
                    <TableHead className="text-xs text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentAlerts.map((alert) => (
                    <TableRow key={alert.id}>
                      <TableCell className="text-xs font-bold text-amber-700 dark:text-amber-400">
                        {alert.title}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-md">
                        {alert.message}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(alert.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {alert.entityId && (
                          <Button variant="outline" size="xs" asChild>
                            <Link href={`/admin/posts/${alert.entityId}`} target="_blank">
                              <Eye className="h-3 w-3 mr-1" />
                              <span>View Model</span>
                            </Link>
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* QUICK EDIT MODAL (OPTION 1) */}
      {/* ========================================================================= */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Edit3 className="h-4 w-4 text-primary" />
              <span>Quick Edit Model</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Adjust the title, slug, or publication status to differentiate this model from other variants.
            </DialogDescription>
          </DialogHeader>

          {editingPost && (
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-title" className="text-xs font-semibold">
                  Model / Post Title
                </Label>
                <Input
                  id="edit-title"
                  value={editingPost.title}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, title: e.target.value })
                  }
                  placeholder="e.g. Samsung Galaxy S26 Plus 5G"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-slug" className="text-xs font-semibold">
                  URL Slug
                </Label>
                <Input
                  id="edit-slug"
                  value={editingPost.slug}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, slug: e.target.value })
                  }
                  placeholder="e.g. samsung-galaxy-s26-plus"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-status" className="text-xs font-semibold">
                  Publication Status
                </Label>
                <select
                  id="edit-status"
                  value={editingPost.status}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, status: e.target.value })
                  }
                  className="w-full text-xs rounded-md border border-input bg-background px-3 py-2 shadow-xs focus:outline-hidden focus:ring-1 focus:ring-ring"
                >
                  <option value="PUBLISHED">PUBLISHED (Live on Website)</option>
                  <option value="DRAFT">DRAFT (Hidden / Review)</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                  <option value="TRASH">TRASH (Remove)</option>
                </select>
              </div>

              <div className="pt-1">
                <Button
                  variant="link"
                  size="xs"
                  asChild
                  className="text-xs text-blue-600 p-0 h-auto"
                >
                  <Link href={`/admin/posts/${editingPost.id}`} target="_blank">
                    Open Full Article &amp; Specs Editor ↗
                  </Link>
                </Button>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditModalOpen(false)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={savingEdit}
              onClick={handleSaveQuickEdit}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs"
            >
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
