'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Languages,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  Edit2,
  PauseCircle,
  PlayCircle,
  Globe,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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

interface LanguageItem {
  id: string
  code: string
  name: string
  nativeName: string
  isActive: boolean
  isDefault: boolean
}

export default function AdminLanguagesPage() {
  const [languages, setLanguages] = React.useState<LanguageItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState('')
  const [isAddOpen, setIsAddOpen] = React.useState(false)
  const [isEditOpen, setIsEditOpen] = React.useState(false)
  const [editingLang, setEditingLang] = React.useState<LanguageItem | null>(null)
  const [submitting, setSubmitting] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  // Form states
  const [code, setCode] = React.useState('')
  const [name, setName] = React.useState('')
  const [nativeName, setNativeName] = React.useState('')
  const [isDefault, setIsDefault] = React.useState(false)
  const [isActive, setIsActive] = React.useState(true)

  const fetchLanguages = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/languages')
      const data = await res.json()
      if (data.success && Array.isArray(data.languages)) {
        setLanguages(data.languages)
      }
    } catch (err: any) {
      console.error('Failed to load languages:', err)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchLanguages()
  }, [])

  const filtered = languages.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.code.toLowerCase().includes(search.toLowerCase()) ||
      l.nativeName.toLowerCase().includes(search.toLowerCase())
  )

  const handleOpenAdd = () => {
    setCode('')
    setName('')
    setNativeName('')
    setIsDefault(false)
    setIsActive(true)
    setErrorMsg(null)
    setIsAddOpen(true)
  }

  const handleOpenEdit = (lang: LanguageItem) => {
    setEditingLang(lang)
    setName(lang.name)
    setNativeName(lang.nativeName)
    setIsDefault(lang.isDefault)
    setIsActive(lang.isActive)
    setErrorMsg(null)
    setIsEditOpen(true)
  }

  const handleCreateLanguage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code || !name) {
      setErrorMsg('Language Code and English Name are required.')
      return
    }

    try {
      setSubmitting(true)
      setErrorMsg(null)
      const res = await fetch('/api/admin/languages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          name,
          nativeName: nativeName || name,
          isDefault,
          isActive,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setIsAddOpen(false)
        await fetchLanguages()
      } else {
        setErrorMsg(data.error || 'Failed to create language')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateLanguage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingLang) return

    try {
      setSubmitting(true)
      setErrorMsg(null)
      const res = await fetch('/api/admin/languages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingLang.id,
          name,
          nativeName,
          isDefault,
          isActive,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setIsEditOpen(false)
        await fetchLanguages()
      } else {
        setErrorMsg(data.error || 'Failed to update language')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleActive = async (lang: LanguageItem) => {
    const updatedStatus = !lang.isActive
    // Optimistic UI update
    setLanguages((prev) =>
      prev.map((l) => (l.id === lang.id ? { ...l, isActive: updatedStatus } : l))
    )

    try {
      const res = await fetch('/api/admin/languages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: lang.id,
          isActive: updatedStatus,
        }),
      })
      const data = await res.json()
      if (!data.success) {
        // Rollback
        await fetchLanguages()
      }
    } catch {
      await fetchLanguages()
    }
  }

  const handleDelete = async (lang: LanguageItem) => {
    if (lang.isDefault) {
      alert('The primary default language cannot be removed.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to permanently remove "${lang.name}" (${lang.code})?`
    )
    if (!confirmed) return

    try {
      const res = await fetch(`/api/admin/languages?id=${lang.id}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (data.success) {
        await fetchLanguages()
      } else {
        alert(data.error || 'Could not delete language')
      }
    } catch (err: any) {
      alert(err.message || 'Error deleting language')
    }
  }

  return (
    <div className="space-y-8 p-6 sm:p-8 max-w-6xl mx-auto">
      {/* Top Header & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center space-x-3">
            <Languages className="h-8 w-8 text-blue-500" />
            <span>Global Languages Management</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Add new languages, pause/resume active languages, configure native names, or remove languages.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link href="/admin/countries">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Globe className="h-4 w-4 text-emerald-500" />
              <span>Manage Countries</span>
            </Button>
          </Link>
          <Button onClick={handleOpenAdd} size="sm" className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
            <Plus className="h-4 w-4" />
            <span>Add New Language</span>
          </Button>
        </div>
      </div>

      {/* Search & Stats Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search language name or code..."
            className="pl-9 h-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
            {languages.filter((l) => l.isActive).length} Active
          </Badge>
          <Badge variant="outline" className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30">
            {languages.filter((l) => !l.isActive).length} Paused
          </Badge>
          <Badge variant="outline">
            Total: {languages.length}
          </Badge>
        </div>
      </div>

      {/* Languages Table */}
      <Card className="shadow-sm border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead className="w-20">Code</TableHead>
                <TableHead>Language (English)</TableHead>
                <TableHead>Native Name</TableHead>
                <TableHead>Status (Pause / Resume)</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-500" />
                    <span>Loading language database...</span>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground text-sm">
                    No languages found matching your query.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((l) => (
                  <TableRow key={l.id} className={!l.isActive ? 'bg-muted/20 opacity-80' : ''}>
                    <TableCell className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">
                      {l.code}
                    </TableCell>
                    <TableCell className="font-semibold text-xs text-foreground">
                      {l.name}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {l.nativeName}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={l.isActive}
                          onCheckedChange={() => handleToggleActive(l)}
                          className="scale-90"
                        />
                        {l.isActive ? (
                          <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30">
                            Paused
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {l.isDefault ? (
                        <Badge className="text-[10px] bg-blue-600 hover:bg-blue-700 text-white">
                          Primary Default
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">Standard</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(l)}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Edit Language"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        {!l.isDefault && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(l)}
                            className="h-8 w-8 text-destructive hover:bg-destructive/10"
                            title="Remove Language"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Language Modal Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Plus className="h-5 w-5 text-blue-500" />
              <span>Add New Language</span>
            </DialogTitle>
            <DialogDescription>
              Add a new publishing or target language for content translation and multi-lingual SEO.
            </DialogDescription>
          </DialogHeader>

          {errorMsg && (
            <div className="p-3 text-xs rounded-lg bg-destructive/10 text-destructive border border-destructive/20 flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleCreateLanguage} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="code" className="text-xs">
                  Language Code (ISO 2-char) *
                </Label>
                <Input
                  id="code"
                  placeholder="e.g. ar, ur, ja, ru"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  maxLength={5}
                  className="text-xs font-mono"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs">
                  Language Name (English) *
                </Label>
                <Input
                  id="name"
                  placeholder="e.g. Arabic, Urdu"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="text-xs"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nativeName" className="text-xs">
                Native Name (Local Script)
              </Label>
              <Input
                id="nativeName"
                placeholder="e.g. العربية, اردو, 日本語"
                value={nativeName}
                onChange={(e) => setNativeName(e.target.value)}
                className="text-xs"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <Label className="text-xs font-medium">Active (Publishing Enabled)</Label>
                <p className="text-[11px] text-muted-foreground">
                  Uncheck to pause this language without deleting it.
                </p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <Label className="text-xs font-medium">Set as Primary Default</Label>
                <p className="text-[11px] text-muted-foreground">
                  Primary language used across standard fallback URLs.
                </p>
              </div>
              <Switch checked={isDefault} onCheckedChange={setIsDefault} />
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
                Save Language
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Language Modal Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Edit2 className="h-5 w-5 text-blue-500" />
              <span>Edit Language ({editingLang?.code.toUpperCase()})</span>
            </DialogTitle>
            <DialogDescription>
              Update language name, native script, or status.
            </DialogDescription>
          </DialogHeader>

          {errorMsg && (
            <div className="p-3 text-xs rounded-lg bg-destructive/10 text-destructive border border-destructive/20 flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleUpdateLanguage} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="editName" className="text-xs">
                Language Name (English) *
              </Label>
              <Input
                id="editName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="editNativeName" className="text-xs">
                Native Name (Local Script)
              </Label>
              <Input
                id="editNativeName"
                value={nativeName}
                onChange={(e) => setNativeName(e.target.value)}
                className="text-xs"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <Label className="text-xs font-medium">Status: {isActive ? 'Active' : 'Paused'}</Label>
                <p className="text-[11px] text-muted-foreground">
                  Toggle to pause or resume this language.
                </p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <Label className="text-xs font-medium">Primary Default</Label>
                <p className="text-[11px] text-muted-foreground">
                  Make this the default fallback language.
                </p>
              </div>
              <Switch checked={isDefault} onCheckedChange={setIsDefault} />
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
                Update Language
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
