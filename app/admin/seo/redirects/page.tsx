'use client'

import * as React from 'react'
import { ArrowRightLeft, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'

const INITIAL_REDIRECTS = [
  { fromPath: '/samsung-galaxy-s25', toPath: '/posts/samsung-galaxy-s26-price-in-pakistan', code: 301 },
  { fromPath: '/iphone-16-pro', toPath: '/posts/iphone-17-price-in-uae', code: 301 },
  { fromPath: '/old-laptop-prices', toPath: '/categories/laptops', code: 302 },
]

export default function AdminRedirectsPage() {
  const { toast } = useToast()
  const [redirects, setRedirects] = React.useState(INITIAL_REDIRECTS)
  const [fromPath, setFromPath] = React.useState('')
  const [toPath, setToPath] = React.useState('')
  const [code, setCode] = React.useState(301)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fromPath.trim() || !toPath.trim()) return

    setRedirects([{ fromPath, toPath, code }, ...redirects])
    toast({
      title: 'Redirect Created',
      description: `Redirecting ${fromPath} → ${toPath} (${code})`,
      variant: 'success',
    })
    setFromPath('')
    setToPath('')
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <ArrowRightLeft className="h-7 w-7 text-blue-500" />
          <span>URL Redirects (301 / 302)</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Maintain link equity and prevent 404 errors by mapping deprecated product links to updated
          price guides.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Add Redirect</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">From Path</label>
                <Input
                  value={fromPath}
                  onChange={(e) => setFromPath(e.target.value)}
                  placeholder="/old-product-slug"
                  className="font-mono text-xs"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">To Path</label>
                <Input
                  value={toPath}
                  onChange={(e) => setToPath(e.target.value)}
                  placeholder="/posts/new-price-guide"
                  className="font-mono text-xs"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Status Code</label>
                <select
                  value={code}
                  onChange={(e) => setCode(parseInt(e.target.value, 10))}
                  className="w-full h-10 px-3 py-2 text-xs bg-background border border-input rounded-md"
                >
                  <option value={301}>301 Permanent Redirect (SEO Recommended)</option>
                  <option value={302}>302 Temporary Redirect</option>
                </select>
              </div>

              <Button type="submit" size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs">
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Add Redirect Rule
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="md:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Active Redirect Rules ({redirects.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Incoming Source</TableHead>
                    <TableHead>Target Destination</TableHead>
                    <TableHead className="text-right">Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {redirects.map((r, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-mono text-xs text-rose-600 dark:text-rose-400">
                        {r.fromPath}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                        {r.toPath}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="text-[10px]">
                          HTTP {r.code}
                        </Badge>
                      </TableCell>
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
