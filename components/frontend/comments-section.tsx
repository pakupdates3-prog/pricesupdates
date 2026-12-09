'use client'

import * as React from 'react'
import {
  MessageSquare,
  Send,
  Edit2,
  Clock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  CornerDownRight,
  Loader2,
  X,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import { formatRelativeDate, getInitials } from '@/lib/utils'

interface CommentItem {
  id: string
  postId: string
  parentId: string | null
  authorName: string
  content: string
  status: 'PENDING' | 'APPROVED' | 'SPAM' | 'TRASH'
  hasLinks: boolean
  createdAt: string
  updatedAt: string
  editToken?: string
}

interface CommentsSectionProps {
  postId: string
  postSlug: string
  postTitle?: string
}

const STORAGE_KEY = 'priceiq_my_comment_tokens'

export function CommentsSection({ postId, postSlug, postTitle }: CommentsSectionProps) {
  const { toast } = useToast()

  const [comments, setComments] = React.useState<CommentItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)

  // Form State
  const [authorName, setAuthorName] = React.useState('')
  const [authorEmail, setAuthorEmail] = React.useState('')
  const [content, setContent] = React.useState('')
  const [replyToId, setReplyToId] = React.useState<string | null>(null)
  const [replyToName, setReplyToName] = React.useState<string | null>(null)

  // Inline Editing State for Visitor
  const [editingCommentId, setEditingCommentId] = React.useState<string | null>(null)
  const [editContent, setEditContent] = React.useState('')
  const [savingEdit, setSavingEdit] = React.useState(false)

  // Local storage tokens dictionary: { [commentId]: editToken }
  const [myTokens, setMyTokens] = React.useState<Record<string, string>>({})

  // Load saved edit tokens from localStorage on mount
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        setMyTokens(JSON.parse(saved))
      }
      const savedName = localStorage.getItem('priceiq_author_name')
      if (savedName) setAuthorName(savedName)
      const savedEmail = localStorage.getItem('priceiq_author_email')
      if (savedEmail) setAuthorEmail(savedEmail)
    } catch {}
  }, [])

  // Fetch comments for this post
  const fetchComments = React.useCallback(async () => {
    setLoading(true)
    try {
      const tokensList = Object.values(myTokens).join(',')
      const res = await fetch(`/api/comments?postId=${postId}&editTokens=${encodeURIComponent(tokensList)}`)
      const data = await res.json()
      if (data.comments) {
        setComments(data.comments)
      }
    } catch (err) {
      console.error('Failed to load comments:', err)
    } finally {
      setLoading(false)
    }
  }, [postId, myTokens])

  React.useEffect(() => {
    fetchComments()
  }, [fetchComments])

  // Submit new comment
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!authorName.trim() || !content.trim()) {
      toast({
        title: 'Missing Fields',
        description: 'Please enter your name and comment message.',
        variant: 'destructive',
      })
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          parentId: replyToId,
          authorName: authorName.trim(),
          authorEmail: authorEmail.trim() || null,
          content: content.trim(),
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to submit comment')

      // Save credentials in localStorage for future convenience
      localStorage.setItem('priceiq_author_name', authorName.trim())
      if (authorEmail.trim()) localStorage.setItem('priceiq_author_email', authorEmail.trim())

      // Save editToken in localStorage
      if (data.comment?.id && data.editToken) {
        const updatedTokens = { ...myTokens, [data.comment.id]: data.editToken }
        setMyTokens(updatedTokens)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTokens))
      }

      setContent('')
      setReplyToId(null)
      setReplyToName(null)

      if (data.status === 'PENDING') {
        toast({
          title: 'Held for Moderation',
          description: data.message || 'Your comment contains links and will be published after review.',
          variant: 'default',
        })
      } else {
        toast({
          title: 'Comment Published Live!',
          description: data.message || 'Thank you for sharing your thoughts.',
          variant: 'success',
        })
      }

      fetchComments()
    } catch (err: any) {
      toast({
        title: 'Submission Error',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Start editing a comment
  const startEditing = (comment: CommentItem) => {
    setEditingCommentId(comment.id)
    setEditContent(comment.content)
  }

  // Save edited comment (Strictly no links allowed!)
  const handleSaveEdit = async (commentId: string) => {
    const editToken = myTokens[commentId]
    if (!editToken) {
      toast({
        title: 'Permission Denied',
        description: 'Edit token not found for this comment on this device.',
        variant: 'destructive',
      })
      return
    }

    // Client-side link check
    const linkRegex = /(https?:\/\/|www\.|\b[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.(com|pk|org|net|io|co|in|edu|gov|xyz|biz|info|me)(\/[^\s]*)?)/i
    if (linkRegex.test(editContent)) {
      toast({
        title: 'Links Not Allowed',
        description: 'External links are not allowed when editing comments. Please remove links.',
        variant: 'destructive',
      })
      return
    }

    setSavingEdit(true)
    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: editContent.trim(),
          editToken,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update comment')

      toast({
        title: 'Comment Updated',
        description: 'Your changes have been saved.',
        variant: 'success',
      })

      setEditingCommentId(null)
      setEditContent('')
      fetchComments()
    } catch (err: any) {
      toast({
        title: 'Update Error',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSavingEdit(false)
    }
  }

  // Delete comment by visitor
  const handleDeleteMyComment = async (commentId: string) => {
    const editToken = myTokens[commentId]
    if (!editToken) return

    if (!confirm('Are you sure you want to delete this comment?')) return

    try {
      const res = await fetch(`/api/comments/${commentId}?editToken=${encodeURIComponent(editToken)}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete comment')

      toast({
        title: 'Comment Deleted',
        description: 'Your comment was removed.',
      })

      // Clean local token
      const updatedTokens = { ...myTokens }
      delete updatedTokens[commentId]
      setMyTokens(updatedTokens)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTokens))

      fetchComments()
    } catch (err: any) {
      toast({
        title: 'Delete Failed',
        description: err.message,
        variant: 'destructive',
      })
    }
  }

  // Group top-level comments and replies
  const topLevelComments = comments.filter((c) => !c.parentId)
  const repliesMap = new Map<string, CommentItem[]>()
  comments.forEach((c) => {
    if (c.parentId) {
      const list = repliesMap.get(c.parentId) || []
      list.push(c)
      repliesMap.set(c.parentId, list)
    }
  })

  return (
    <section className="mt-12 pt-8 border-t border-border/80 space-y-8" id="comments">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground">User Opinions &amp; Discussion</h3>
            <p className="text-xs text-muted-foreground">
              Share your user experience, verified local pricing, or ask questions about this device.
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-muted border text-foreground">
          {comments.filter((c) => c.status === 'APPROVED').length} Published Comments
        </span>
      </div>

      {/* Policy Notice Box */}
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs text-muted-foreground space-y-1">
        <div className="flex items-center space-x-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Real-time Comment Policy</span>
        </div>
        <p className="leading-relaxed text-[11px]">
          Comments without external links are published <strong>instantly</strong>. Comments containing web links are automatically held for editorial review to prevent spam. You can edit your comment anytime from this device (links not permitted during edit).
        </p>
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="rounded-2xl border border-border/80 bg-card p-4 sm:p-6 shadow-sm space-y-4">
        {replyToId && (
          <div className="flex items-center justify-between bg-muted/50 p-2.5 rounded-lg border text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <CornerDownRight className="w-3.5 h-3.5 text-primary" />
              <span>Replying to <strong>{replyToName || 'Comment'}</strong></span>
            </span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                setReplyToId(null)
                setReplyToName(null)
              }}
              className="h-6 text-xs"
            >
              <X className="w-3 h-3 mr-1" />
              Cancel Reply
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Your Name *</Label>
            <Input
              required
              placeholder="your name"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className="text-xs h-9"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Your Email (Optional, private)</Label>
            <Input
              type="email"
              placeholder="Email@gmail.com"
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              className="text-xs h-9"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-semibold">Comment or Question *</Label>
          <Textarea
            required
            rows={3}
            placeholder="Write your honest review, battery backup experience, or market price in your city..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="text-xs resize-none"
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-muted-foreground">
            {content.match(/(https?:\/\/|www\.|\.com|\.pk)/i) ? (
              <span className="text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                Link detected: Will be held for admin approval
              </span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                No links: Will be published instantly
              </span>
            )}
          </span>

          <Button
            type="submit"
            disabled={submitting || !content.trim() || !authorName.trim()}
            className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs px-4 h-9"
          >
            {submitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
            ) : (
              <Send className="w-3.5 h-3.5 mr-1.5" />
            )}
            Post Comment
          </Button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-10 text-center">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
            <p className="text-xs text-muted-foreground mt-2">Loading discussion...</p>
          </div>
        ) : comments.length === 0 ? (
          <div className="p-8 text-center border rounded-2xl bg-muted/20 border-dashed text-xs text-muted-foreground">
            <MessageSquare className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
            <p className="font-semibold text-foreground">No comments yet</p>
            <p className="mt-0.5">Be the first to share your thoughts on {postTitle || 'this guide'}!</p>
          </div>
        ) : (
          topLevelComments.map((c) => (
            <div key={c.id} className="space-y-3">
              <CommentCard
                comment={c}
                isOwner={Boolean(myTokens[c.id])}
                isEditing={editingCommentId === c.id}
                editContent={editContent}
                savingEdit={savingEdit}
                onStartEdit={() => startEditing(c)}
                onCancelEdit={() => setEditingCommentId(null)}
                onChangeEditContent={setEditContent}
                onSaveEdit={() => handleSaveEdit(c.id)}
                onDelete={() => handleDeleteMyComment(c.id)}
                onReply={() => {
                  setReplyToId(c.id)
                  setReplyToName(c.authorName)
                  document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth' })
                }}
              />

              {/* Nested Replies */}
              {(repliesMap.get(c.id) || []).map((reply) => (
                <div key={reply.id} className="ml-6 sm:ml-10 border-l-2 border-border pl-3 sm:pl-4 space-y-2">
                  <CommentCard
                    comment={reply}
                    isOwner={Boolean(myTokens[reply.id])}
                    isEditing={editingCommentId === reply.id}
                    editContent={editContent}
                    savingEdit={savingEdit}
                    onStartEdit={() => startEditing(reply)}
                    onCancelEdit={() => setEditingCommentId(null)}
                    onChangeEditContent={setEditContent}
                    onSaveEdit={() => handleSaveEdit(reply.id)}
                    onDelete={() => handleDeleteMyComment(reply.id)}
                  />
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </section>
  )
}

function CommentCard({
  comment,
  isOwner,
  isEditing,
  editContent,
  savingEdit,
  onStartEdit,
  onCancelEdit,
  onChangeEditContent,
  onSaveEdit,
  onDelete,
  onReply,
}: {
  comment: CommentItem
  isOwner: boolean
  isEditing: boolean
  editContent: string
  savingEdit: boolean
  onStartEdit: () => void
  onCancelEdit: () => void
  onChangeEditContent: (val: string) => void
  onSaveEdit: () => void
  onDelete: () => void
  onReply?: () => void
}) {
  const initials = getInitials(comment.authorName)

  return (
    <div
      className={`rounded-xl border p-4 transition ${
        comment.status === 'PENDING'
          ? 'bg-amber-500/5 border-amber-500/30'
          : 'bg-card border-border/80'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-foreground">{comment.authorName}</span>
              {isOwner && (
                <span className="text-[10px] bg-primary/10 text-primary font-medium px-1.5 py-0.2 rounded">
                  You
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2 text-[10px] text-muted-foreground mt-0.5">
              <span>{formatRelativeDate(comment.createdAt)}</span>
              {comment.updatedAt !== comment.createdAt && (
                <span>• edited</span>
              )}
            </div>
          </div>
        </div>

        <div>
          {comment.status === 'PENDING' && (
            <Badge variant="outline" className="text-[10px] text-amber-600 dark:text-amber-400 border-amber-500/40 bg-amber-500/10">
              <Clock className="w-3 h-3 mr-1" />
              Pending Moderation (Contains Link)
            </Badge>
          )}
        </div>
      </div>

      {/* Comment Body / Inline Edit Mode */}
      <div className="mt-3">
        {isEditing ? (
          <div className="space-y-2">
            <Textarea
              rows={3}
              value={editContent}
              onChange={(e) => onChangeEditContent(e.target.value)}
              className="text-xs"
              placeholder="Edit your comment... (Links not allowed)"
            />
            <p className="text-[10px] text-muted-foreground">
              ⚠️ Note: External links and URLs are not permitted when updating comments.
            </p>
            <div className="flex items-center justify-end space-x-2 pt-1">
              <Button type="button" variant="outline" size="xs" onClick={onCancelEdit}>
                Cancel
              </Button>
              <Button
                type="button"
                size="xs"
                disabled={savingEdit || !editContent.trim()}
                onClick={onSaveEdit}
                className="bg-primary text-primary-foreground text-xs"
              >
                {savingEdit ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
                Save Changes
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-foreground/90 leading-relaxed whitespace-pre-wrap">
            {comment.content}
          </p>
        )}
      </div>

      {/* Action Buttons (Reply, Edit, Delete for owner) */}
      {!isEditing && (
        <div className="mt-3 pt-2 border-t border-border/40 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-3">
            {onReply && comment.status === 'APPROVED' && (
              <button
                type="button"
                onClick={onReply}
                className="text-muted-foreground hover:text-primary font-medium text-[11px] flex items-center gap-1 transition"
              >
                <CornerDownRight className="w-3 h-3" />
                Reply
              </button>
            )}
          </div>

          {isOwner && (
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onStartEdit}
                className="text-muted-foreground hover:text-foreground text-[11px] flex items-center gap-1 transition"
              >
                <Edit2 className="w-3 h-3" />
                Edit
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="text-muted-foreground hover:text-rose-600 text-[11px] flex items-center gap-1 transition"
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
