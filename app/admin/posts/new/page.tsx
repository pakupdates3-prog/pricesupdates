'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Eye, Globe, Sparkles, Check, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TiptapEditor } from '@/components/editor/tiptap-editor'
import { useToast } from '@/components/ui/use-toast'
import { createSlug } from '@/lib/utils'
import { ThumbnailUploader } from '@/components/admin/thumbnail-uploader'

export default function NewPostPage() {
  const router = useRouter()
  const { toast } = useToast()

  const [title, setTitle] = React.useState('')
  const [slug, setSlug] = React.useState('')
  const [slugModified, setSlugModified] = React.useState(false)
  const [content, setContent] = React.useState('')
  const [excerpt, setExcerpt] = React.useState('')
  const [status, setStatus] = React.useState<'DRAFT' | 'PUBLISHED'>('DRAFT')
  const [saving, setSaving] = React.useState(false)
  const [featuredImage, setFeaturedImage] = React.useState<{ id: string; url: string } | null>(null)

  // SEO State
  const [focusKeyword, setFocusKeyword] = React.useState('')
  const [seoTitle, setSeoTitle] = React.useState('')
  const [metaDescription, setMetaDescription] = React.useState('')
  const [canonicalUrl, setCanonicalUrl] = React.useState('')
  const [robotsIndex, setRobotsIndex] = React.useState(true)
  const [robotsFollow, setRobotsFollow] = React.useState(true)
  const [schemaType, setSchemaType] = React.useState('Article')

  // Available categories
  const [categories, setCategories] = React.useState<any[]>([])
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([])

  React.useEffect(() => {
    // Fetch categories for selector
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (data?.categories) setCategories(data.categories)
      })
      .catch(() => {})
  }, [])

  // Auto-slug sync
  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!slugModified) {
      setSlug(createSlug(val))
    }
    if (!seoTitle) {
      setSeoTitle(val)
    }
  }

  const handleSave = async (publishStatus: 'DRAFT' | 'PUBLISHED') => {
    if (!title.trim()) {
      toast({
        title: 'Title Required',
        description: 'Please provide a title for your article before saving.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug: slug || createSlug(title),
          content,
          excerpt,
          status: publishStatus,
          featuredImageId: featuredImage?.id || null,
          categoryIds: selectedCategories,
          seo: {
            seoTitle: seoTitle || title,
            metaDescription: metaDescription || excerpt,
            focusKeyword,
            canonicalUrl,
            robotsIndex,
            robotsFollow,
            schemaType,
          },
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to save post')
      }

      toast({
        title: publishStatus === 'PUBLISHED' ? 'Post Published' : 'Draft Saved',
        description: `Successfully ${publishStatus === 'PUBLISHED' ? 'published' : 'saved'} "${title}".`,
        variant: 'success',
      })

      router.push('/admin/posts')
      router.refresh()
    } catch (err: any) {
      toast({
        title: 'Error Saving Post',
        description: err.message,
        variant: 'destructive',
      })
      setSaving(false)
    }
  }

  const effectiveSeoTitle = seoTitle || title || 'Post Title'
  const effectiveMetaDesc =
    metaDescription || excerpt || 'Enter meta description or excerpt to display Google preview snippet…'

  return (
    <div className="space-y-6 p-8 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="xs" asChild>
            <Link href="/admin/posts">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Add New Post</h1>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => handleSave('DRAFT')}
          >
            <Save className="h-3.5 w-3.5 mr-1.5" />
            Save Draft
          </Button>

          <Button
            size="sm"
            disabled={saving}
            onClick={() => handleSave('PUBLISHED')}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Check className="h-3.5 w-3.5 mr-1.5" />
            Publish
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Post Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-semibold">
              Article Title
            </Label>
            <Input
              id="title"
              placeholder="e.g. Samsung Galaxy S26 Price in Pakistan & Full Specs"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="text-base font-medium h-12"
            />
          </div>

          {/* Permalinks / Slug */}
          <div className="p-3 rounded-lg border bg-muted/30 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-1.5 text-muted-foreground flex-1 min-w-[240px]">
                <span className="font-semibold text-foreground">Permalink:</span>
                <span className="font-mono text-muted-foreground">/posts/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlug(e.target.value)
                    setSlugModified(true)
                  }}
                  className="font-mono bg-background border border-input rounded px-2 py-0.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring flex-1 max-w-sm"
                />
              </div>

              <Link
                href="/admin/settings/permalinks"
                className="text-muted-foreground hover:text-foreground underline text-[11px]"
              >
                Configure URL format
              </Link>
            </div>
            <p className="text-[10px] text-muted-foreground">
              Slug auto-generates from title or can be manually customized.
            </p>
          </div>

          {/* Visual Tiptap Editor */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Content</Label>
            <TiptapEditor value={content} onChange={setContent} />
          </div>

          {/* Excerpt */}
          <div className="space-y-2">
            <Label htmlFor="excerpt" className="text-sm font-semibold">
              Excerpt / Summary
            </Label>
            <Textarea
              id="excerpt"
              rows={3}
              placeholder="Brief 1-2 sentence overview shown in article listings and social previews…"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
            />
          </div>

          {/* WordPress-style SEO Panel */}
          <Card className="border-border">
            <CardHeader className="pb-3 border-b border-border bg-muted/20">
              <CardTitle className="text-base flex items-center space-x-2">
                <Globe className="h-4 w-4 text-blue-500" />
                <span>SEO Settings & Social Meta</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Configure search engine title, meta description, and schema metadata.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-5">
              {/* Google SERP Snippet Preview */}
              <div className="rounded-lg border border-border p-4 bg-background space-y-1">
                <div className="text-[11px] text-muted-foreground font-mono flex items-center space-x-1">
                  <span>https://yourdomain.com</span>
                  <span>›</span>
                  <span>posts</span>
                  <span>›</span>
                  <span className="text-blue-600">{slug || 'post-slug'}</span>
                </div>
                <h4 className="text-blue-600 dark:text-blue-400 font-medium text-base hover:underline cursor-pointer line-clamp-1">
                  {effectiveSeoTitle}
                </h4>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {effectiveMetaDesc}
                </p>
              </div>

              {/* Focus Keyword */}
              <div className="space-y-1.5">
                <Label htmlFor="focusKeyword" className="text-xs font-semibold">
                  Focus Keyword
                </Label>
                <Input
                  id="focusKeyword"
                  placeholder="e.g. samsung galaxy s26 price in pakistan"
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                />
              </div>

              {/* SEO Title */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <Label htmlFor="seoTitle" className="font-semibold">
                    SEO Title
                  </Label>
                  <span
                    className={`text-[10px] ${
                      effectiveSeoTitle.length > 60 ? 'text-amber-500 font-semibold' : 'text-muted-foreground'
                    }`}
                  >
                    {effectiveSeoTitle.length}/60 chars
                  </span>
                </div>
                <Input
                  id="seoTitle"
                  value={seoTitle}
                  placeholder={title || 'Custom SEO Title'}
                  onChange={(e) => setSeoTitle(e.target.value)}
                />
              </div>

              {/* Meta Description */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <Label htmlFor="metaDesc" className="font-semibold">
                    Meta Description
                  </Label>
                  <span
                    className={`text-[10px] ${
                      effectiveMetaDesc.length > 160 ? 'text-amber-500 font-semibold' : 'text-muted-foreground'
                    }`}
                  >
                    {effectiveMetaDesc.length}/160 chars
                  </span>
                </div>
                <Textarea
                  id="metaDesc"
                  rows={2}
                  value={metaDescription}
                  placeholder="Compelling meta description for search engine clicks…"
                  onChange={(e) => setMetaDescription(e.target.value)}
                />
              </div>

              {/* Canonical & Schema */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="canonical" className="text-xs font-semibold">
                    Canonical URL (Optional)
                  </Label>
                  <Input
                    id="canonical"
                    placeholder="https://..."
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="schemaType" className="text-xs font-semibold">
                    Schema Type
                  </Label>
                  <select
                    id="schemaType"
                    value={schemaType}
                    onChange={(e) => setSchemaType(e.target.value)}
                    className="w-full h-10 px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    <option value="Article">Article</option>
                    <option value="Product">Product</option>
                    <option value="Review">Review</option>
                    <option value="FAQPage">FAQPage</option>
                  </select>
                </div>
              </div>

              {/* Robots Toggles */}
              <div className="flex items-center space-x-6 pt-2">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="robotsIndex"
                    checked={robotsIndex}
                    onCheckedChange={setRobotsIndex}
                  />
                  <Label htmlFor="robotsIndex" className="text-xs">
                    Allow Search Indexing (index)
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="robotsFollow"
                    checked={robotsFollow}
                    onCheckedChange={setRobotsFollow}
                  />
                  <Label htmlFor="robotsFollow" className="text-xs">
                    Follow Links (follow)
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Column (1 Col) */}
        <div className="space-y-6">
          {/* Publish Controls Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Publishing Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Status:</span>
                <span className="font-semibold text-foreground uppercase">{status}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Visibility:</span>
                <span className="font-semibold">Public</span>
              </div>
              <div className="pt-2 border-t flex flex-col gap-2">
                <Button
                  onClick={() => handleSave('PUBLISHED')}
                  disabled={saving}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs"
                >
                  Publish Article
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSave('DRAFT')}
                  disabled={saving}
                  className="w-full text-xs"
                >
                  Save as Draft
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Featured Image / Thumbnail Card */}
          <ThumbnailUploader
            value={featuredImage?.id}
            imageUrl={featuredImage?.url}
            altText={title || 'Product Thumbnail'}
            onChange={(asset) => setFeaturedImage(asset)}
          />

          {/* Categories Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {categories.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No categories seeded yet.</p>
                ) : (
                  categories.map((cat) => (
                    <label key={cat.id} className="flex items-center space-x-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCategories([...selectedCategories, cat.id])
                          } else {
                            setSelectedCategories(selectedCategories.filter((id) => id !== cat.id))
                          }
                        }}
                        className="rounded border-input text-blue-600 focus:ring-blue-500"
                      />
                      <span>{cat.name}</span>
                    </label>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
