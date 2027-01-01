'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Plus,
  Search,
  ExternalLink,
  Edit,
  Trash2,
  FileText,
  Eye,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  X,
  RefreshCw,
  Clock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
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

export default function AdminPostsPage() {
  const { toast } = useToast()

  const [posts, setPosts] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [currentStatus, setCurrentStatus] = React.useState('ALL')
  const [searchQuery, setSearchQuery] = React.useState('')
  // Category filter: every category and sub-category, read from the database
  const [categoryId, setCategoryId] = React.useState('')
  const [categories, setCategories] = React.useState<{ id: string; label: string }[]>([])
  const [page, setPage] = React.useState(1)
  const [total, setTotal] = React.useState(0)
  React.useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => {
        const all: any[] = d?.categories || []
        const out: { id: string; label: string }[] = []
        const add = (parentId: string | null, depth: number) =>
          all
            .filter((c) => (c.parentId || null) === parentId)
            .forEach((c) => {
              out.push({ id: c.id, label: `${'\u00a0\u00a0\u00a0\u00a0'.repeat(depth)}${depth ? '↳ ' : ''}${c.name}` })
              if (depth < 4) add(c.id, depth + 1)
            })
        add(null, 0)
        setCategories(out)
      })
      .catch(() => {})
  }, [])

  const [counts, setCounts] = React.useState({
    all: 0,
    published: 0,
    draft: 0,
    scheduled: 0,
    archived: 0,
  })

  // Selection state for Bulk Actions
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])

  // Single Delete Confirmation
  const [postToDelete, setPostToDelete] = React.useState<any | null>(null)
  const [deletingSingle, setDeletingSingle] = React.useState(false)

  // Bulk Delete Confirmation
  const [showBulkDeleteModal, setShowBulkDeleteModal] = React.useState(false)
  const [deletingBulk, setDeletingBulk] = React.useState(false)

  // only the answer to the newest request is shown (filters can change while one is loading)
  const latest = React.useRef(0)

  // Fetch Posts
  const fetchPosts = React.useCallback(async () => {
    setLoading(true)
    const mine = ++latest.current
    try {
      const params = new URLSearchParams()
      if (currentStatus !== 'ALL') params.set('status', currentStatus)
      if (searchQuery.trim()) params.set('search', searchQuery.trim())
      if (categoryId) params.set('category', categoryId)
      params.set('limit', '100')
      params.set('page', String(page))

      const res = await fetch(`/api/posts?${params.toString()}`)
      const data = await res.json()
      if (mine !== latest.current) return
      if (data?.posts) {
        setPosts(data.posts)
        setTotal(data.total || 0)
      }
      if (data?.counts) {
        setCounts(data.counts)
      }
    } catch (err: any) {
      toast({
        title: 'Error Loading Posts',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      if (mine === latest.current) setLoading(false)
    }
  }, [currentStatus, searchQuery, categoryId, page, toast])

  React.useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  // Clear selections when filter or data changes
  React.useEffect(() => {
    setSelectedIds([])
    setPage(1)
  }, [currentStatus, searchQuery, categoryId])

  // Select / Deselect All
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(posts.map((p) => p.id))
    } else {
      setSelectedIds([])
    }
  }

  // Every post of the current list (all pages), not only the ones on screen
  const selectAllMatching = async () => {
    const params = new URLSearchParams({ idsOnly: '1' })
    if (currentStatus !== 'ALL') params.set('status', currentStatus)
    if (searchQuery.trim()) params.set('search', searchQuery.trim())
    if (categoryId) params.set('category', categoryId)
    const d = await fetch(`/api/posts?${params.toString()}`).then((r) => r.json()).catch(() => null)
    if (d?.ids) setSelectedIds(d.ids)
    else toast({ title: 'Could not select', description: d?.error || 'Try again.', variant: 'destructive' })
  }

  // Schedule the selected drafts
  const [perDay, setPerDay] = React.useState('20')
  const [startAt, setStartAt] = React.useState('')
  const handleBulkSchedule = async () => {
    if (selectedIds.length === 0 || bulkBusy) return
    if (!window.confirm(`Schedule the selected drafts (${selectedIds.length} selected), ${perDay} a day? Published posts are not changed.`)) return
    setBulkBusy(true)
    try {
      const res = await fetch('/api/posts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds, status: 'SCHEDULED', perDay, startAt: startAt ? new Date(startAt).toISOString() : '' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Request failed')
      toast({ title: 'Scheduled', description: `${data.count} post(s) over ${data.days} day(s).`, variant: 'success' })
      setSelectedIds([])
      fetchPosts()
    } catch (err: any) {
      toast({ title: 'Scheduling failed', description: err.message, variant: 'destructive' })
    } finally {
      setBulkBusy(false)
    }
  }

  // Toggle Single Selection
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  // Execute Single Delete
  const handleConfirmSingleDelete = async () => {
    if (!postToDelete) return
    setDeletingSingle(true)

    try {
      const res = await fetch(`/api/posts/${postToDelete.id}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to delete post')

      setPosts((prev) => prev.filter((p) => p.id !== postToDelete.id))
      setSelectedIds((prev) => prev.filter((id) => id !== postToDelete.id))

      toast({
        title: 'Post Deleted',
        description: `"${postToDelete.title}" has been deleted.`,
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Delete Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setDeletingSingle(false)
      setPostToDelete(null)
    }
  }

  // Bulk publish / move back to draft
  const [bulkBusy, setBulkBusy] = React.useState(false)
  const handleBulkStatus = async (status: 'PUBLISHED' | 'DRAFT') => {
    if (selectedIds.length === 0 || bulkBusy) return
    const n = selectedIds.length
    const ok = window.confirm(
      status === 'PUBLISHED'
        ? `Publish ${n} selected post(s)? They will appear on the live site.`
        : `Move ${n} selected post(s) back to Draft? They will disappear from the live site.`
    )
    if (!ok) return
    setBulkBusy(true)
    try {
      // the server takes 500 at a time
      let done = 0
      for (let i = 0; i < selectedIds.length; i += 500) {
        const res = await fetch('/api/posts', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: selectedIds.slice(i, i + 500), status }),
        })
        const d = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(`${d?.error || 'Request failed'} (${done} done before the error)`)
        done += d.count || 0
      }
      toast({
        title: status === 'PUBLISHED' ? 'Published' : 'Moved to Draft',
        description: `${done || n} post(s) updated.`,
        variant: 'success',
      })
      setSelectedIds([])
      fetchPosts()
    } catch (err: any) {
      toast({ title: 'Bulk update failed', description: err.message, variant: 'destructive' })
    } finally {
      setBulkBusy(false)
    }
  }

  // Execute Bulk Delete
  const handleConfirmBulkDelete = async () => {
    if (selectedIds.length === 0) return
    setDeletingBulk(true)

    try {
      const res = await fetch('/api/posts', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds }),
      })
      if (!res.ok) throw new Error('Failed to delete selected posts')

      const count = selectedIds.length
      setPosts((prev) => prev.filter((p) => !selectedIds.includes(p.id)))
      setSelectedIds([])

      toast({
        title: 'Bulk Deletion Complete',
        description: `Successfully deleted ${count} post(s).`,
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Bulk Delete Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setDeletingBulk(false)
      setShowBulkDeleteModal(false)
    }
  }

  const statuses = [
    { label: 'All', value: 'ALL', count: counts.all },
    { label: 'Published', value: 'PUBLISHED', count: counts.published },
    { label: 'Drafts', value: 'DRAFT', count: counts.draft },
    { label: 'Scheduled', value: 'SCHEDULED', count: counts.scheduled },
    { label: 'Archived', value: 'ARCHIVED', count: counts.archived },
  ]

  const isAllSelected = posts.length > 0 && posts.every((p) => selectedIds.includes(p.id))
  const pages = Math.max(1, Math.ceil(total / 100))

  return (
    <div className="space-y-6 p-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Posts Manager</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your articles, price updates guides, and SEO publications.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchPosts}
            disabled={loading}
            className="text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white shadow">
            <Link href="/admin/posts/new">
              <Plus className="mr-2 h-4 w-4" />
              Add New Post
            </Link>
          </Button>
        </div>
      </div>

      {/* Total Quantity & Status Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border bg-card shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Total Posts</div>
            <div className="text-2xl font-extrabold text-foreground mt-1">{counts.all}</div>
            <div className="text-[11px] text-muted-foreground">Articles in catalog</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
            <FileText className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-card shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Published</div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">{counts.published}</div>
            <div className="text-[11px] text-muted-foreground">Live on website</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-card shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Review Drafts</div>
            <div className="text-2xl font-extrabold text-amber-500 mt-1">{counts.draft}</div>
            <div className="text-[11px] text-muted-foreground">Awaiting your review</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Edit className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-card shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Scheduled</div>
            <div className="text-2xl font-extrabold text-purple-600 mt-1">{counts.scheduled}</div>
            <div className="text-[11px] text-muted-foreground">Auto-publish queue</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-600 flex items-center justify-center">
            <Clock className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Bulk Actions Floating / Sticky Bar */}
      {selectedIds.length > 0 && (
        <div className="sticky top-4 z-20 p-3 bg-slate-900 border border-slate-700 text-slate-100 rounded-xl shadow-xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-3 pl-2">
            <Badge variant="default" className="bg-blue-600 font-semibold text-xs">
              {selectedIds.length} Selected
            </Badge>
            <span className="text-xs text-slate-300 hidden sm:inline">
              Publish, schedule, move to Draft, or delete the selected posts.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1 text-xs text-slate-300">
              Per day
              <input type="text" inputMode="numeric" value={perDay} onChange={(e) => setPerDay(e.target.value.replace(/[^0-9, ]/g, ''))} title="One number, or a different number for each day: 50,100,200" className="h-8 w-20 rounded-md border border-slate-600 bg-slate-800 px-2 text-white" />
            </label>
            <label className="flex items-center gap-1 text-xs text-slate-300">
              Start
              <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} title="Empty = start now" className="h-8 rounded-md border border-slate-600 bg-slate-800 px-2 text-white [color-scheme:dark]" />
            </label>
            <Button size="sm" disabled={bulkBusy} onClick={handleBulkSchedule} className="bg-purple-600 hover:bg-purple-700 text-white text-xs h-8">
              <Clock className="mr-1.5 h-3.5 w-3.5" />
              Schedule Selected
            </Button>

            <Button
              size="sm"
              disabled={bulkBusy}
              onClick={() => handleBulkStatus('PUBLISHED')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8"
            >
              {bulkBusy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />}
              Publish Selected ({selectedIds.length})
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={bulkBusy}
              onClick={() => handleBulkStatus('DRAFT')}
              className="text-xs h-8 bg-transparent border-slate-600 text-slate-200 hover:bg-slate-800 hover:text-white"
            >
              Move to Draft
            </Button>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowBulkDeleteModal(true)}
              disabled={selectedIds.length > 100}
              title={selectedIds.length > 100 ? 'Delete works for up to 100 posts at a time' : undefined}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs h-8"
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Delete Selected ({selectedIds.length})
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedIds([])}
              className="text-xs text-slate-400 hover:text-white h-8"
            >
              <X className="mr-1 h-3.5 w-3.5" />
              Deselect All
            </Button>
          </div>
        </div>
      )}

      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3">
            {/* Status Tabs */}
            <div className="flex items-center space-x-1 border-b md:border-b-0 pb-2 md:pb-0 overflow-x-auto">
              {statuses.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setCurrentStatus(tab.value)}
                  className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition ${
                    currentStatus === tab.value
                      ? 'bg-primary text-primary-foreground font-semibold shadow-sm'
                      : 'text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      currentStatus === tab.value
                        ? 'bg-primary-foreground/20 text-primary-foreground font-bold'
                        : 'bg-muted-foreground/15 text-muted-foreground'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Category and Search */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                aria-label="Filter by category"
                className="h-9 max-w-64 rounded-md border border-input bg-background px-2 py-0 text-xs"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles by title or keyword…"
                  className="h-9 w-60 lg:w-72 rounded-md border border-input bg-background pl-8 pr-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {!loading && total > posts.length && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {total} posts in this list.{' '}
                <button type="button" onClick={selectAllMatching} className="font-semibold text-blue-600 underline">
                  Select all {Math.min(total, 5000)}
                </button>
              </span>
              <span className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-7 text-xs" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                Page {page} of {pages}
                <Button variant="outline" size="sm" className="h-7 text-xs" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
              </span>
            </div>
          )}
          {loading ? (
            <div className="py-16 text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-3" />
              <p className="text-xs text-muted-foreground">Loading posts from database…</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="py-16 text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground/40 mb-3" />
              <h3 className="text-base font-semibold">No posts found</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                {searchQuery
                  ? 'No posts matched your search keyword.'
                  : 'Start publishing price guides or create drafts using the AI generator.'}
              </p>
              <div className="mt-4">
                <Button size="sm" asChild className="bg-blue-600 hover:bg-blue-500 text-white">
                  <Link href="/admin/posts/new">Create First Post</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="w-12 text-center">
                      <Checkbox
                        checked={isAllSelected}
                        onCheckedChange={(checked) => handleSelectAll(!!checked)}
                        aria-label="Select all posts"
                      />
                    </TableHead>
                    <TableHead className="w-16">Image</TableHead>
                    <TableHead className="w-[40%]">Article Title & Permalink</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Categories</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right pr-4">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.map((post) => {
                    const isSelected = selectedIds.includes(post.id)

                    return (
                      <TableRow
                        key={post.id}
                        className={`group transition hover:bg-muted/40 ${
                          isSelected ? 'bg-blue-500/5' : ''
                        }`}
                      >
                        {/* Checkbox Column */}
                        <TableCell className="text-center">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => handleToggleSelect(post.id)}
                            aria-label={`Select ${post.title}`}
                          />
                        </TableCell>

                        {/* Thumbnail Column */}
                        <TableCell>
                          {post.featuredImage?.url ? (
                            <Link href={`/admin/posts/${post.id}`} className="block w-14 h-9 rounded-md overflow-hidden bg-muted border border-border/70 hover:opacity-80 transition shrink-0 shadow-sm">
                              <img
                                src={post.featuredImage.url}
                                alt={post.title}
                                className="w-full h-full object-cover"
                              />
                            </Link>
                          ) : (
                            <div className="w-14 h-9 rounded-md bg-muted/60 border border-border/40 flex items-center justify-center text-[10px] text-muted-foreground shrink-0 font-mono">
                              No Img
                            </div>
                          )}
                        </TableCell>

                        {/* Title & Slug */}
                        <TableCell>
                          <div className="space-y-1">
                            <Link
                              href={`/admin/posts/${post.id}`}
                              className="font-semibold text-sm hover:text-blue-600 transition line-clamp-1 text-foreground"
                            >
                              {post.title}
                            </Link>
                            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                              <span className="font-mono text-[11px] truncate max-w-xs">/{post.slug}</span>
                              {post.seo?.focusKeyword && (
                                <Badge variant="outline" className="text-[10px] py-0 font-mono text-blue-500 border-blue-500/30">
                                  KW: {post.seo.focusKeyword}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </TableCell>

                        {/* Author */}
                        <TableCell className="text-xs text-muted-foreground">
                          {post.author?.name || 'Admin'}
                        </TableCell>

                        {/* Categories */}
                        <TableCell>
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {post.categories && post.categories.length > 0 ? (
                              post.categories.map((c: any) => (
                                <Badge
                                  key={c.categoryId}
                                  variant="outline"
                                  className="text-[10px] py-0"
                                >
                                  {c.category?.name}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </div>
                        </TableCell>

                        {/* Status */}
                        <TableCell>
                          <Badge
                            variant={
                              post.status === 'PUBLISHED'
                                ? 'default'
                                : post.status === 'SCHEDULED'
                                ? 'outline'
                                : 'secondary'
                            }
                            className={`text-[10px] font-semibold ${
                              post.status === 'PUBLISHED'
                                ? 'bg-emerald-600 text-white hover:bg-emerald-600'
                                : post.status === 'DRAFT'
                                ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                : ''
                            }`}
                          >
                            {post.status}
                          </Badge>
                        </TableCell>

                        {/* Date */}
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </TableCell>

                        {/* Actions Right in Front (View / Edit / Delete) */}
                        <TableCell className="text-right pr-4">
                          <div className="flex items-center justify-end space-x-1">
                            {/* View Button */}
                            <Button
                              variant="ghost"
                              size="sm"
                              asChild
                              title="View post on website"
                              className="h-8 w-8 p-0 text-muted-foreground hover:text-emerald-600 hover:bg-emerald-500/10"
                            >
                              <Link href={`/posts/${post.slug}?preview=true`} target="_blank">
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>

                            {/* Edit Button */}
                            <Button
                              variant="ghost"
                              size="sm"
                              asChild
                              title="Edit post in CMS editor"
                              className="h-8 w-8 p-0 text-muted-foreground hover:text-blue-600 hover:bg-blue-500/10"
                            >
                              <Link href={`/admin/posts/${post.id}`}>
                                <Edit className="h-4 w-4" />
                              </Link>
                            </Button>

                            {/* Direct Delete Button */}
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Delete post"
                              onClick={() => setPostToDelete(post)}
                              className="h-8 w-8 p-0 text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-4 w-4 text-rose-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Single Post Delete Confirmation Dialog */}
      <Dialog open={postToDelete !== null} onOpenChange={(open) => !open && setPostToDelete(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center space-x-2 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
              <span>Delete Post?</span>
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed pt-2">
              Are you sure you want to permanently delete:
              <br />
              <strong className="text-foreground text-sm block mt-1">
                &ldquo;{postToDelete?.title}&rdquo;
              </strong>
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="border-t pt-3 flex justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPostToDelete(null)}
              disabled={deletingSingle}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleConfirmSingleDelete}
              disabled={deletingSingle}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs"
            >
              {deletingSingle ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                  Yes, Delete Post
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Delete Confirmation Dialog */}
      <Dialog open={showBulkDeleteModal} onOpenChange={setShowBulkDeleteModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center space-x-2 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
              <span>Bulk Delete Posts?</span>
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed pt-2">
              You have selected <strong className="text-foreground">{selectedIds.length}</strong> posts.
              Are you sure you want to permanently delete all selected articles from the database?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="border-t pt-3 flex justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowBulkDeleteModal(false)}
              disabled={deletingBulk}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleConfirmBulkDelete}
              disabled={deletingBulk}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs"
            >
              {deletingBulk ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Deleting {selectedIds.length} Posts…
                </>
              ) : (
                <>
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                  Delete {selectedIds.length} Posts
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
