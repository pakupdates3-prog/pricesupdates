'use client'

import * as React from 'react'
import {
  FolderTree,
  Plus,
  Edit2,
  Trash2,
  Folder,
  Layers,
  ChevronDown,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  Search,
  Check,
  X,
  ExternalLink,
  Sparkles,
  CalendarClock,
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import { createSlug } from '@/lib/utils'

export default function AdminCategoriesPage() {
  const { toast } = useToast()
  const [categories, setCategories] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState('')

  // Expanded Parent Categories State (Set of category IDs)
  const [expandedParents, setExpandedParents] = React.useState<Set<string>>(new Set())

  // New Category Form State
  const [name, setName] = React.useState('')
  const [slug, setSlug] = React.useState('')
  const [parentId, setParentId] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [icon, setIcon] = React.useState('')
  const [creating, setCreating] = React.useState(false)

  // Edit Category Modal State
  const [editingCategory, setEditingCategory] = React.useState<any | null>(null)
  const [editName, setEditName] = React.useState('')
  const [editSlug, setEditSlug] = React.useState('')
  const [editParentId, setEditParentId] = React.useState('')
  const [editDescription, setEditDescription] = React.useState('')
  const [editIcon, setEditIcon] = React.useState('')
  const [updating, setUpdating] = React.useState(false)

  // Reorder loading state
  const [reorderingId, setReorderingId] = React.useState<string | null>(null)

  const loadCategories = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/categories')
      const data = await res.json()
      if (data?.categories) {
        setCategories(data.categories)
      }
    } catch (err) {
      console.error(err)
      toast({ title: 'Error', description: 'Failed to load categories', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadCategories()
  }, [])

  // Toggle Parent Expansion
  const toggleParent = (id: string) => {
    setExpandedParents((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  // Expand / Collapse All
  const toggleExpandAll = () => {
    const parentCats = categories.filter((c) => !c.parentId)
    if (expandedParents.size === parentCats.length) {
      setExpandedParents(new Set())
    } else {
      setExpandedParents(new Set(parentCats.map((c) => c.id)))
    }
  }

  // Create Category
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setCreating(true)
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim() || createSlug(name),
          parentId: parentId || null,
          description: description.trim(),
          icon: icon.trim() || null,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create category')

      toast({ title: 'Category Created', description: `Added "${name}".`, variant: 'success' })
      setName('')
      setSlug('')
      setParentId('')
      setDescription('')
      setIcon('')

      // If created under a parent, auto-expand that parent
      if (parentId) {
        setExpandedParents((prev) => new Set(prev).add(parentId))
      }

      loadCategories()
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    } finally {
      setCreating(false)
    }
  }

  // Open Edit Modal
  const openEditModal = (cat: any) => {
    setEditingCategory(cat)
    setEditName(cat.name)
    setEditSlug(cat.slug)
    setEditParentId(cat.parentId || '')
    setEditDescription(cat.description || '')
    setEditIcon(cat.icon || '')
  }

  // Save Edit
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingCategory || !editName.trim()) return

    setUpdating(true)
    try {
      const res = await fetch('/api/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingCategory.id,
          name: editName.trim(),
          slug: editSlug.trim() || createSlug(editName),
          parentId: editParentId || null,
          description: editDescription.trim(),
          icon: editIcon.trim() || null,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update category')

      toast({ title: 'Category Updated', description: `Saved changes to "${editName}".`, variant: 'success' })
      setEditingCategory(null)
      loadCategories()
    } catch (err: any) {
      toast({ title: 'Update Failed', description: err.message, variant: 'destructive' })
    } finally {
      setUpdating(false)
    }
  }

  // Delete Category
  const handleDelete = async (id: string, catName: string) => {
    if (!confirm(`Are you sure you want to delete category "${catName}"? Any child sub-categories will be unlinked safely.`)) {
      return
    }

    try {
      const res = await fetch(`/api/categories?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete category')

      toast({ title: 'Category Deleted', description: data.message, variant: 'success' })
      loadCategories()
    } catch (err: any) {
      toast({ title: 'Delete Failed', description: err.message, variant: 'destructive' })
    }
  }

  // Move Category Up / Down
  const handleReorder = async (id: string, direction: 'up' | 'down') => {
    setReorderingId(id)
    try {
      const res = await fetch('/api/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'reorder', direction }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to reorder')

      loadCategories()
    } catch (err: any) {
      toast({ title: 'Reorder Failed', description: err.message, variant: 'destructive' })
    } finally {
      setReorderingId(null)
    }
  }

  // Separate parent and child categories
  const parentCategories = categories.filter((c) => !c.parentId)

  // Map of parentId -> children array
  const childrenMap = React.useMemo(() => {
    const map: Record<string, any[]> = {}
    for (const c of categories) {
      if (c.parentId) {
        if (!map[c.parentId]) map[c.parentId] = []
        map[c.parentId].push(c)
      }
    }
    return map
  }, [categories])

  // Filter parents by search
  const filteredParents = parentCategories.filter((parent) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    const inParent = parent.name.toLowerCase().includes(q) || parent.slug.toLowerCase().includes(q)
    const childList = childrenMap[parent.id] || []
    const inChild = childList.some(
      (c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q)
    )
    return inParent || inChild
  })

  return (
    <div className="space-y-8 p-6 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <FolderTree className="h-7 w-7 text-blue-500" />
            <span>Categories &amp; Taxonomies Manager</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your {categories.length} categories, expand parent groups to reveal sub-categories, reorder, edit, or delete with 1-click.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleExpandAll}
            className="text-xs"
          >
            {expandedParents.size === parentCategories.length ? 'Collapse All' : 'Expand All Sub-Categories'}
          </Button>
          <Button asChild variant="outline" size="sm" className="text-xs">
            <Link href="/admin/settings/year-rollover">
              <CalendarClock className="h-3.5 w-3.5 mr-1 text-primary" />
              <span>Year Rollover SEO</span>
            </Link>
          </Button>
          <Button asChild size="sm" className="bg-primary text-xs font-semibold">
            <a href="/admin/specs-importer" target="_blank" rel="noreferrer">
              Open Specs Importer →
            </a>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ADD CATEGORY FORM (4 cols) */}
        <div className="lg:col-span-4">
          <Card className="shadow-sm sticky top-6">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" />
                <span>Add New Category</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Create a new main category or assign as a sub-category under an existing parent.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="cat-name" className="text-xs font-semibold">
                    Category Name *
                  </Label>
                  <Input
                    id="cat-name"
                    placeholder="e.g. Hostels & Dorms, Refrigerator"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      if (!slug) setSlug(createSlug(e.target.value))
                    }}
                    required
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cat-slug" className="text-xs font-semibold">
                    Slug (URL Key)
                  </Label>
                  <Input
                    id="cat-slug"
                    placeholder="e.g. hostels, refrigerator"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="text-xs font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="parent-cat" className="text-xs font-semibold">
                    Parent Category (Optional)
                  </Label>
                  <select
                    id="parent-cat"
                    value={parentId}
                    onChange={(e) => setParentId(e.target.value)}
                    className="w-full text-xs rounded-md border border-input bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="">— None (Make Top-Level Main Category) —</option>
                    {parentCategories.map((p) => (
                      <option key={p.id} value={p.id}>
                        📁 {p.name}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-muted-foreground">
                    Select a parent if this is a sub-category (like a city or device type).
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cat-icon" className="text-xs font-semibold">
                    Icon / Emoji (Optional)
                  </Label>
                  <Input
                    id="cat-icon"
                    placeholder="e.g. 📱, 💻, 🍽️, 🏨, 🛏️, ⚡"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cat-desc" className="text-xs font-semibold">
                    Description (Optional)
                  </Label>
                  <textarea
                    id="cat-desc"
                    placeholder="Brief description for SEO and directory view..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    className="w-full text-xs rounded-md border border-input bg-background p-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={creating || !name.trim()}
                  className="w-full bg-primary text-primary-foreground font-semibold text-xs"
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  {creating ? 'Creating Category...' : 'Add Category'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* HIERARCHICAL CATEGORY LIST WITH COLLAPSIBLE DROPDOWNS (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search category or sub-category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card text-xs focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              Loading categories taxonomy...
            </div>
          ) : filteredParents.length === 0 ? (
            <div className="p-8 text-center border border-dashed rounded-2xl bg-card text-xs text-muted-foreground">
              No categories matched your search.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredParents.map((parent, pIndex) => {
                const isExpanded = expandedParents.has(parent.id) || Boolean(searchQuery.trim())
                const children = childrenMap[parent.id] || []
                const isFirst = pIndex === 0
                const isLast = pIndex === filteredParents.length - 1

                return (
                  <div
                    key={parent.id}
                    className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm transition-all"
                  >
                    {/* PARENT ROW */}
                    <div className="p-4 flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors">
                      {/* Left: Expander + Name + Info */}
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleParent(parent.id)}
                          className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition shrink-0"
                          title={isExpanded ? 'Collapse Sub-Categories' : 'Expand Sub-Categories'}
                        >
                          {children.length > 0 ? (
                            isExpanded ? (
                              <ChevronDown className="h-4 w-4 text-primary" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            )
                          ) : (
                            <Folder className="h-4 w-4 text-muted-foreground/60" />
                          )}
                        </button>

                        <div
                          className="cursor-pointer select-none min-w-0 flex-1"
                          onClick={() => children.length > 0 && toggleParent(parent.id)}
                        >
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-foreground">
                              {parent.icon ? `${parent.icon} ` : ''}{parent.name}
                            </span>
                            <Badge variant="outline" className="text-[10px] py-0 px-2 font-mono">
                              /categories/{parent.slug}
                            </Badge>
                            {children.length > 0 && (
                              <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-semibold">
                                {children.length} {children.length === 1 ? 'sub-category' : 'sub-categories'}
                              </Badge>
                            )}
                            {parent._count?.posts > 0 && (
                              <span className="text-[11px] text-muted-foreground">
                                • {parent._count.posts} {parent._count.posts === 1 ? 'post' : 'posts'}
                              </span>
                            )}
                          </div>
                          {parent.description && (
                            <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                              {parent.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right: Actions (Up, Down, Edit, Delete, View) */}
                      <div className="flex items-center gap-1 shrink-0">
                        {/* Move Up / Down */}
                        <Button
                          variant="ghost"
                          size="xs"
                          disabled={isFirst || reorderingId === parent.id}
                          onClick={() => handleReorder(parent.id, 'up')}
                          className="h-7 w-7 p-0"
                          title="Move Category Up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          disabled={isLast || reorderingId === parent.id}
                          onClick={() => handleReorder(parent.id, 'down')}
                          className="h-7 w-7 p-0"
                          title="Move Category Down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>

                        {/* Edit Button */}
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => openEditModal(parent)}
                          className="h-7 px-2 text-xs text-blue-600 dark:text-blue-400 hover:bg-blue-500/10"
                          title="Edit Category"
                        >
                          <Edit2 className="h-3 w-3 mr-1" />
                          Edit
                        </Button>

                        {/* Delete Button */}
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => handleDelete(parent.id, parent.name)}
                          className="h-7 px-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                          title="Delete Category"
                        >
                          <Trash2 className="h-3 w-3 mr-1" />
                          Delete
                        </Button>

                        {/* View Frontend Page */}
                        <a
                          href={
                            parent.slug === 'restaurants'
                              ? '/restaurants'
                              : parent.slug === 'hotels'
                              ? '/hotels'
                              : parent.slug === 'hostels'
                              ? '/hostels'
                              : `/categories/${parent.slug}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 text-muted-foreground hover:text-foreground rounded-md hover:bg-muted"
                          title="Open on Frontend"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>

                    {/* COLLAPSIBLE SUB-CATEGORIES DROPDOWN MENU */}
                    {isExpanded && children.length > 0 && (
                      <div className="border-t border-border/60 bg-muted/20 p-3 sm:p-4 space-y-2 animate-in fade-in duration-200">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground px-2 uppercase tracking-wider">
                          <span>Sub-Categories of {parent.name} ({children.length})</span>
                          <span>Click to edit or reorder</span>
                        </div>

                        <div className="divide-y divide-border/40 rounded-xl border border-border/60 bg-card overflow-hidden">
                          {children.map((sub, sIndex) => {
                            const isSubFirst = sIndex === 0
                            const isSubLast = sIndex === children.length - 1

                            return (
                              <div
                                key={sub.id}
                                className="p-2.5 sm:px-4 flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors text-xs"
                              >
                                <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                                  <span className="text-muted-foreground font-mono">↳</span>
                                  <span className="font-semibold text-foreground truncate">
                                    {sub.icon ? `${sub.icon} ` : ''}{sub.name}
                                  </span>
                                  <span className="font-mono text-[10px] text-muted-foreground truncate">
                                    /categories/{sub.slug}
                                  </span>
                                  {sub.children && sub.children.length > 0 && (
                                    <Badge variant="outline" className="text-[9px] py-0 px-1.5">
                                      {sub.children.length} cities/branches
                                    </Badge>
                                  )}
                                  {sub._count?.posts > 0 && (
                                    <Badge variant="secondary" className="text-[9px] py-0 px-1.5 font-mono">
                                      {sub._count.posts} {sub._count.posts === 1 ? 'post' : 'posts'}
                                    </Badge>
                                  )}
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  {/* Sub Reorder Up / Down */}
                                  <button
                                    type="button"
                                    disabled={isSubFirst || reorderingId === sub.id}
                                    onClick={() => handleReorder(sub.id, 'up')}
                                    className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 rounded hover:bg-muted"
                                    title="Move Up"
                                  >
                                    <ArrowUp className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isSubLast || reorderingId === sub.id}
                                    onClick={() => handleReorder(sub.id, 'down')}
                                    className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 rounded hover:bg-muted"
                                    title="Move Down"
                                  >
                                    <ArrowDown className="h-3 w-3" />
                                  </button>

                                  {/* Sub Edit */}
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(sub)}
                                    className="px-2 py-0.5 text-[11px] text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 rounded"
                                    title="Edit Sub-Category"
                                  >
                                    Edit
                                  </button>

                                  {/* Sub Delete */}
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(sub.id, sub.name)}
                                    className="px-2 py-0.5 text-[11px] text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded"
                                    title="Delete Sub-Category"
                                  >
                                    Delete
                                  </button>

                                  {/* Sub View on Frontend */}
                                  <a
                                    href={`/categories/${sub.slug}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1 text-muted-foreground hover:text-foreground rounded hover:bg-muted"
                                    title="Open on Frontend"
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* EDIT CATEGORY MODAL DIALOG */}
      {editingCategory && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setEditingCategory(null)}
        >
          <div
            className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center space-x-2 text-foreground font-bold text-base">
                <Edit2 className="h-4 w-4 text-primary" />
                <span>Edit Category: &quot;{editingCategory.name}&quot;</span>
              </div>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="text-muted-foreground hover:text-foreground text-xs p-1 rounded-md hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <Label htmlFor="edit-name" className="text-xs font-semibold">
                  Category Name *
                </Label>
                <Input
                  id="edit-name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-slug" className="text-xs font-semibold">
                  Slug (URL Key)
                </Label>
                <Input
                  id="edit-slug"
                  value={editSlug}
                  onChange={(e) => setEditSlug(e.target.value)}
                  required
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-parent" className="text-xs font-semibold">
                  Parent Category
                </Label>
                <select
                  id="edit-parent"
                  value={editParentId}
                  onChange={(e) => setEditParentId(e.target.value)}
                  className="w-full text-xs rounded-md border border-input bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="">— None (Make Top-Level Main Category) —</option>
                  {parentCategories
                    .filter((p) => p.id !== editingCategory.id)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        📁 {p.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-icon" className="text-xs font-semibold">
                  Icon / Emoji
                </Label>
                <Input
                  id="edit-icon"
                  value={editIcon}
                  onChange={(e) => setEditIcon(e.target.value)}
                  placeholder="e.g. 📱, 💻, 🍽️"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-desc" className="text-xs font-semibold">
                  Description
                </Label>
                <textarea
                  id="edit-desc"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={3}
                  className="w-full text-xs rounded-md border border-input bg-background p-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingCategory(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={updating || !editName.trim()}
                  className="bg-primary text-primary-foreground font-semibold"
                >
                  {updating ? 'Saving Changes...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
