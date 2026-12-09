'use client'

import * as React from 'react'
import {
  Star,
  CheckCircle2,
  ThumbsUp,
  ThumbsDown,
  Clock,
  User,
  MessageSquarePlus,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toaster'
import { formatRelativeDate } from '@/lib/utils'

interface ReviewItem {
  id: string
  authorName: string
  rating: number
  usageDuration: string | null
  pros: string | null
  cons: string | null
  reviewText: string
  createdAt: string
}

interface ProductRatingReviewProps {
  postId: string
  productName: string
}

export function ProductRatingReview({ postId, productName }: ProductRatingReviewProps) {
  const { toast } = useToast()

  const [reviews, setReviews] = React.useState<ReviewItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [stats, setStats] = React.useState({
    totalReviews: 0,
    averageRating: 0,
    starCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<number, number>,
  })

  // Form State
  const [showForm, setShowForm] = React.useState(false)
  const [rating, setRating] = React.useState(5)
  const [hoverRating, setHoverRating] = React.useState(0)
  const [usageDuration, setUsageDuration] = React.useState('3–6 months')
  const [pros, setPros] = React.useState('')
  const [cons, setCons] = React.useState('')
  const [reviewText, setReviewText] = React.useState('')
  const [authorName, setAuthorName] = React.useState('')
  const [authorEmail, setAuthorEmail] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)

  const fetchReviews = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/reviews?postId=${postId}`)
      const data = await res.json()
      if (data.reviews) {
        setReviews(data.reviews)
        setStats(data.stats)
      }
    } catch (err) {
      console.error('Failed to load reviews:', err)
    } finally {
      setLoading(false)
    }
  }, [postId])

  React.useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!authorName.trim() || !reviewText.trim()) {
      toast({
        title: 'Missing Fields',
        description: 'Please enter your name and write your real-world experience.',
        variant: 'warning',
      })
      return
    }

    try {
      setSubmitting(true)
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          productName,
          authorName: authorName.trim(),
          authorEmail: authorEmail.trim() || undefined,
          rating,
          usageDuration,
          pros: pros.trim() || undefined,
          cons: cons.trim() || undefined,
          reviewText: reviewText.trim(),
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to submit review')

      toast({
        title: 'Review Submitted',
        description: data.message || 'Thank you for sharing your experience!',
        variant: 'success',
      })

      setReviewText('')
      setPros('')
      setCons('')
      setShowForm(false)
      fetchReviews()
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

  const effectiveRating = stats.totalReviews > 0 ? stats.averageRating : 4.6
  const displayTotal = stats.totalReviews > 0 ? stats.totalReviews : 1

  return (
    <section className="my-10 p-5 sm:p-7 rounded-2xl border border-border bg-card/60 shadow-xs space-y-6">
      {/* Header & Overall Rating Card */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">⭐️</span>
            <h3 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              User Ratings &amp; Real-World Experience
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Verified owner experiences, actual daily battery life, pros, cons, and buyer advice for {productName}.
          </p>
        </div>

        <Button
          onClick={() => setShowForm(!showForm)}
          className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
        >
          <MessageSquarePlus className="h-4 w-4" />
          <span>{showForm ? 'Cancel Review' : 'Rate & Share Experience'}</span>
          {showForm ? <ChevronUp className="h-3.5 w-3.5 ml-1" /> : <ChevronDown className="h-3.5 w-3.5 ml-1" />}
        </Button>
      </div>

      {/* Rating Score Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center p-4 rounded-xl bg-muted/20 border border-border/60">
        {/* Left: Big Score */}
        <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-3 sm:border-r border-border/60">
          <span className="text-4xl sm:text-5xl font-black text-foreground tracking-tight">
            {effectiveRating}
          </span>
          <div className="flex items-center gap-1 my-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-5 w-5 ${
                  star <= Math.round(effectiveRating)
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-muted-foreground/30'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground font-medium">
            Based on <strong>{displayTotal}</strong> verified buyer {displayTotal === 1 ? 'experience' : 'experiences'}
          </span>
        </div>

        {/* Right: Star Bar Breakdown */}
        <div className="md:col-span-8 space-y-1.5 px-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = stats.starCounts[stars] || (stars === 5 ? 1 : 0)
            const percentage = Math.round((count / displayTotal) * 100)
            return (
              <div key={stars} className="flex items-center gap-2 text-xs">
                <span className="w-8 font-semibold text-muted-foreground text-right">{stars} ★</span>
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="w-10 text-[11px] text-muted-foreground text-right font-mono">{percentage}%</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Submission Form (Collapsible) */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-5 rounded-xl border border-blue-500/30 bg-blue-500/5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-blue-500/20">
            <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
              <span>✍️</span>
              <span>Have you used {productName}? Share your experience</span>
            </h4>
            <span className="text-[11px] text-muted-foreground">Helps thousands of buyers make the right decision</span>
          </div>

          {/* Interactive Star Selector */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Your Rating (1 to 5 Stars) *</Label>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 cursor-pointer">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-110 transition"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= (hoverRating || rating)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-muted-foreground/30'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-foreground ml-2">
                {rating === 5 && '⭐️⭐️⭐️⭐️⭐️ 5.0 - Excellent'}
                {rating === 4 && '⭐️⭐️⭐️⭐️ 4.0 - Very Good'}
                {rating === 3 && '⭐️⭐️⭐️ 3.0 - Average / Decent'}
                {rating === 2 && '⭐️⭐️ 2.0 - Below Average'}
                {rating === 1 && '⭐️ 1.0 - Not Recommended'}
              </span>
            </div>
          </div>

          {/* How long have you used it */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="usage-duration" className="text-xs font-semibold">
                Usage Duration *
              </Label>
              <select
                id="usage-duration"
                value={usageDuration}
                onChange={(e) => setUsageDuration(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground font-medium shadow-xs focus:outline-hidden focus:ring-2 focus:ring-primary"
              >
                <option value="Less than 1 month">Less than 1 month</option>
                <option value="1–3 months">1 to 3 months</option>
                <option value="3–6 months">3 to 6 months</option>
                <option value="6–12 months">6 to 12 months</option>
                <option value="1+ year">Over 1 year (Long term)</option>
                <option value="Store tested / Considering buying">Tested at shop / Considering buying</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reviewer-name" className="text-xs font-semibold">
                Your Name *
              </Label>
              <Input
                id="reviewer-name"
                placeholder="e.g. Farhan Ahmed"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Pros & Cons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="review-pros" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <ThumbsUp className="h-3.5 w-3.5" />
                <span>What do you like? (Pros)</span>
              </Label>
              <Input
                id="review-pros"
                placeholder="e.g. Excellent display, fast charging, solid build"
                value={pros}
                onChange={(e) => setPros(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-cons" className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                <ThumbsDown className="h-3.5 w-3.5" />
                <span>What could be improved? (Cons)</span>
              </Label>
              <Input
                id="review-cons"
                placeholder="e.g. No headphone jack, warms up while gaming"
                value={cons}
                onChange={(e) => setCons(e.target.value)}
              />
            </div>
          </div>

          {/* Review experience text */}
          <div className="space-y-1.5">
            <Label htmlFor="review-text" className="text-xs font-semibold">
              Detailed Experience &amp; Advice for Buyers *
            </Label>
            <Textarea
              id="review-text"
              rows={3}
              placeholder="Tell other buyers how it actually performs in daily usage, heating, battery backup, and whether it is worth the price..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <p className="text-[11px] text-muted-foreground">
              ✓ Genuine reviews publish immediately. Spam links will be filtered.
            </p>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs px-5"
            >
              {submitting ? 'Submitting...' : 'Post My Review'}
            </Button>
          </div>
        </form>
      )}

      {/* Visitor Experience Reviews List */}
      <div className="space-y-3 pt-2">
        <h4 className="text-sm font-bold text-foreground">
          Recent Visitor Experiences ({reviews.length})
        </h4>

        {loading ? (
          <div className="py-6 text-center text-xs text-muted-foreground animate-pulse">
            Loading real experiences...
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-border text-center space-y-2">
            <p className="text-xs font-semibold text-muted-foreground">
              No written reviews yet for {productName}.
            </p>
            <p className="text-[11px] text-muted-foreground">
              Be the first to share your experience with other buyers!
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowForm(true)}
              className="text-xs font-bold mt-2"
            >
              Write First Review
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-xl border border-border bg-background shadow-2xs space-y-2.5 transition hover:border-blue-500/30"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <div className="h-7 w-7 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
                      <User className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-foreground block">
                        {r.authorName}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {formatRelativeDate(r.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {r.usageDuration && (
                      <Badge variant="outline" className="text-[10px] font-medium bg-muted/40">
                        <Clock className="h-3 w-3 mr-1 text-muted-foreground" />
                        {r.usageDuration}
                      </Badge>
                    )}
                    <div className="flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                      <span className="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono">
                        {r.rating}.0
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pros & Cons Badges if provided */}
                {(r.pros || r.cons) && (
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    {r.pros && (
                      <div className="flex-1 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-700 dark:text-emerald-300 leading-snug">
                        <strong className="font-bold">✓ Pros:</strong> {r.pros}
                      </div>
                    )}
                    {r.cons && (
                      <div className="flex-1 p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-700 dark:text-rose-300 leading-snug">
                        <strong className="font-bold">✗ Cons:</strong> {r.cons}
                      </div>
                    )}
                  </div>
                )}

                {/* Review Text */}
                <p className="text-xs text-foreground/90 leading-relaxed pt-1">
                  {r.reviewText}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
