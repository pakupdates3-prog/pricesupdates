'use client'

import * as React from 'react'
import Link from 'next/link'
import { Link2, Save, ArrowLeft, CheckCircle2, Info, Globe, Shield, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { Badge } from '@/components/ui/badge'

const PRESET_STRUCTURES = [
  {
    id: 'category-postname',
    name: 'Category & Post Name (Recommended for SEO)',
    structure: '/%category%/%postname%/',
    example: 'https://yoursite.com/mobile-phones/samsung-galaxy-s26/',
    description: 'Best for categorizing price guides. Shows category hierarchy and product keyword.',
  },
  {
    id: 'postname',
    name: 'Post Name',
    structure: '/%postname%/',
    example: 'https://yoursite.com/samsung-galaxy-s26/',
    description: 'Clean, modern, and short. Highest click-through rate in search results.',
  },
  {
    id: 'standard-posts',
    name: 'Standard Posts Directory',
    structure: '/posts/%postname%/',
    example: 'https://yoursite.com/posts/samsung-galaxy-s26/',
    description: 'Traditional blog format with /posts/ prefix.',
  },
  {
    id: 'prices-category',
    name: 'Prices & Category Hierarchy',
    structure: '/prices/%category%/%postname%/',
    example: 'https://yoursite.com/prices/mobile-phones/samsung-galaxy-s26/',
    description: 'Specialized for price intelligence platforms.',
  },
]

export default function PermalinksSettingsPage() {
  const { toast } = useToast()

  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [selectedStructure, setSelectedStructure] = React.useState('/%category%/%postname%/')
  const [customStructure, setCustomStructure] = React.useState('/%category%/%postname%/')
  const [categoryBase, setCategoryBase] = React.useState('category')
  const [tagBase, setTagBase] = React.useState('tag')

  React.useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          const s = data.settings['permalink_structure'] || '/%category%/%postname%/'
          setSelectedStructure(s)
          setCustomStructure(s)
          if (data.settings['category_base']) setCategoryBase(data.settings['category_base'])
          if (data.settings['tag_base']) setTagBase(data.settings['tag_base'])
        }
        setLoading(false)
      })
      .catch((err) => {
        toast({ title: 'Error Loading Settings', description: err.message, variant: 'destructive' })
        setLoading(false)
      })
  }, [toast])

  const handleSelectPreset = (structure: string) => {
    setSelectedStructure(structure)
    setCustomStructure(structure)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          permalink_structure: selectedStructure === 'custom' ? customStructure : selectedStructure,
          category_base: categoryBase.trim() || 'category',
          tag_base: tagBase.trim() || 'tag',
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save settings')

      toast({
        title: 'Permalink Settings Updated',
        description: 'New URL structure has been configured and saved.',
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Save Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8 p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-1">
            <Link href="/admin/settings" className="hover:text-foreground">
              Settings
            </Link>
            <span>/</span>
            <span className="text-foreground">Permalinks</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <Link2 className="h-7 w-7 text-blue-500" />
            <span>Permalink & URL Structure Settings</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Choose how your articles, price guides, and category pages are addressed in search engines and browsers.
          </p>
        </div>

        <Button variant="outline" asChild size="sm">
          <Link href="/admin/settings">
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            Back to System Settings
          </Link>
        </Button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Presets Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Common URL Settings</CardTitle>
            <CardDescription className="text-xs">
              Antigravity provides custom URL routing that automatically resolves posts whether accessed via category prefix, direct slug, or canonical directory.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {PRESET_STRUCTURES.map((preset) => {
              const isSelected = selectedStructure === preset.structure

              return (
                <div
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset.structure)}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-blue-500/5 ring-1 ring-blue-500/30'
                      : 'border-border/70 hover:border-border hover:bg-muted/30'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="permalink"
                          checked={isSelected}
                          onChange={() => handleSelectPreset(preset.structure)}
                          className="text-blue-600 focus:ring-blue-500 h-4 w-4"
                        />
                        <span className="font-semibold text-xs text-foreground">{preset.name}</span>
                      </div>
                      <p className="text-xs text-muted-foreground pl-6">{preset.description}</p>
                    </div>

                    <Badge variant={isSelected ? 'default' : 'secondary'} className="text-[10px] font-mono">
                      {preset.structure}
                    </Badge>
                  </div>

                  <div className="mt-2.5 pl-6 flex items-center space-x-2 text-xs font-mono text-muted-foreground">
                    <Globe className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                    <span className="truncate">{preset.example}</span>
                  </div>
                </div>
              )
            })}

            {/* Custom Structure Option */}
            <div
              onClick={() => setSelectedStructure('custom')}
              className={`p-4 rounded-xl border transition cursor-pointer ${
                selectedStructure === 'custom'
                  ? 'border-blue-500 bg-blue-500/5 ring-1 ring-blue-500/30'
                  : 'border-border/70 hover:border-border hover:bg-muted/30'
              }`}
            >
              <div className="flex items-center space-x-2 mb-2">
                <input
                  type="radio"
                  name="permalink"
                  checked={selectedStructure === 'custom'}
                  onChange={() => setSelectedStructure('custom')}
                  className="text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
                <span className="font-semibold text-xs text-foreground">Custom Structure</span>
              </div>

              <div className="pl-6 space-y-2">
                <Input
                  value={customStructure}
                  onChange={(e) => {
                    setCustomStructure(e.target.value)
                    setSelectedStructure('custom')
                  }}
                  placeholder="/%category%/%postname%/"
                  className="font-mono text-xs h-9"
                />
                <p className="text-[11px] text-muted-foreground">
                  Available tags: <code className="bg-muted px-1 py-0.5 rounded">%postname%</code>,{' '}
                  <code className="bg-muted px-1 py-0.5 rounded">%category%</code>,{' '}
                  <code className="bg-muted px-1 py-0.5 rounded">%id%</code>,{' '}
                  <code className="bg-muted px-1 py-0.5 rounded">%year%</code>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Optional Bases Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Optional URL Taxonomies</CardTitle>
            <CardDescription className="text-xs">
              If you like, you can enter custom prefixes for your category and tag URLs here.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Category Base</Label>
              <Input
                value={categoryBase}
                onChange={(e) => setCategoryBase(e.target.value)}
                placeholder="category"
                className="font-mono text-xs"
              />
              <span className="text-[10px] text-muted-foreground">Example: /category/mobile-phones/</span>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Tag Base</Label>
              <Input
                value={tagBase}
                onChange={(e) => setTagBase(e.target.value)}
                placeholder="tag"
                className="font-mono text-xs"
              />
              <span className="text-[10px] text-muted-foreground">Example: /tag/5g-phones/</span>
            </div>
          </CardContent>
        </Card>

        {/* Notice Info Box */}
        <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-500/5 text-xs text-muted-foreground flex items-start space-x-3">
          <Info className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
          <p className="leading-relaxed">
            <strong>Automatic Reverse Routing:</strong> Regardless of your chosen default permalink structure, existing links and bookmarked articles are automatically routed so your visitors never encounter 404 errors. Individual article slugs can also be customized directly in the post editor.
          </p>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={saving || loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
          >
            {saving ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Saving Changes…
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
