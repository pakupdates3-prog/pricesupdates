'use client'

import * as React from 'react'
import { Building2, Plus, Search, Globe, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

const DEFAULT_BRANDS = [
  { name: 'Samsung', slug: 'samsung', website: 'https://www.samsung.com', tier: 'TIER1', products: 18 },
  { name: 'Apple', slug: 'apple', website: 'https://www.apple.com', tier: 'TIER1', products: 14 },
  { name: 'Dell', slug: 'dell', website: 'https://www.dell.com', tier: 'TIER1', products: 9 },
  { name: 'HP', slug: 'hp', website: 'https://www.hp.com', tier: 'TIER1', products: 8 },
  { name: 'Lenovo', slug: 'lenovo', website: 'https://www.lenovo.com', tier: 'TIER1', products: 11 },
  { name: 'Xiaomi', slug: 'xiaomi', website: 'https://www.mi.com', tier: 'TIER1', products: 16 },
  { name: 'Sony', slug: 'sony', website: 'https://www.sony.com', tier: 'TIER1', products: 7 },
  { name: 'ASUS', slug: 'asus', website: 'https://www.asus.com', tier: 'TIER1', products: 10 },
  { name: 'Inverex', slug: 'inverex', website: 'https://www.inverex.com.pk', tier: 'TIER1', products: 6 },
  { name: 'Longi Solar', slug: 'longi-solar', website: 'https://www.longi.com', tier: 'TIER1', products: 5 },
]

export default function AdminBrandsPage() {
  const [search, setSearch] = React.useState('')
  const filtered = DEFAULT_BRANDS.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <Building2 className="h-7 w-7 text-blue-500" />
            <span>Brands & Manufacturers</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Catalog brand logos, official domains, and reliability rankings for price extraction.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands…"
            className="pl-9 w-64 text-xs h-9"
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Brand Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Official Website</TableHead>
                <TableHead>Source Tier</TableHead>
                <TableHead className="text-right">Catalog Products</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((b) => (
                <TableRow key={b.slug}>
                  <TableCell className="font-semibold text-xs">{b.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">/{b.slug}</TableCell>
                  <TableCell className="text-xs text-blue-600 dark:text-blue-400 font-mono">
                    <a href={b.website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {b.website.replace('https://', '')}
                    </a>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">
                      {b.tier}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-xs font-mono">{b.products}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
