'use client'

import * as React from 'react'
import { Menu as MenuIcon, Check, Save, ExternalLink, Globe, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/toaster'

const DEFAULT_MENUS = [
  { name: 'Header Menu', location: 'HEADER', itemsCount: 6, target: 'Primary desktop & tablet navigation' },
  { name: 'Footer Menu', location: 'FOOTER', itemsCount: 4, target: 'Site footer categories & disclosures' },
  { name: 'Sidebar Menu', location: 'SIDEBAR', itemsCount: 6, target: 'Desktop sidebar category index' },
  { name: 'Mobile Menu', location: 'MOBILE', itemsCount: 7, target: 'Slide-out mobile navigation drawer' },
]

export default function AdminMenusPage() {
  const { toast } = useToast()
  const [showBlogInMenu, setShowBlogInMenu] = React.useState(true)
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings?.show_blog_in_menu !== undefined) {
          setShowBlogInMenu(data.settings.show_blog_in_menu !== 'false')
        }
      })
      .catch((err) => console.error('Failed to load menu settings:', err))
      .finally(() => setLoading(false))
  }, [])

  const handleSaveSettings = async () => {
    try {
      setSaving(true)
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          show_blog_in_menu: showBlogInMenu ? 'true' : 'false',
        }),
      })

      if (!res.ok) throw new Error('Failed to save settings')

      toast({
        title: 'Settings Saved',
        description: showBlogInMenu
          ? 'Blog is now visible in the main website header and mobile navigation.'
          : 'Blog is hidden from navigation menus. Search engines can still crawl & index /blog.',
        variant: 'success',
      })
    } catch (err: any) {
      toast({
        title: 'Error Saving Settings',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8 p-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <MenuIcon className="h-7 w-7 text-blue-500" />
          <span>Navigation Menus & Visibility</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Control header, footer, and mobile navigation items, and customize feature visibility.
        </p>
      </div>

      {/* Menu Item Visibility Control */}
      <Card className="border-blue-500/20 bg-blue-50/20 dark:bg-blue-950/10">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base font-semibold flex items-center space-x-2">
                <Sparkles className="h-4 w-4 text-blue-500" />
                <span>Frontend Menu Visibility: Blog Section</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Toggle whether the &quot;Blog&quot; section appears in the website&apos;s header and mobile menu.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="text-xs space-x-1"
            >
              <a href="/blog" target="_blank" rel="noopener noreferrer">
                <span>View Live Blog</span>
                <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4 bg-background">
            <div className="space-y-0.5 pr-4">
              <Label htmlFor="toggle-blog-menu" className="text-sm font-semibold cursor-pointer">
                Show &quot;Blog&quot; in Website Navigation Menu
              </Label>
              <p className="text-xs text-muted-foreground">
                {showBlogInMenu
                  ? 'Blog link is active and displayed in the main header and mobile drawer.'
                  : 'Blog link is hidden from navigation menus. Visitors and search engine bots can still access /blog directly.'}
              </p>
              <div className="mt-2 flex items-center text-[11px] text-emerald-600 dark:text-emerald-400 font-medium space-x-1">
                <Check className="h-3.5 w-3.5" />
                <span>Google & Search Engines will ALWAYS index blog content via sitemap & robots meta tags regardless of this setting.</span>
              </div>
            </div>
            <Switch
              id="toggle-blog-menu"
              checked={showBlogInMenu}
              onCheckedChange={setShowBlogInMenu}
              disabled={loading || saving}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end border-t pt-4">
          <Button
            onClick={handleSaveSettings}
            disabled={loading || saving}
            size="sm"
            className="space-x-1.5"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Menu Preferences'}</span>
          </Button>
        </CardFooter>
      </Card>

      {/* Overview Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Configured Navigation Menus</CardTitle>
          <CardDescription className="text-xs">
            System registered navigation areas across all responsive layouts.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Menu Name</TableHead>
                <TableHead>Location Hook</TableHead>
                <TableHead>Assigned Items</TableHead>
                <TableHead className="text-right">Target Display</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DEFAULT_MENUS.map((m) => (
                <TableRow key={m.location}>
                  <TableCell className="font-semibold text-xs">{m.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {m.location}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs font-mono">{m.itemsCount} links</TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground">{m.target}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
