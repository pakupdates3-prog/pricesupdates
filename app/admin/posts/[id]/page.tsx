'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Globe, Check, Trash2, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { TiptapEditor } from '@/components/editor/tiptap-editor'
import { useToast } from '@/components/ui/use-toast'
import { createSlug } from '@/lib/utils'
import { ThumbnailUploader } from '@/components/admin/thumbnail-uploader'

export default function EditPostPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { toast } = useToast()

  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)

  const [title, setTitle] = React.useState('')
  const [slug, setSlug] = React.useState('')
  const [content, setContent] = React.useState('')
  const [excerpt, setExcerpt] = React.useState('')
  const [status, setStatus] = React.useState<'DRAFT' | 'PUBLISHED' | 'ARCHIVED'>('DRAFT')
  const [featuredImage, setFeaturedImage] = React.useState<{ id: string; url: string } | null>(null)

  // SEO
  const [focusKeyword, setFocusKeyword] = React.useState('')
  const [seoTitle, setSeoTitle] = React.useState('')
  const [metaDescription, setMetaDescription] = React.useState('')
  const [canonicalUrl, setCanonicalUrl] = React.useState('')
  const [robotsIndex, setRobotsIndex] = React.useState(true)
  const [robotsFollow, setRobotsFollow] = React.useState(true)
  const [schemaType, setSchemaType] = React.useState('Article')

  const [categories, setCategories] = React.useState<any[]>([])
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([])

  React.useEffect(() => {
    Promise.all([
      fetch(`/api/posts/${params.id}`).then((res) => res.json()),
      fetch('/api/categories').then((res) => res.json()).catch(() => ({ categories: [] })),
    ])
      .then(([postData, catData]) => {
        if (postData?.post) {
          const p = postData.post
          setTitle(p.title || '')
          setSlug(p.slug || '')
          setContent(p.content || '')
          setExcerpt(p.excerpt || '')
          setStatus(p.status || 'DRAFT')
          setSelectedCategories(p.categories?.map((c: any) => c.categoryId) || [])

          if (p.featuredImage) {
            setFeaturedImage({ id: p.featuredImage.id, url: p.featuredImage.url })
          } else {
            setFeaturedImage(null)
          }

          if (p.seo) {
            setFocusKeyword(p.seo.focusKeyword || '')
            setSeoTitle(p.seo.seoTitle || '')
            setMetaDescription(p.seo.metaDescription || '')
            setCanonicalUrl(p.seo.canonicalUrl || '')
            setRobotsIndex(p.seo.robotsIndex ?? true)
            setRobotsFollow(p.seo.robotsFollow ?? true)
            setSchemaType(p.seo.schemaType || 'Article')
          }
        }
        if (catData?.categories) {
          setCategories(catData.categories)
        }
        setLoading(false)
      })
      .catch((err) => {
        toast({ title: 'Error Loading Post', description: err.message, variant: 'destructive' })
        setLoading(false)
      })
  }, [params.id])

  const handleUpdate = async (newStatus?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED') => {
    setSaving(true)
    const targetStatus = newStatus || status

    try {
      const res = await fetch(`/api/posts/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug,
          content,
          excerpt,
          status: targetStatus,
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
      if (!res.ok) throw new Error(data.error || 'Failed to update post')

      setStatus(targetStatus)
      toast({
        title: 'Post Updated',
        description: `Changes to "${title}" were saved successfully.`,
        variant: 'success',
      })
      setSaving(false)
    } catch (err: any) {
      toast({ title: 'Update Error', description: err.message, variant: 'destructive' })
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return
    setDeleting(true)

    try {
      const res = await fetch(`/api/posts/${params.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast({ title: 'Post Deleted', description: 'Post has been removed.', variant: 'success' })
      router.push('/admin/posts')
      router.refresh()
    } catch (err: any) {
      toast({ title: 'Delete Failed', description: err.message, variant: 'destructive' })
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-4">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-64 bg-muted rounded animate-pulse" />
      </div>
    )
  }

  return (
    <div className="space-y-6 p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="xs" asChild>
            <Link href="/admin/posts">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight line-clamp-1">Edit: {title}</h1>
        </div>

        <div className="flex items-center space-x-2">
          {status === 'PUBLISHED' && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/posts/${slug}`} target="_blank">
                <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                Preview
              </Link>
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => handleUpdate('DRAFT')}
          >
            <Save className="h-3.5 w-3.5 mr-1.5" />
            Save Draft
          </Button>

          <Button
            size="sm"
            disabled={saving}
            onClick={() => handleUpdate('PUBLISHED')}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Check className="h-3.5 w-3.5 mr-1.5" />
            Update & Publish
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-semibold">
              Article Title
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-base font-medium h-12"
            />
          </div>

          <div className="p-3 rounded-lg border bg-muted/30 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-1.5 text-muted-foreground flex-1 min-w-[240px]">
                <span className="font-semibold text-foreground">Permalink:</span>
                <span className="font-mono text-muted-foreground">/posts/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="font-mono bg-background border border-input rounded px-2 py-0.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring flex-1 max-w-sm"
                />
              </div>

              <div className="flex items-center space-x-3">
                <a
                  href={`/posts/${slug}?preview=true`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-500 font-semibold"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Preview Article</span>
                </a>

                <Link
                  href="/admin/settings/permalinks"
                  className="text-muted-foreground hover:text-foreground underline text-[11px]"
                >
                  Configure URL format
                </Link>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground">
              Direct access link: <code className="font-mono">/posts/{slug}</code> (or <code className="font-mono">/{slug}</code>)
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold">Content</Label>
            <TiptapEditor value={content} onChange={setContent} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="excerpt" className="text-sm font-semibold">
              Excerpt / Summary
            </Label>
            <Textarea
              id="excerpt"
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
            />
          </div>

          {/* SEO Panel */}
          <Card>
            <CardHeader className="pb-3 border-b bg-muted/20">
              <CardTitle className="text-base flex items-center space-x-2">
                <Globe className="h-4 w-4 text-blue-500" />
                <span>SEO Settings & Meta</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="focusKw" className="text-xs font-semibold">
                  Focus Keyword
                </Label>
                <Input
                  id="focusKw"
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <Label htmlFor="seoTitle" className="font-semibold">
                    SEO Title
                  </Label>
                  <span className="text-[10px] text-muted-foreground">{seoTitle.length}/60 chars</span>
                </div>
                <Input
                  id="seoTitle"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <Label htmlFor="metaDesc" className="font-semibold">
                    Meta Description
                  </Label>
                  <span className="text-[10px] text-muted-foreground">{metaDescription.length}/160 chars</span>
                </div>
                <Textarea
                  id="metaDesc"
                  rows={2}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="canonical" className="text-xs font-semibold">
                    Canonical URL
                  </Label>
                  <Input
                    id="canonical"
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
                    className="w-full h-10 px-3 py-2 text-sm bg-background border border-input rounded-md"
                  >
                    <option value="Article">Article</option>
                    <option value="Product">Product</option>
                    <option value="Review">Review</option>
                    <option value="FAQPage">FAQPage</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-6 pt-2">
                <div className="flex items-center space-x-2">
                  <Switch id="robotsIndex" checked={robotsIndex} onCheckedChange={setRobotsIndex} />
                  <Label htmlFor="robotsIndex" className="text-xs">
                    Allow Indexing
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="robotsFollow" checked={robotsFollow} onCheckedChange={setRobotsFollow} />
                  <Label htmlFor="robotsFollow" className="text-xs">
                    Follow Links
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Post Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Status:</span>
                <span className="font-semibold uppercase">{status}</span>
              </div>
              <div className="pt-2 border-t flex flex-col gap-2">
                <Button
                  onClick={() => handleUpdate('PUBLISHED')}
                  disabled={saving}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs"
                >
                  Update & Publish
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleUpdate('DRAFT')}
                  disabled={saving}
                  className="w-full text-xs"
                >
                  Save as Draft
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="w-full text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                  Delete Post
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

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {categories.map((cat) => (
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
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
