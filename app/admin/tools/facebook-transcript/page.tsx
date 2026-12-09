'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Facebook,
  ArrowLeft,
  Download,
  Copy,
  Loader2,
  CheckCircle2,
  FileText,
  Subtitles,
  Globe,
  Upload,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'

export const dynamic = 'force-dynamic'

type ExportFormat = 'txt' | 'srt' | 'vtt'

interface TranscriptLine {
  timestamp: string
  text: string
}

export default function FacebookTranscriptPage() {
  const { toast } = useToast()

  const [url, setUrl] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [transcript, setTranscript] = React.useState<TranscriptLine[]>([])
  const [rawText, setRawText] = React.useState('')
  const [error, setError] = React.useState('')
  const [copied, setCopied] = React.useState(false)

  const isValidFacebookUrl = (input: string) => {
    try {
      const u = new URL(input)
      return u.hostname.includes('facebook.com') || u.hostname.includes('fb.watch') || u.hostname.includes('fb.com')
    } catch {
      return false
    }
  }

  const handleExtract = async () => {
    setError('')
    setTranscript([])
    setRawText('')

    if (!url.trim()) {
      setError('Please enter a Facebook video URL.')
      return
    }

    if (!isValidFacebookUrl(url.trim())) {
      setError('Please enter a valid Facebook URL (facebook.com, fb.watch, or fb.com).')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/admin/tools/facebook-transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.message || 'Failed to extract transcript. Please try again.')
        return
      }

      setTranscript(data.transcript || [])
      setRawText(data.rawText || '')
      toast({
        title: 'Transcript Extracted',
        description: `Successfully extracted ${data.transcript?.length || 0} lines.`,
      })
    } catch (err) {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    const text = rawText || transcript.map((l) => `${l.timestamp} ${l.text}`).join('\n')
    await navigator.clipboard.writeText(text)
    setCopied(true)
    toast({ title: 'Copied!', description: 'Transcript copied to clipboard.' })
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = (format: ExportFormat) => {
    let content = ''
    const filename = `facebook-transcript.${format}`

    if (format === 'txt') {
      content = rawText || transcript.map((l) => `${l.timestamp} ${l.text}`).join('\n')
    } else if (format === 'srt') {
      content = transcript
        .map((l, i) => `${i + 1}\n${l.timestamp.replace('.', ',')}\n${l.text}\n`)
        .join('\n')
    } else if (format === 'vtt') {
      content = 'WEBVTT\n\n' + transcript.map((l) => `${l.timestamp}\n${l.text}\n`).join('\n')
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = filename
    link.click()
    URL.revokeObjectURL(link.href)

    toast({ title: 'Downloaded', description: `Saved as ${filename}` })
  }

  const hasResult = transcript.length > 0 || rawText.length > 0

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/tools"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg">
          <Facebook className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Facebook Transcript</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Extract transcripts from Facebook videos, reels, and live streams
          </p>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex items-center gap-2 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 px-3 py-2">
          <Sparkles className="h-4 w-4 text-blue-600" />
          <span className="text-xs font-medium text-blue-700 dark:text-blue-300">AI-Powered Whisper</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 px-3 py-2">
          <Globe className="h-4 w-4 text-green-600" />
          <span className="text-xs font-medium text-green-700 dark:text-green-300">Multi-Language</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 px-3 py-2">
          <Subtitles className="h-4 w-4 text-purple-600" />
          <span className="text-xs font-medium text-purple-700 dark:text-purple-300">SRT / VTT / TXT</span>
        </div>
      </div>

      {/* Input Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Extract Transcript</CardTitle>
          <CardDescription>
            Paste a Facebook video URL below. Supports videos, reels, live replays, and Watch content.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fb-url">Facebook Video URL</Label>
            <div className="flex gap-2">
              <Input
                id="fb-url"
                type="url"
                placeholder="https://www.facebook.com/watch/?v=..."
                value={url}
                onChange={(e) => { setUrl(e.target.value); setError('') }}
                onKeyDown={(e) => e.key === 'Enter' && handleExtract()}
                className="flex-1"
                disabled={loading}
              />
              <Button onClick={handleExtract} disabled={loading || !url.trim()}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Extracting...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    Extract
                  </>
                )}
              </Button>
            </div>
            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}
          </div>

          <div className="text-xs text-slate-400">
            Supported formats: facebook.com/watch, facebook.com/reel, fb.watch, facebook.com/*/videos/*
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {hasResult && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <CardTitle className="text-lg">Transcript Result</CardTitle>
                <Badge variant="secondary" className="text-xs">
                  {transcript.length} lines
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <CheckCircle2 className="h-4 w-4 mr-1 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4 mr-1" />
                  )}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDownload('txt')}>
                  <Download className="h-4 w-4 mr-1" />
                  TXT
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDownload('srt')}>
                  <Download className="h-4 w-4 mr-1" />
                  SRT
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDownload('vtt')}>
                  <Download className="h-4 w-4 mr-1" />
                  VTT
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea
              readOnly
              className="min-h-[300px] font-mono text-sm"
              value={rawText || transcript.map((l) => `[${l.timestamp}] ${l.text}`).join('\n')}
            />
          </CardContent>
        </Card>
      )}

      {/* How It Works */}
      <Card className="bg-slate-50 dark:bg-slate-900 border-dashed">
        <CardContent className="py-6">
          <h3 className="font-semibold text-sm mb-3 text-slate-700 dark:text-slate-300">How It Works</h3>
          <ol className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-xs font-bold text-blue-700 dark:text-blue-300">1</span>
              Paste the Facebook video URL
            </li>
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-xs font-bold text-blue-700 dark:text-blue-300">2</span>
              Our AI extracts native captions or processes audio via Whisper
            </li>
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-xs font-bold text-blue-700 dark:text-blue-300">3</span>
              Download as TXT, SRT, or VTT — or copy to clipboard
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}
