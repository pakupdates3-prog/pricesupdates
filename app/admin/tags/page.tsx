'use client'

import * as React from 'react'
import { Tags, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { createSlug } from '@/lib/utils'

const INITIAL_TAGS = [
  { name: 'Samsung Galaxy', slug: 'samsung-galaxy', count: 12 },
  { name: 'iPhone 17', slug: 'iphone-17', count: 8 },
  { name: 'OLED Monitor', slug: 'oled-monitor', count: 6 },
  { name: 'Solar Inverters', slug: 'solar-inverters', count: 15 },
  { name: 'Gaming PC', slug: 'gaming-pc', count: 11 },
  { name: 'RTX 5090', slug: 'rtx-5090', count: 4 },
  { name: 'Pakistan Price', slug: 'pakistan-price', count: 24 },
  { name: 'Euro Market', slug: 'euro-market', count: 18 },
]

export default function AdminTagsPage() {
  const [tags, setTags] = React.useState(INITIAL_TAGS)
  const [name, setName] = React.useState('')
  const [slug, setSlug] = React.useState('')

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setTags([{ name, slug: slug || createSlug(name), count: 0 }, ...tags])
    setName('')
    setSlug('')
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <Tags className="h-7 w-7 text-blue-500" />
          <span>Content Tags</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Flexible non-hierarchical labels for cross-indexing related models, chipsets, and hardware
          features.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Add New Tag</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Tag Name</label>
                <Input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setSlug(createSlug(e.target.value))
                  }}
                  placeholder="e.g. Snapdragon 8 Gen 4"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Slug</label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="snapdragon-8-gen-4"
                  className="font-mono text-xs"
                />
              </div>

              <Button type="submit" size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs">
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Add Tag
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="md:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">All Tags ({tags.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tag</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead className="text-right">Articles</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tags.map((t) => (
                    <TableRow key={t.slug}>
                      <TableCell className="font-semibold text-xs">{t.name}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">/{t.slug}</TableCell>
                      <TableCell className="text-right text-xs font-mono">{t.count}</TableCell>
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
