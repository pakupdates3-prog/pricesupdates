'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Wrench,
  Facebook,
  Youtube,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export const dynamic = 'force-dynamic'

const tools = [
  {
    title: 'Facebook Transcript',
    description: 'Extract transcripts from Facebook videos, reels, and live streams. Supports native captions and AI-powered speech recognition fallback.',
    href: '/admin/tools/facebook-transcript',
    icon: Facebook,
    badge: 'AI',
    color: 'from-blue-600 to-blue-700',
    features: ['Video & Reel support', 'SRT / VTT / TXT export', 'Multi-language'],
  },
  {
    title: 'YouTube Transcript',
    description: 'Extract transcripts from YouTube videos with timestamps. Download as text, SRT subtitles, or copy to clipboard instantly.',
    href: '/admin/tools/youtube-transcript',
    icon: Youtube,
    badge: 'AI',
    color: 'from-red-600 to-red-700',
    features: ['Timestamped text', 'SRT / VTT / TXT export', '125+ languages'],
  },
]

export default function ToolsDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white shadow-lg">
          <Wrench className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tools</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Utility tools for content extraction, conversion, and more.
          </p>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => {
          const Icon = tool.icon
          return (
            <Link key={tool.href} href={tool.href} className="group">
              <Card className="h-full transition-all duration-200 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${tool.color} text-white shadow-md`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    {tool.badge && (
                      <Badge variant="secondary" className="text-xs">
                        <Sparkles className="h-3 w-3 mr-1" />
                        {tool.badge}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg group-hover:text-blue-600 transition-colors">
                    {tool.title}
                  </CardTitle>
                  <CardDescription className="text-sm">
                    {tool.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {tool.features.map((feature) => (
                      <span
                        key={feature}
                        className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center text-sm font-medium text-blue-600 group-hover:text-blue-700">
                    Open Tool
                    <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Info */}
      <Card className="bg-slate-50 dark:bg-slate-900 border-dashed">
        <CardContent className="py-6">
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
            More tools coming soon — URL shortener, image optimizer, text translator, and more.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
