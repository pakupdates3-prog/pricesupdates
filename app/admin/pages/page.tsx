import Link from 'next/link'
import prisma from '@/lib/db'
import { Files, Plus, ExternalLink, Edit } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

export const dynamic = 'force-dynamic'

export default async function AdminPagesPage() {
  let pages: any[] = []

  try {
    pages = await prisma.page.findMany({
      orderBy: { createdAt: 'desc' },
      include: { author: { select: { name: true } } },
    })
  } catch (err) {
    console.warn('[AdminPages] Query fallback:', err)
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <Files className="h-7 w-7 text-blue-500" />
            <span>Static Pages</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage legal disclosures, price disclaimer policy, about us, and contact pages.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">All Pages ({pages.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Author</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-xs text-muted-foreground">
                    No pages found.
                  </TableCell>
                </TableRow>
              ) : (
                pages.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-semibold text-xs">{p.title}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      /{p.slug}
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.status === 'PUBLISHED' ? 'success' : 'secondary'} className="text-[10px]">
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {p.author?.name || 'Admin'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="xs" asChild>
                        <Link href={`/${p.slug}`} target="_blank">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
