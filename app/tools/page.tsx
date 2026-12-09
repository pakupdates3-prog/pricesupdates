import type { Metadata } from 'next'
import Link from 'next/link'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import {
  Youtube,
  Facebook,
  Sparkles,
  ArrowRight,
  Clock,
  FileText,
  CheckCircle2,
  Zap,
  Globe2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Free Online Video Transcription Tools | YouTube & Facebook Transcripts',
  description:
    'Free online video transcription tools. Extract timestamped transcripts, AI summaries, and SRT subtitles from YouTube and Facebook videos in seconds.',
  alternates: {
    canonical: '/tools',
  },
}

const TOOLS_LIST = [
  {
    title: 'YouTube Transcript Generator',
    description:
      'Extract timestamped transcripts and AI summaries from any YouTube video, Short, or playlist. Export in TXT, SRT, or VTT.',
    href: '/tools/youtube-transcript',
    icon: Youtube,
    badge: 'Popular',
    color: 'from-red-600 to-red-700',
    borderColor: 'hover:border-red-500/50',
    features: ['Videos, Shorts & Playlists', 'Timestamped dialogue', 'SRT / VTT / TXT export', 'AI Bullet Summaries'],
  },
  {
    title: 'Facebook Transcript Generator',
    description:
      'Transcribe public Facebook videos, Reels, Watch clips, and completed Live broadcast replays with AI speech recognition.',
    href: '/tools/facebook-transcript',
    icon: Facebook,
    badge: 'Free AI',
    color: 'from-blue-600 to-blue-700',
    borderColor: 'hover:border-blue-500/50',
    features: ['Videos, Reels & Live Replays', 'Whisper AI fallback', 'SRT / VTT / TXT export', 'No account required'],
  },
]

export default function ToolsHubPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <FrontendHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <div className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background py-12 md:py-20">
          <div className="container mx-auto max-w-5xl px-4 space-y-4 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Free Online Utilities</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
              Video Transcription Tools
            </h1>

            <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
              Fast, accurate, and completely free online video-to-text converters. Extract spoken words, download subtitle
              files, and generate automated summaries directly in your browser.
            </p>
          </div>
        </div>

        {/* Tools Grid */}
        <div className="container mx-auto max-w-5xl px-4 py-12 md:py-16 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {TOOLS_LIST.map((tool) => {
              const Icon = tool.icon
              return (
                <Link key={tool.href} href={tool.href} className="group block">
                  <Card
                    className={`h-full transition-all duration-200 border-2 hover:shadow-xl ${tool.borderColor} cursor-pointer bg-card overflow-hidden`}
                  >
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between mb-3">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tool.color} text-white shadow-md`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {tool.badge}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">
                        {tool.title}
                      </CardTitle>
                      <CardDescription className="text-sm leading-relaxed pt-1">
                        {tool.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="grid grid-cols-2 gap-2">
                        {tool.features.map((feature) => (
                          <div
                            key={feature}
                            className="flex items-center gap-1.5 text-xs text-muted-foreground"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                            <span className="truncate">{feature}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-border/60 text-sm font-semibold text-primary">
                        <span>Launch Tool</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>

          {/* Value Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6">
            <div className="p-5 rounded-xl border border-border bg-card/60 space-y-2 text-center">
              <Zap className="h-6 w-6 text-amber-500 mx-auto" />
              <h3 className="font-bold text-sm text-foreground">Lightning Fast</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Most videos transcribe in under 5 seconds with instant exports available.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card/60 space-y-2 text-center">
              <FileText className="h-6 w-6 text-emerald-500 mx-auto" />
              <h3 className="font-bold text-sm text-foreground">Multiple Export Formats</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Download formatted SRT subtitle files, WebVTT tracks, or plain TXT text.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card/60 space-y-2 text-center">
              <Globe2 className="h-6 w-6 text-blue-500 mx-auto" />
              <h3 className="font-bold text-sm text-foreground">100+ Languages</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Automatic language detection and multilingual translation support built-in.
              </p>
            </div>
          </div>
        </div>
      </main>

      <FrontendFooter />
    </div>
  )
}
