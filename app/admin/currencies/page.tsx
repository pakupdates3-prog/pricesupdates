'use client'

import * as React from 'react'
import { DollarSign, Search, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

const CURRENCIES = [
  { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨', rate: 278.5, primaryCountry: 'Pakistan' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', rate: 83.1, primaryCountry: 'India' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', rate: 3.67, primaryCountry: 'United Arab Emirates' },
  { code: 'USD', name: 'US Dollar', symbol: '$', rate: 1.0, primaryCountry: 'United States' },
  { code: 'GBP', name: 'British Pound', symbol: '£', rate: 0.79, primaryCountry: 'United Kingdom' },
  { code: 'EUR', name: 'Euro', symbol: '€', rate: 0.92, primaryCountry: 'Germany, France, Spain' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', rate: 1.53, primaryCountry: 'Australia' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', rate: 1.36, primaryCountry: 'Canada' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', rate: 32.2, primaryCountry: 'Turkey' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼', rate: 3.75, primaryCountry: 'Saudi Arabia' },
  { code: 'EGP', name: 'Egyptian Pound', symbol: 'E£', rate: 48.9, primaryCountry: 'Egypt' },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', rate: 110.0, primaryCountry: 'Bangladesh' },
  { code: 'LKR', name: 'Sri Lankan Rupee', symbol: 'Rs', rate: 313.0, primaryCountry: 'Sri Lanka' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', rate: 1.34, primaryCountry: 'Singapore' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', rate: 4.71, primaryCountry: 'Malaysia' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', rate: 56.8, primaryCountry: 'Philippines' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', rate: 35.2, primaryCountry: 'Thailand' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', rate: 5.0, primaryCountry: 'Brazil' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', rate: 18.6, primaryCountry: 'South Africa' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', rate: 1550.0, primaryCountry: 'Nigeria' },
]

export default function AdminCurrenciesPage() {
  const [search, setSearch] = React.useState('')
  const filtered = CURRENCIES.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.primaryCountry.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <DollarSign className="h-7 w-7 text-blue-500" />
            <span>Currencies & Exchange Reference</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Maintain actual local currency formatting and reference conversion rates.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search currency or country…"
            className="pl-9 w-64 text-xs h-9"
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Currency Name</TableHead>
                <TableHead>Symbol</TableHead>
                <TableHead>Primary Market</TableHead>
                <TableHead className="text-right">Ref Rate (per USD)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.code}>
                  <TableCell className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                    {c.code}
                  </TableCell>
                  <TableCell className="font-semibold text-xs">{c.name}</TableCell>
                  <TableCell className="font-mono text-sm">{c.symbol}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{c.primaryCountry}</TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold">
                    {c.rate.toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
