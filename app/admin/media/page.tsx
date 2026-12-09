'use client'

import * as React from 'react'
import {
  Image as ImageIcon,
  Upload,
  Trash2,
  Search,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  Plus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/use-toast'
import { ThumbnailUploader } from '@/components/admin/thumbnail-uploader'

export default function AdminMediaPage() {
  const { toast } = useToast()
  const [search, setSearch] = React.useState('')
  const [assets, setAssets] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [showUploader, setShowUploader] = React.useState(false)

  const fetchAssets = React.useCallback(() => {
    setLoading(true)
    const url = search ? `/api/media?search=${encodeURIComponent(search)}` : '/api/media'
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (data.assets) setAssets(data.assets)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [search])

  React.useEffect(() => {
    fetchAssets()
  }, [fetchAssets])

  const copyToClipboard = (url: string, id: string) => {
    navigator.clipboard.writeText(window.location.origin + url)
    setCopiedId(id)
    toast({
      title: 'URL Copied',
      description: 'Image link copied to clipboard.',
    })
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-8 p-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center space-x-2">
            <ImageIcon className="h-7 w-7 text-blue-500" />
            <span>Media Library & Assets</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Upload and manage official device photos, banners, and product graphics.
          </p>
        </div>

        <Button
          onClick={() => setShowUploader(!showUploader)}
          className="bg-blue-600 hover:bg-blue-700 text-white"
          size="sm"
        >
          <Upload className="mr-1.5 h-4 w-4" />
          {showUploader ? 'Close Uploader' : 'Upload New Media'}
        </Button>
      </div>

      {/* Upload Box */}
      {showUploader && (
        <div className="max-w-md">
          <ThumbnailUploader
            onChange={(asset) => {
              if (asset) {
                fetchAssets()
                setShowUploader(false)
              }
            }}
            title="Upload Media Asset"
            description="Upload an official device image or import from link."
          />
        </div>
      )}

      {/* Search & Stats Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search media by filename or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>
        <div className="text-xs text-muted-foreground self-start sm:self-auto">
          Total Assets: <strong>{assets.length}</strong>
        </div>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : assets.length === 0 ? (
        <Card className="border-dashed border-2 py-16 text-center">
          <CardContent className="space-y-3">
            <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <h3 className="text-base font-semibold">No Media Assets Found</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Upload official mobile device images or import from GSMArena and authorized links.
            </p>
            <Button
              onClick={() => setShowUploader(true)}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white mt-2"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Upload Now
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="group relative rounded-xl border border-border/80 bg-card overflow-hidden shadow-sm hover:shadow-md transition"
            >
              <div className="aspect-square bg-muted/20 flex items-center justify-center p-2 relative overflow-hidden">
                <img
                  src={asset.url}
                  alt={asset.altText || asset.originalName}
                  className="max-h-full max-w-full object-contain transition group-hover:scale-105 duration-200"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
                  <Button
                    size="icon"
                    variant="secondary"
                    className="h-8 w-8 rounded-full bg-white text-black hover:bg-slate-100 shadow"
                    onClick={() => copyToClipboard(asset.url, asset.id)}
                    title="Copy URL"
                  >
                    {copiedId === asset.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-white text-black hover:bg-slate-100 shadow"
                    title="Open Full Image"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
              <div className="p-2 border-t bg-card text-[11px]">
                <p className="font-semibold text-foreground truncate" title={asset.originalName}>
                  {asset.originalName}
                </p>
                <p className="text-muted-foreground text-[10px]">
                  {(asset.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
