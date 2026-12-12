'use client'

import * as React from 'react'
import { Layout, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

const WIDGET_AREAS = [
  { slug: 'main-sidebar', name: 'Main Sidebar', location: 'SIDEBAR', widgets: ['Newsletter Widget', 'Recent Price Updates', 'Sidebar Ad'] },
  { slug: 'footer-1', name: 'Footer Column 1', location: 'FOOTER_1', widgets: ['About Pricesupdates Info'] },
  { slug: 'footer-2', name: 'Footer Column 2', location: 'FOOTER_2', widgets: ['Top Categories List'] },
  { slug: 'footer-3', name: 'Footer Column 3', location: 'FOOTER_3', widgets: ['Price Drop Alerts Subscription Box'] },
  { slug: 'before-content', name: 'Before Post Content', location: 'BEFORE_CONTENT', widgets: ['In-Article Leaderboard Ad'] },
  { slug: 'after-content', name: 'After Post Content', location: 'AFTER_CONTENT', widgets: ['Mandatory Price Disclaimer', 'Related Price Guides'] },
]

export default function AdminWidgetsPage() {
  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <Layout className="h-7 w-7 text-blue-500" />
          <span>Widget Areas & Dynamic Sidebars</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage dynamic widget placements across the main sidebar, article callouts, and footer columns.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {WIDGET_AREAS.map((area) => (
          <Card key={area.slug}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">{area.name}</CardTitle>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {area.location}
                </Badge>
              </div>
              <CardDescription className="text-xs font-mono">Hook: {area.slug}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {area.widgets.map((w, idx) => (
                  <div key={idx} className="p-2.5 rounded bg-muted/40 border text-xs flex items-center justify-between">
                    <span className="font-medium">{w}</span>
                    <Badge variant="secondary" className="text-[10px]">
                      Active
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
