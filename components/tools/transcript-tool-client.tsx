'use client'

import * as React from 'react'
import {
  Youtube,
  Facebook,
  Sparkles,
  Download,
  Copy,
  CheckCircle2,
  Clock,
  FileText,
  AlertCircle,
  Loader2,
  ListOrdered,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'

interface TranscriptLine {
  timestamp: string
  text: string
  startSeconds: number
}

interface TranscriptToolProps {
  platform: 'youtube' | 'facebook'
}

export function TranscriptToolClient({ platform }: TranscriptToolProps) {
  const { toast } = useToast()

  const isYouTube = platform === 'youtube'
  const [url, setUrl] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')
  const [copied, setCopied] = React.useState(false)
  const [showTimestamps, setShowTimestamps] = React.useState(true)
  const [showSummary, setShowSummary] = React.useState(false)

  const [resultTitle, setResultTitle] = React.useState('')
  const [transcript, setTranscript] = React.useState<TranscriptLine[]>([])
  const [summary, setSummary] = React.useState<string[]>([])

  const validateUrl = (input: string): boolean => {
    try {
      const u = new URL(input.trim())
      if (isYouTube) {
        return (
          u.hostname.includes('youtube.com') ||
          u.hostname.includes('youtu.be') ||
          u.hostname.includes('m.youtube.com')
        )
      } else {
        return (
          u.hostname.includes('facebook.com') ||
          u.hostname.includes('fb.watch') ||
          u.hostname.includes('fb.com')
        )
      }
    } catch {
      return false
    }
  }

  const handleExtract = async () => {
    setError('')
    if (!url.trim()) {
      setError(`Please enter a valid ${isYouTube ? 'YouTube' : 'Facebook'} video URL.`)
      return
    }

    if (!validateUrl(url)) {
      setError(
        isYouTube
          ? 'Please enter a valid YouTube link (e.g. youtube.com/watch, youtu.be, or shorts).'
          : 'Please enter a valid Facebook link (e.g. facebook.com/watch, reel, or fb.watch).'
      )
      return
    }

    setLoading(true)
    setTranscript([])
    setSummary([])
    setResultTitle('')

    try {
      const res = await fetch('/api/tools/transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.message || 'Unable to extract transcript. Please check the URL and try again.')
        return
      }

      setTranscript(data.transcript || [])
      setSummary(data.summary || [])
      setResultTitle(data.title || (isYouTube ? 'YouTube Video Transcript' : 'Facebook Video Transcript'))

      toast({
        title: 'Transcript Generated Successfully',
        description: `Retrieved ${data.transcript?.length || 0} spoken segments ready for review.`,
        variant: 'default',
      })
    } catch {
      setError('A connection issue occurred whilst contacting the transcription service. Please retry.')
    } finally {
      setLoading(false)
    }
  }

  const getFormattedTranscript = () => {
    if (transcript.length === 0) return ''
    if (showTimestamps) {
      return transcript.map((l) => `[${l.timestamp}] ${l.text}`).join('\n')
    }
    return transcript.map((l) => l.text).join('\n')
  }

  const handleCopy = async () => {
    const textToCopy = showSummary
      ? summary.map((s, i) => `${i + 1}. ${s}`).join('\n')
      : getFormattedTranscript()

    if (!textToCopy) return
    await navigator.clipboard.writeText(textToCopy)
    setCopied(true)
    toast({
      title: 'Copied to Clipboard',
      description: showSummary ? 'Summary bullet points copied.' : 'Full transcript copied.',
    })
    setTimeout(() => setCopied(false), 2200)
  }

  const handleDownload = (format: 'txt' | 'srt' | 'vtt') => {
    let content = ''
    const safeTitle = (resultTitle || (isYouTube ? 'youtube-transcript' : 'facebook-transcript'))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40)
    const filename = `${safeTitle}.${format}`

    if (format === 'txt') {
      content = showSummary
        ? `Summary:\n${summary.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nTranscript:\n${getFormattedTranscript()}`
        : getFormattedTranscript()
    } else if (format === 'srt') {
      content = transcript
        .map((l, i) => {
          const nextSec = transcript[i + 1]?.startSeconds || l.startSeconds + 4
          const startStr = formatSrtTime(l.startSeconds)
          const endStr = formatSrtTime(nextSec)
          return `${i + 1}\n${startStr} --> ${endStr}\n${l.text}\n`
        })
        .join('\n')
    } else if (format === 'vtt') {
      content =
        'WEBVTT\n\n' +
        transcript
          .map((l, i) => {
            const nextSec = transcript[i + 1]?.startSeconds || l.startSeconds + 4
            const startStr = formatVttTime(l.startSeconds)
            const endStr = formatVttTime(nextSec)
            return `${startStr} --> ${endStr}\n${l.text}\n`
          })
          .join('\n')
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = filename
    link.click()
    URL.revokeObjectURL(link.href)

    toast({
      title: 'File Downloaded',
      description: `Saved as ${filename}`,
    })
  }

  function formatSrtTime(seconds: number): string {
    const s = Math.floor(seconds)
    const ms = Math.floor((seconds - s) * 1000)
    const m = Math.floor(s / 60)
    const h = Math.floor(m / 60)
    return `${h.toString().padStart(2, '0')}:${(m % 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`
  }

  function formatVttTime(seconds: number): string {
    const s = Math.floor(seconds)
    const ms = Math.floor((seconds - s) * 1000)
    const m = Math.floor(s / 60)
    const h = Math.floor(m / 60)
    return `${h.toString().padStart(2, '0')}:${(m % 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`
  }

  const hasResult = transcript.length > 0

  return (
    <div className="w-full space-y-6">
      <Card
        className={`border-2 shadow-xl bg-card overflow-hidden ${
          isYouTube ? 'border-red-500/30' : 'border-blue-500/30'
        }`}
      >
        {/* Tool Header Banner */}
        <div
          className={`flex items-center gap-3 p-4 border-b ${
            isYouTube
              ? 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
              : 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400'
          }`}
        >
          {isYouTube ? (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 text-white shadow-md">
              <Youtube className="h-5 w-5" />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md">
              <Facebook className="h-5 w-5" />
            </div>
          )}
          <div>
            <h3 className="font-bold text-base text-foreground">
              {isYouTube ? 'YouTube Transcript Extractor' : 'Facebook Transcript Extractor'}
            </h3>
            <p className="text-xs text-muted-foreground">
              {isYouTube
                ? 'Convert any YouTube video, Short, or playlist clip into text and AI summaries'
                : 'Convert Facebook videos, Reels, Watch clips, and Live replays into text'}
            </p>
          </div>
        </div>

        <CardContent className="p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="video-url" className="text-base font-semibold flex items-center gap-2">
              <span>Paste {isYouTube ? 'YouTube' : 'Facebook'} Video URL</span>
              <span className="text-xs text-muted-foreground font-normal">
                {isYouTube ? '(Videos, Shorts & Playlists)' : '(Videos, Reels & Live Streams)'}
              </span>
            </Label>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                id="video-url"
                type="url"
                placeholder={
                  isYouTube
                    ? 'https://www.youtube.com/watch?v=... or https://youtu.be/...'
                    : 'https://www.facebook.com/watch/?v=... or https://fb.watch/...'
                }
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value)
                  setError('')
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleExtract()}
                disabled={loading}
                className="h-12 text-base px-4 focus-visible:ring-primary shadow-sm"
              />
              <Button
                onClick={handleExtract}
                disabled={loading || !url.trim()}
                className={`h-12 px-6 font-bold text-white shadow-md shrink-0 transition-transform active:scale-95 ${
                  isYouTube
                    ? 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                    : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Transcribing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Get Transcript
                  </>
                )}
              </Button>
            </div>
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive font-medium pt-1">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Quick Badges */}
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground items-center pt-1 border-t border-border/50">
            <span className="font-semibold text-foreground">Features:</span>
            <Badge variant="outline" className="gap-1 py-0.5">
              <Clock className="h-3 w-3 text-primary" /> Timestamps
            </Badge>
            <Badge variant="outline" className="gap-1 py-0.5">
              <FileText className="h-3 w-3 text-emerald-500" /> SRT, VTT, TXT
            </Badge>
            <Badge variant="outline" className="gap-1 py-0.5">
              <Sparkles className="h-3 w-3 text-amber-500" /> AI Summaries
            </Badge>
            <Badge variant="outline" className="gap-1 py-0.5">
              <CheckCircle2 className="h-3 w-3 text-blue-500" /> 100% Free · No Sign-Up
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Result Section */}
      {hasResult && (
        <Card className="border border-border shadow-lg bg-card animate-in fade-in-50 duration-300">
          <CardHeader className="pb-4 border-b border-border/60">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Transcript Ready
                  </span>
                </div>
                <CardTitle className="text-xl font-bold line-clamp-1">{resultTitle}</CardTitle>
                <CardDescription className="text-xs">
                  {transcript.length} dialogue segments identified · Instant export available
                </CardDescription>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant={showTimestamps ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setShowTimestamps(!showTimestamps)}
                  className="text-xs h-9 font-medium"
                >
                  <Clock className="h-3.5 w-3.5 mr-1" />
                  Timestamps: {showTimestamps ? 'On' : 'Off'}
                </Button>

                <Button
                  variant={showSummary ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setShowSummary(!showSummary)}
                  className="text-xs h-9 font-medium"
                >
                  <ListOrdered className="h-3.5 w-3.5 mr-1" />
                  {showSummary ? 'Show Full Transcript' : 'View AI Summary'}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="text-xs h-9 font-semibold text-primary"
                >
                  {copied ? (
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 mr-1" />
                  )}
                  {copied ? 'Copied' : 'Copy'}
                </Button>

                <div className="flex items-center border border-border rounded-md overflow-hidden bg-background">
                  <button
                    type="button"
                    onClick={() => handleDownload('txt')}
                    className="px-2.5 py-1.5 text-xs font-semibold hover:bg-muted transition border-r border-border"
                    title="Download Plain Text"
                  >
                    TXT
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload('srt')}
                    className="px-2.5 py-1.5 text-xs font-semibold hover:bg-muted transition border-r border-border"
                    title="Download SubRip Subtitles"
                  >
                    SRT
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload('vtt')}
                    className="px-2.5 py-1.5 text-xs font-semibold hover:bg-muted transition"
                    title="Download WebVTT Subtitles"
                  >
                    VTT
                  </button>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {showSummary ? (
              <div className="space-y-4">
                <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-500" /> Key Insights & Summary
                </h4>
                <ul className="space-y-2.5">
                  {summary.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-muted-foreground leading-relaxed p-3 rounded-lg bg-muted/40 border border-border/50"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="space-y-2">
                <Textarea
                  readOnly
                  value={getFormattedTranscript()}
                  className="min-h-[340px] font-mono text-sm leading-relaxed p-4 bg-muted/30 focus-visible:ring-0 resize-y"
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
