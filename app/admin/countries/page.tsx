'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Globe,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  Edit2,
  Languages,
  Loader2,
  AlertCircle,
  Filter,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface CountryItem {
  id: string
  code: string
  name: string
  currency: string
  currencySymbol: string
  language: string
  region: string
  flag: string
  isActive: boolean
}

const REGIONS = [
  'All',
  'South Asia',
  'Middle East',
  'North America',
  'Europe',
  'Southeast Asia',
  'Oceania',
  'South America',
  'Africa',
  'Global',
]

export default function AdminCountriesPage() {
  const [countries, setCountries] = React.useState<CountryItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState('')
  const [selectedRegion, setSelectedRegion] = React.useState('All')

  // Modals
  const [isAddOpen, setIsAddOpen] = React.useState(false)
  const [isEditOpen, setIsEditOpen] = React.useState(false)
  const [editingCountry, setEditingCountry] = React.useState<CountryItem | null>(null)
  const [submitting, setSubmitting] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  // Form fields
  const [code, setCode] = React.useState('')
  const [name, setName] = React.useState('')
  const [currency, setCurrency] = React.useState('')
  const [currencySymbol, setCurrencySymbol] = React.useState('')
  const [region, setRegion] = React.useState('Global')
  const [flag, setFlag] = React.useState('🌐')
  const [languageCode, setLanguageCode] = React.useState('en')
  const [isActive, setIsActive] = React.useState(true)

  const fetchCountries = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/countries')
      const data = await res.json()
      if (data.success && Array.isArray(data.countries)) {
        setCountries(data.countries)
      }
    } catch (err: any) {
      console.error('Failed to load countries:', err)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchCountries()
  }, [])

  const filtered = countries.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.currency.toLowerCase().includes(search.toLowerCase()) ||
      c.region.toLowerCase().includes(search.toLowerCase())

    const matchesRegion =
      selectedRegion === 'All' || c.region.toLowerCase() === selectedRegion.toLowerCase()

    return matchesSearch && matchesRegion
  })

  const handleOpenAdd = () => {
    setCode('')
    setName('')
    setCurrency('')
    setCurrencySymbol('')
    setRegion('Global')
    setFlag('🌐')
    setLanguageCode('en')
    setIsActive(true)
    setErrorMsg(null)
    setIsAddOpen(true)
  }

  const handleOpenEdit = (c: CountryItem) => {
    setEditingCountry(c)
    setName(c.name)
    setCurrency(c.currency)
    setCurrencySymbol(c.currencySymbol)
    setRegion(c.region)
    setFlag(c.flag)
    setIsActive(c.isActive)
    setErrorMsg(null)
    setIsEditOpen(true)
  }

  const handleCreateCountry = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code || !name || !currency) {
      setErrorMsg('ISO Code, Country Name, and Currency Code are required.')
      return
    }

    try {
      setSubmitting(true)
      setErrorMsg(null)
      const res = await fetch('/api/admin/countries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.toUpperCase(),
          name,
          currency: currency.toUpperCase(),
          currencySymbol: currencySymbol || '$',
          languageCode,
          region,
          flag: flag || '🌐',
          isActive,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setIsAddOpen(false)
        await fetchCountries()
      } else {
        setErrorMsg(data.error || 'Failed to create country')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateCountry = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingCountry) return

    try {
      setSubmitting(true)
      setErrorMsg(null)
      const res = await fetch('/api/admin/countries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingCountry.id,
          name,
          currency: currency.toUpperCase(),
          currencySymbol,
          isActive,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setIsEditOpen(false)
        await fetchCountries()
      } else {
        setErrorMsg(data.error || 'Failed to update country')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleActive = async (c: CountryItem) => {
    const updatedStatus = !c.isActive
    // Optimistic UI update
    setCountries((prev) =>
      prev.map((item) => (item.id === c.id ? { ...item, isActive: updatedStatus } : item))
    )

    try {
      const res = await fetch('/api/admin/countries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: c.id,
          isActive: updatedStatus,
        }),
      })
      const data = await res.json()
      if (!data.success) {
        await fetchCountries()
      }
    } catch {
      await fetchCountries()
    }
  }

  const handleDelete = async (c: CountryItem) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${c.name} (${c.code})? If price records exist, it will be paused and deactivated.`
    )
    if (!confirmed) return

    try {
      const res = await fetch(`/api/admin/countries?id=${c.id}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (data.success) {
        if (data.deactivated) {
          alert(data.message)
        }
        await fetchCountries()
      } else {
        alert(data.error || 'Could not delete country')
      }
    } catch (err: any) {
      alert(err.message || 'Error deleting country')
    }
  }

  return (
    <div className="space-y-8 p-6 sm:p-8 max-w-6xl mx-auto">
      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center space-x-3">
            <Globe className="h-8 w-8 text-blue-500" />
            <span>Target Countries & Currency Entities</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Add new market countries, pause/resume regions, configure local currencies, or remove countries.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link href="/admin/languages">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Languages className="h-4 w-4 text-purple-500" />
              <span>Manage Languages</span>
            </Button>
          </Link>
          <Button
            onClick={handleOpenAdd}
            size="sm"
            className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Country</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search country, currency, or ISO..."
              className="pl-9 h-9 text-xs"
            />
          </div>

          <Select value={selectedRegion} onValueChange={setSelectedRegion}>
            <SelectTrigger className="h-9 w-40 text-xs">
              <SelectValue placeholder="Filter Region" />
            </SelectTrigger>
            <SelectContent>
              {REGIONS.map((r) => (
                <SelectItem key={r} value={r} className="text-xs">
                  {r === 'All' ? 'All Regions' : r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
          >
            {countries.filter((c) => c.isActive).length} Active
          </Badge>
          <Badge
            variant="outline"
            className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
          >
            {countries.filter((c) => !c.isActive).length} Paused
          </Badge>
          <Badge variant="outline">Total: {countries.length}</Badge>
        </div>
      </div>

      {/* Countries Table */}
      <Card className="shadow-sm border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead className="w-20">ISO</TableHead>
                <TableHead>Country Name</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Language Target</TableHead>
                <TableHead>Status (Pause / Resume)</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-500" />
                    <span>Loading country database...</span>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground text-sm">
                    No countries found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((c) => (
                  <TableRow key={c.id} className={!c.isActive ? 'bg-muted/20 opacity-80' : ''}>
                    <TableCell className="font-mono text-xs font-bold text-muted-foreground">
                      <span className="mr-1.5 text-base inline-block">{c.flag}</span>
                      {c.code}
                    </TableCell>
                    <TableCell className="font-semibold text-xs text-foreground">
                      {c.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[10px] font-bold">
                        {c.currency} ({c.currencySymbol})
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{c.region}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{c.language}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={c.isActive}
                          onCheckedChange={() => handleToggleActive(c)}
                          className="scale-90"
                        />
                        {c.isActive ? (
                          <Badge
                            variant="outline"
                            className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                          >
                            Active
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                          >
                            Paused
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(c)}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Edit Country"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(c)}
                          className="h-8 w-8 text-destructive hover:bg-destructive/10"
                          title="Remove Country"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Country Modal */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Plus className="h-5 w-5 text-blue-500" />
              <span>Add New Target Country</span>
            </DialogTitle>
            <DialogDescription>
              Configure a new country market with localized currency and default language settings.
            </DialogDescription>
          </DialogHeader>

          {errorMsg && (
            <div className="p-3 text-xs rounded-lg bg-destructive/10 text-destructive border border-destructive/20 flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleCreateCountry} className="space-y-4 py-2">
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="code" className="text-xs">
                  ISO Code (2-char) *
                </Label>
                <Input
                  id="code"
                  placeholder="e.g. QA, JP"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  maxLength={3}
                  className="text-xs font-mono"
                  required
                />
              </div>

              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="name" className="text-xs">
                  Country Name *
                </Label>
                <Input
                  id="name"
                  placeholder="e.g. Qatar, Japan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="text-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="currency" className="text-xs">
                  Currency Code *
                </Label>
                <Input
                  id="currency"
                  placeholder="e.g. QAR, JPY"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                  maxLength={4}
                  className="text-xs font-mono"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="currencySymbol" className="text-xs">
                  Symbol
                </Label>
                <Input
                  id="currencySymbol"
                  placeholder="e.g. QR, ¥, $"
                  value={currencySymbol}
                  onChange={(e) => setCurrencySymbol(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="flag" className="text-xs">
                  Flag Emoji
                </Label>
                <Input
                  id="flag"
                  placeholder="e.g. 🇶🇦, 🇯🇵"
                  value={flag}
                  onChange={(e) => setFlag(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="region" className="text-xs">
                  Geographic Region
                </Label>
                <Input
                  id="region"
                  placeholder="e.g. Middle East, East Asia"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="languageCode" className="text-xs">
                  Language Target
                </Label>
                <Input
                  id="languageCode"
                  placeholder="e.g. en, ar, ja"
                  value={languageCode}
                  onChange={(e) => setLanguageCode(e.target.value.toLowerCase())}
                  className="text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <Label className="text-xs font-medium">Active (Market Enabled)</Label>
                <p className="text-[11px] text-muted-foreground">
                  Uncheck to pause/disable this country without deleting historical data.
                </p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsAddOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                ) : (
                  <Plus className="h-4 w-4 mr-1" />
                )}
                Save Country
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Country Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Edit2 className="h-5 w-5 text-blue-500" />
              <span>
                Edit {editingCountry?.name} ({editingCountry?.code})
              </span>
            </DialogTitle>
            <DialogDescription>
              Update country display name, currency symbol, or active status.
            </DialogDescription>
          </DialogHeader>

          {errorMsg && (
            <div className="p-3 text-xs rounded-lg bg-destructive/10 text-destructive border border-destructive/20 flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleUpdateCountry} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="editName" className="text-xs">
                Country Name *
              </Label>
              <Input
                id="editName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="editCurrency" className="text-xs">
                  Currency Code *
                </Label>
                <Input
                  id="editCurrency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                  className="text-xs font-mono"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="editSymbol" className="text-xs">
                  Currency Symbol
                </Label>
                <Input
                  id="editSymbol"
                  value={currencySymbol}
                  onChange={(e) => setCurrencySymbol(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <Label className="text-xs font-medium">
                  Status: {isActive ? 'Active' : 'Paused'}
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Toggle to pause this country or enable it.
                </p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                )}
                Update Country
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
