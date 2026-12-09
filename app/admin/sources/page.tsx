'use client'

import * as React from 'react'
import { Link2, Plus, ShieldCheck, CheckCircle, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'

const INITIAL_SOURCES = [
  { domain: 'samsung.com', name: 'Samsung Official', tier: 'TIER1', notes: 'Primary manufacturer MSRP source' },
  { domain: 'apple.com', name: 'Apple Store', tier: 'TIER1', notes: 'Primary manufacturer MSRP source' },
  { domain: 'amazon.com', name: 'Amazon US', tier: 'TIER1', notes: 'Major authorized retailer' },
  { domain: 'daraz.pk', name: 'Daraz Pakistan (Alibaba)', tier: 'TIER1', notes: 'Leading local e-commerce platform' },
  { domain: 'flipkart.com', name: 'Flipkart India', tier: 'TIER1', notes: 'Major retail marketplace in India' },
  { domain: 'gsmarena.com', name: 'GSMArena', tier: 'TIER2', notes: 'Technical specs & benchmark publication' },
  { domain: 'phonearena.com', name: 'PhoneArena', tier: 'TIER2', notes: 'Benchmark reviews and launch estimates' },
  { domain: 'techradar.com', name: 'TechRadar', tier: 'TIER2', notes: 'Established technology review publication' },
  { domain: 'pricespy.co.uk', name: 'PriceSpy UK', tier: 'TIER2', notes: 'Dedicated price comparison aggregator' },
  { domain: 'whatmobile.com.pk', name: 'WhatMobile Pakistan', tier: 'TIER2', notes: 'Local price index & shop tracker' },
]

export default function AdminSourcesPage() {
  const { toast } = useToast()
  const [sources, setSources] = React.useState(INITIAL_SOURCES)
  const [domain, setDomain] = React.useState('')
  const [name, setName] = React.useState('')
  const [tier, setTier] = React.useState<'TIER1' | 'TIER2' | 'TIER3'>('TIER2')
  const [notes, setNotes] = React.useState('')

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!domain.trim()) return

    setSources([{ domain, name: name || domain, tier, notes }, ...sources])
    toast({
      title: 'Trusted Source Added',
      description: `Domain "${domain}" added to ${tier}.`,
      variant: 'success',
    })
    setDomain('')
    setName('')
    setNotes('')
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <Link2 className="h-7 w-7 text-blue-500" />
          <span>Source Reliability & Verification Tiers</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Define trusted domain tiers. The price research engine weights evidence based on source
          reliability tiers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Add Source Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Add Trusted Source</CardTitle>
            <CardDescription className="text-xs">
              Assign authority tier to prioritize extraction confidence.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Domain</label>
                <Input
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="e.g. bestbuy.com"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Source Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Best Buy Official"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Reliability Tier</label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as any)}
                  className="w-full h-10 px-3 py-2 text-xs bg-background border border-input rounded-md"
                >
                  <option value="TIER1">Tier 1: Official Manufacturer & Primary Retailer</option>
                  <option value="TIER2">Tier 2: Established Tech Press & Price Trackers</option>
                  <option value="TIER3">Tier 3: Smaller Blogs & Community Forums</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Notes</label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Editorial notes…"
                />
              </div>

              <Button type="submit" size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs">
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Add Source
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Source Table */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Whitelisted Sources ({sources.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Domain</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sources.map((s, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-mono text-xs font-semibold">{s.domain}</TableCell>
                      <TableCell className="text-xs">{s.name}</TableCell>
                      <TableCell>
                        <Badge
                          variant={s.tier === 'TIER1' ? 'default' : s.tier === 'TIER2' ? 'info' : 'outline'}
                          className="text-[10px]"
                        >
                          {s.tier}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{s.notes}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
