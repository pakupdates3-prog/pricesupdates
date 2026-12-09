'use client'

import * as React from 'react'
import { Upload, Image as ImageIcon, Trash2, Link as LinkIcon, Loader2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'

interface ThumbnailUploaderProps {
  value?: string | null // media asset ID
  imageUrl?: string | null // media asset URL
  altText?: string
  onChange: (asset: { id: string; url: string } | null) => void
  title?: string
  description?: string
}

export function ThumbnailUploader({
  value,
  imageUrl,
  altText,
  onChange,
  title = 'Featured Thumbnail / Image',
  description = 'Upload official device photo or enter image URL.',
}: ThumbnailUploaderProps) {
  const { toast } = useToast()
  const [currentUrl, setCurrentUrl] = React.useState<string | null>(imageUrl || null)
  const [uploading, setUploading] = React.useState(false)
  const [urlInput, setUrlInput] = React.useState('')
  const [showUrlInput, setShowUrlInput] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (imageUrl !== undefined) {
      setCurrentUrl(imageUrl)
    }
  }, [imageUrl])

  // Direct file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      if (altText) formData.append('altText', altText)

      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to upload image')

      setCurrentUrl(data.asset.url)
      onChange({ id: data.asset.id, url: data.asset.url })

      toast({
        title: 'Image Uploaded',
        description: 'Featured thumbnail successfully uploaded.',
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Upload Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Import from Image URL
  const handleImportUrl = async () => {
    if (!urlInput.trim()) return

    setUploading(true)
    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: urlInput.trim(),
          altText: altText || 'Device Photo',
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to download image from URL')

      setCurrentUrl(data.asset.url)
      onChange({ id: data.asset.id, url: data.asset.url })
      setUrlInput('')
      setShowUrlInput(false)

      toast({
        title: 'Image Imported',
        description: 'Successfully downloaded and saved official device image.',
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Import Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setUploading(false)
    }
  }

  const handleRemove = () => {
    setCurrentUrl(null)
    onChange(null)
    toast({
      title: 'Thumbnail Removed',
      description: 'The featured image has been cleared.',
    })
  }

  return (
    <Card className="overflow-hidden border-border/80">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center justify-between">
          <span>{title}</span>
          {currentUrl && (
            <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
              Image Set
            </span>
          )}
        </CardTitle>
        <CardDescription className="text-xs">{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {currentUrl ? (
          <div className="space-y-3">
            <div className="relative rounded-xl overflow-hidden border border-border bg-muted/30 aspect-video flex items-center justify-center p-2 group">
              <img
                src={currentUrl}
                alt={altText || 'Featured preview'}
                className="max-h-full max-w-full object-contain rounded transition group-hover:scale-105 duration-200"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={handleRemove}
                  className="h-8 text-xs"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                  Remove
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 text-xs bg-white text-black hover:bg-slate-100"
                >
                  <Upload className="h-3.5 w-3.5 mr-1" />
                  Replace
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
              <span className="truncate max-w-[200px]">{currentUrl}</span>
              <button
                type="button"
                onClick={handleRemove}
                className="text-rose-500 hover:underline font-medium"
              >
                Clear
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Drag & Drop / Click Upload Box */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border/80 hover:border-primary/60 rounded-xl p-5 text-center cursor-pointer transition bg-muted/10 hover:bg-muted/20 flex flex-col items-center justify-center space-y-2"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Upload className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">
                  {uploading ? 'Uploading image...' : 'Click or Drop to Upload Image'}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  WebP, PNG, JPG, or SVG (Max 10MB)
                </p>
              </div>
            </div>

            {/* Toggle Image URL Input */}
            <div>
              {!showUrlInput ? (
                <button
                  type="button"
                  onClick={() => setShowUrlInput(true)}
                  className="text-xs text-primary hover:underline flex items-center space-x-1"
                >
                  <LinkIcon className="h-3 w-3 mr-1" />
                  <span>Or import image from official URL / web link</span>
                </button>
              ) : (
                <div className="space-y-2 p-2.5 rounded-lg border bg-muted/20">
                  <Label className="text-[11px]">Image URL (e.g. GSMArena / Official Source)</Label>
                  <div className="flex gap-2">
                    <Input
                      type="url"
                      placeholder="https://.../phone-image.jpg"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      className="text-xs h-8"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleImportUrl}
                      disabled={uploading || !urlInput.trim()}
                      className="h-8 text-xs bg-primary text-primary-foreground shrink-0"
                    >
                      {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Fetch'}
                    </Button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowUrlInput(false)}
                    className="text-[10px] text-muted-foreground hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Hidden Native File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
        />
      </CardContent>
    </Card>
  )
}
