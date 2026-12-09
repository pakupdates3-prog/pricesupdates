import Link from 'next/link'
import prisma from '@/lib/db'
import { Package, Plus, Search, Tag, DollarSign, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

export const dynamic = 'force-dynamic'

export default async function AdminProductsPage() {
  let products: any[] = []

  try {
    products = await prisma.product.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: {
        brand: true,
        category: true,
        variants: {
          include: {
            prices: {
              include: { country: true, currency: true },
              take: 3,
            },
          },
        },
      },
    })
  } catch (err) {
    console.warn('[AdminProducts] Query fallback:', err)
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <Package className="h-7 w-7 text-blue-500" />
            <span>Product & Variant Database</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Maintain normalized product identities, hardware variants (RAM/Storage/Color), and country-specific
            quotes.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Catalog Directory ({products.length})</CardTitle>
          <CardDescription className="text-xs">
            Products retain distinct identities from their regional pricing feeds.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Variants</TableHead>
                <TableHead className="text-right">Tracked Prices</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-xs text-muted-foreground">
                    No products cataloged yet. Run Price Research or import products to build the catalog.
                  </TableCell>
                </TableRow>
              ) : (
                products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="space-y-0.5">
                        <p className="font-semibold text-xs">{p.name}</p>
                        <p className="text-[11px] text-muted-foreground font-mono">/{p.slug}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {p.brand?.name || 'Generic'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">
                        {p.category?.name || 'Unassigned'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      {p.variants.length} variant{p.variants.length !== 1 ? 's' : ''}
                    </TableCell>
                    <TableCell className="text-right text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {p.variants[0]?.prices?.[0]
                        ? `${p.variants[0].prices[0].currency?.code} ${p.variants[0].prices[0].amount.toLocaleString()}`
                        : 'Pending Scan'}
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
