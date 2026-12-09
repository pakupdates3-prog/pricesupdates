'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  MessageSquare,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Trash2,
  Edit3,
  ExternalLink,
  ShieldCheck,
  Filter,
  Loader2,
  Check,
  X,
  RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { formatDate, formatRelativeDate } from '@/lib/utils'

interface AdminComment {
  id: string
  postId: string
  authorName: string
  authorEmail: string | null
  content: string
  status: 'PENDING' | 'APPROVED' | 'SPAM' | 'TRASH'
  hasLinks: boolean
  createdAt: string
  updatedAt: string
  post?: {
    id: string
    title: string
    slug: string
  }
}

export default function AdminCommentsPage() {
  const { toast } = useToast()

  const [activeTab, setActiveTab] = React.useState<string>('PENDING')
  const [search, setSearch] = React.useState('')
  const [comments, setComments] = React.useState<AdminComment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [counts, setCounts] = React.useState({
    total: 0,
    pending: 0,
    approved: 0,
    spam: 0,
  })

  // Edit Comment Dialog State
  const [editingComment, setEditingComment] = React.useState<AdminComment | null>(null)
  const [editContent, setEditContent] = React.useState('')
  const [editStatus, setEditStatus] = React.useState<'PENDING' | 'APPROVED' | 'SPAM' | 'TRASH'>('APPROVED')
  const [savingEdit, setSavingEdit] = React.useState(false)

  const fetchComments = React.useCallback(async () => {
    setLoading(true)
    try {
      const q = new URLSearchParams({
        status: activeTab,
        search,
      })
      const res = await fetch(`/api/admin/comments?${q.toString()}`)
      const data = await res.json()
      if (data.success) {
        setComments(data.comments || [])
        setCounts(data.counts || { total: 0, pending: 0, approved: 0, spam: 0 })
      }
    } catch (err: any) {
      toast({
        title: 'Error loading comments',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [activeTab, search])

  React.useEffect(() => {
    fetchComments()
  }, [fetchComments])

  // Quick Action: Change Status (e.g. Approve, Mark Spam, Trash)
  const handleUpdateStatus = async (commentId: string, newStatus: 'APPROVED' | 'SPAM' | 'TRASH') => {
    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          isAdmin: true,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update status')

      toast({
        title: `Comment ${newStatus === 'APPROVED' ? 'Approved' : 'Updated'}`,
        description: `Comment marked as ${newStatus}.`,
        variant: 'success',
      })
      fetchComments()
    } catch (err: any) {
      toast({
        title: 'Action Failed',
        description: err.message,
        variant: 'destructive',
      })
    }
  }

  // Delete comment permanently
  const handleDelete = async (commentId: string) => {
    if (!confirm('Are you sure you want to permanently delete this comment?')) return

    try {
      const res = await fetch(`/api/comments/${commentId}?isAdmin=true`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete')

      toast({
        title: 'Comment Deleted',
        description: 'Comment permanently removed from database.',
      })
      fetchComments()
    } catch (err: any) {
      toast({
        title: 'Delete Error',
        description: err.message,
        variant: 'destructive',
      })
    }
  }

  // Open Edit Modal
  const openEditModal = (comment: AdminComment) => {
    setEditingComment(comment)
    setEditContent(comment.content)
    setEditStatus(comment.status)
  }

  // Save Edit Dialog
  const handleSaveEditDialog = async () => {
    if (!editingComment) return

    setSavingEdit(true)
    try {
      const res = await fetch(`/api/comments/${editingComment.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: editContent.trim(),
          status: editStatus,
          isAdmin: true,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save comment edits')

      toast({
        title: 'Comment Modified & Saved',
        description: 'Comment content and status successfully updated.',
        variant: 'success',
      })

      setEditingComment(null)
      fetchComments()
    } catch (err: any) {
      toast({
        title: 'Save Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSavingEdit(false)
    }
  }

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center space-x-2">
            <MessageSquare className="h-7 w-7 text-blue-500" />
            <span>Comments &amp; Moderation</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Review user comments, approve or edit comments with links, and manage site-wide discussion.
          </p>
        </div>

        <Button onClick={fetchComments} variant="outline" size="sm" className="text-xs">
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {/* Tabs & Search Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
          <TabsList className="grid grid-cols-4 w-full sm:w-auto">
            <TabsTrigger value="PENDING" className="text-xs relative">
              Pending
              {counts.pending > 0 && (
                <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-amber-950">
                  {counts.pending}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="APPROVED" className="text-xs">
              Approved ({counts.approved})
            </TabsTrigger>
            <TabsTrigger value="SPAM" className="text-xs">
              Spam ({counts.spam})
            </TabsTrigger>
            <TabsTrigger value="ALL" className="text-xs">
              All ({counts.total})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search author, email, comment, or post..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 text-xs h-9"
          />
        </div>
      </div>

      {/* Comments List */}
      <Card>
        <CardHeader className="py-3.5 border-b bg-muted/40 flex flex-row items-center justify-between">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {activeTab === 'PENDING'
              ? 'Pending Review (Contains External Links)'
              : activeTab === 'APPROVED'
              ? 'Published Live Comments'
              : `${activeTab} Comments`}
          </div>
          <span className="text-xs text-muted-foreground">
            Showing {comments.length} items
          </span>
        </CardHeader>

        <CardContent className="p-0 divide-y">
          {loading ? (
            <div className="py-20 text-center">
              <Loader2 className="h-7 w-7 animate-spin mx-auto text-muted-foreground" />
              <p className="text-xs text-muted-foreground mt-2">Loading comments...</p>
            </div>
          ) : comments.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground space-y-2">
              <ShieldCheck className="h-10 w-10 mx-auto text-muted-foreground/30" />
              <h4 className="text-sm font-semibold text-foreground">No {activeTab.toLowerCase()} comments</h4>
              <p className="text-xs max-w-sm mx-auto">
                {activeTab === 'PENDING'
                  ? 'Great! There are no pending comments awaiting link moderation.'
                  : 'No comments found matching your selected criteria.'}
              </p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="p-4 sm:p-5 hover:bg-muted/10 transition space-y-3">
                {/* Comment Header */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-foreground">{comment.authorName}</span>
                      {comment.authorEmail && (
                        <span className="text-xs text-muted-foreground font-mono">
                          &lt;{comment.authorEmail}&gt;
                        </span>
                      )}
                      {comment.status === 'PENDING' && (
                        <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-500/30">
                          <Clock className="w-3 h-3 mr-1" />
                          Contains Link (Pending)
                        </Badge>
                      )}
                      {comment.status === 'APPROVED' && (
                        <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Approved
                        </Badge>
                      )}
                      {comment.status === 'SPAM' && (
                        <Badge variant="destructive" className="text-[10px]">
                          Spam
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 text-xs text-muted-foreground mt-1">
                      <span>On Post:</span>
                      {comment.post ? (
                        <Link
                          href={`/posts/${comment.post.slug}`}
                          target="_blank"
                          className="font-medium text-primary hover:underline flex items-center gap-1"
                        >
                          <span>{comment.post.title}</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      ) : (
                        <span>Unknown Post</span>
                      )}
                      <span>• {formatRelativeDate(comment.createdAt)}</span>
                    </div>
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex items-center space-x-1.5 shrink-0">
                    {comment.status !== 'APPROVED' && (
                      <Button
                        size="xs"
                        onClick={() => handleUpdateStatus(comment.id, 'APPROVED')}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
                      >
                        <Check className="h-3.5 w-3.5 mr-1" />
                        Approve
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => openEditModal(comment)}
                      className="text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5 mr-1" />
                      Modify &amp; Review
                    </Button>

                    {comment.status !== 'SPAM' && (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => handleUpdateStatus(comment.id, 'SPAM')}
                        className="text-xs text-amber-600 hover:bg-amber-50"
                      >
                        Spam
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => handleDelete(comment.id)}
                      className="text-xs text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Comment Content */}
                <div className="p-3 rounded-lg bg-muted/30 border border-border/60 text-xs text-foreground leading-relaxed whitespace-pre-wrap">
                  {comment.content}
                </div>

                {comment.hasLinks && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>External URL detected. You can click &ldquo;Modify &amp; Review&rdquo; to remove the link before approving.</span>
                  </p>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Edit & Modify Comment Dialog */}
      {editingComment && (
        <Dialog open={Boolean(editingComment)} onOpenChange={() => setEditingComment(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">Modify Comment Content</DialogTitle>
              <DialogDescription className="text-xs">
                Edit the text of this comment (e.g. remove spam links or inappropriate words) before publishing.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-1">
                <Label className="text-xs">Author Name</Label>
                <Input value={editingComment.authorName} disabled className="text-xs bg-muted" />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Comment Content (Editable)</Label>
                <Textarea
                  rows={5}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="text-xs leading-relaxed font-sans"
                  placeholder="Edit comment text here..."
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Publishing Status</Label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm"
                >
                  <option value="APPROVED">APPROVED (Published Live)</option>
                  <option value="PENDING">PENDING (Held in Moderation)</option>
                  <option value="SPAM">SPAM</option>
                  <option value="TRASH">TRASH</option>
                </select>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setEditingComment(null)} className="text-xs">
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveEditDialog}
                disabled={savingEdit || !editContent.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs"
              >
                {savingEdit ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
