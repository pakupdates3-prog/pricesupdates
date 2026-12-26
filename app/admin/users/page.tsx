'use client'

import * as React from 'react'
import {
  UserCog,
  Plus,
  Shield,
  ShieldAlert,
  CheckCircle,
  XCircle,
  Mail,
  Lock,
  User as UserIcon,
  Trash2,
  Edit,
  Loader2,
  RefreshCw,
  Sparkles,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'

interface UserItem {
  id: string
  name: string
  email: string
  role: 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR' | 'AUTHOR' | 'VIEWER'
  isActive: boolean
  lastLogin?: string | null
  createdAt: string
  _count?: {
    posts: number
  }
}

const ROLE_DEFINITIONS = [
  {
    value: 'ADMIN',
    label: 'Admin',
    description: 'Full administrative access to settings, monetization, users, and all features.',
    badgeClass: 'bg-blue-600 text-white hover:bg-blue-600',
  },
  {
    value: 'EDITOR',
    label: 'Moderator / Editor',
    description: 'Can review, edit, approve, and publish all posts and manage categories.',
    badgeClass: 'bg-emerald-600 text-white hover:bg-emerald-600',
  },
  {
    value: 'AUTHOR',
    label: 'Content Creator',
    description: 'Can write posts, execute competitor price research, and generate AI drafts.',
    badgeClass: 'bg-amber-600 text-white hover:bg-amber-600',
  },
  {
    value: 'VIEWER',
    label: 'Viewer',
    description: 'Read-only access to browse internal drafts and the product directory.',
    badgeClass: 'bg-slate-600 text-white hover:bg-slate-600',
  },
]

export default function AdminUsersPage() {
  const { toast } = useToast()

  const [users, setUsers] = React.useState<UserItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState('')

  // Add User Modal
  const [showAddModal, setShowAddModal] = React.useState(false)
  const [creating, setCreating] = React.useState(false)
  const [newName, setNewName] = React.useState('')
  const [newEmail, setNewEmail] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')
  const [newRole, setNewRole] = React.useState<'ADMIN' | 'EDITOR' | 'AUTHOR' | 'VIEWER'>('AUTHOR')
  const [newIsActive, setNewIsActive] = React.useState(true)

  // Edit User Modal
  const [editingUser, setEditingUser] = React.useState<UserItem | null>(null)
  const [updating, setUpdating] = React.useState(false)
  const [editName, setEditName] = React.useState('')
  const [editRole, setEditRole] = React.useState<'ADMIN' | 'EDITOR' | 'AUTHOR' | 'VIEWER'>('AUTHOR')
  const [editIsActive, setEditIsActive] = React.useState(true)
  const [editPassword, setEditPassword] = React.useState('')

  // Delete User Modal
  const [userToDelete, setUserToDelete] = React.useState<UserItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)
  // Set when the user to delete still owns content and a new owner must be chosen
  const [ownedContent, setOwnedContent] = React.useState<{ total: number; counts: Record<string, number> } | null>(null)
  const [transferToId, setTransferToId] = React.useState('')

  React.useEffect(() => {
    setOwnedContent(null)
    setTransferToId('')
  }, [userToDelete])

  // Bulk edit (administrators are left out, so you cannot lock yourself out)
  const [selected, setSelected] = React.useState<string[]>([])
  const [bulkRole, setBulkRole] = React.useState('')
  const [bulkPassword, setBulkPassword] = React.useState('')
  const [bulkBusy, setBulkBusy] = React.useState(false)

  // Give drafts to the selected accounts, now or on a schedule
  const [assignCount, setAssignCount] = React.useState('100')
  const [perDay, setPerDay] = React.useState('20')
  const [startAt, setStartAt] = React.useState('')
  const [onlyWithImage, setOnlyWithImage] = React.useState(true)
  const [uneven, setUneven] = React.useState(true)

  // Fetch Users
  const fetchUsers = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/users')
      const data = await res.json()
      if (data?.users) {
        setUsers(data.users)
      }
    } catch (err: any) {
      toast({
        title: 'Error Loading Users',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  React.useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  // Handle Create User
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newEmail.trim() || !newPassword.trim()) return

    setCreating(true)
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          password: newPassword,
          role: newRole,
          isActive: newIsActive,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create user')

      toast({
        title: 'User Created',
        description: `Account for ${data.user.name} (${data.user.role}) has been created.`,
        variant: 'success',
      })

      // Reset form
      setNewName('')
      setNewEmail('')
      setNewPassword('')
      setNewRole('AUTHOR')
      setNewIsActive(true)
      setShowAddModal(false)

      fetchUsers()
    } catch (err: any) {
      toast({
        title: 'Creation Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setCreating(false)
    }
  }

  // Handle Edit User
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return

    setUpdating(true)
    try {
      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName,
          role: editRole,
          isActive: editIsActive,
          password: editPassword || undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update user')

      toast({
        title: 'User Updated',
        description: `Settings for ${data.user.name} saved.`,
        variant: 'success',
      })

      setEditingUser(null)
      fetchUsers()
    } catch (err: any) {
      toast({
        title: 'Update Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setUpdating(false)
    }
  }

  // Handle Delete User
  const handleDeleteUser = async () => {
    if (!userToDelete) return

    setDeleting(true)
    try {
      const res = await fetch(`/api/users/${userToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ownedContent ? { transferToUserId: transferToId } : {}),
      })

      const data = await res.json()

      // User still owns content: ask which administrator should take it over
      if (res.status === 409 && data.code === 'HAS_CONTENT') {
        setOwnedContent({ total: data.total, counts: data.counts })
        const firstAdmin = transferCandidates[0]
        setTransferToId(firstAdmin ? firstAdmin.id : '')
        return
      }
      if (!res.ok) throw new Error(data.error || 'Failed to delete user')

      toast({
        title: 'User Deleted',
        description: data.transferred
          ? `Account ${userToDelete.email} removed. ${data.transferred} item(s) moved to ${data.transferredTo}.`
          : `Account ${userToDelete.email} removed.`,
        variant: 'success',
      })

      setUserToDelete(null)
      fetchUsers()
    } catch (err: any) {
      toast({
        title: 'Delete Failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setDeleting(false)
    }
  }

  // Active administrators (other than the one being deleted) who can take over content
  const transferCandidates = users.filter(
    (u) => (u.role === 'ADMIN' || u.role === 'SUPER_ADMIN') && u.isActive && u.id !== userToDelete?.id
  )

  const filteredUsers = users.filter((u) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    )
  })

  const selectable = filteredUsers.filter((u) => u.role !== 'ADMIN' && u.role !== 'SUPER_ADMIN')
  const picked = selectable.filter((u) => selected.includes(u.id))
  const allPicked = selectable.length > 0 && picked.length === selectable.length

  const runBulk = async (label: string, init: RequestInit) => {
    setBulkBusy(true)
    let done = 0
    const failed: string[] = []
    for (const u of picked) {
      try {
        const res = await fetch(`/api/users/${u.id}`, { headers: { 'Content-Type': 'application/json' }, ...init })
        if (res.ok) done++
        else {
          const data = await res.json().catch(() => ({}))
          failed.push(`${u.name}: ${data.code === 'HAS_CONTENT' ? 'has posts, remove it one by one' : data.error || res.status}`)
        }
      } catch (err: any) {
        failed.push(`${u.name}: ${err.message}`)
      }
    }
    toast({
      title: `${label}: ${done} of ${picked.length} done`,
      description: failed.slice(0, 3).join(' | ') || undefined,
      variant: failed.length ? 'destructive' : 'success',
    })
    setSelected([])
    setBulkPassword('')
    setBulkRole('')
    setBulkBusy(false)
    fetchUsers()
  }

  const bulkUpdate = (label: string, body: Record<string, unknown>) =>
    runBulk(label, { method: 'PUT', body: JSON.stringify(body) })

  const bulkRemove = () => {
    if (!window.confirm(`Permanently delete ${picked.length} account(s)? Accounts that own posts are kept. This cannot be undone.`)) return
    runBulk('Remove', { method: 'DELETE', body: '{}' })
  }

  const assignPosts = async (mode: 'assign' | 'schedule') => {
    const what = mode === 'schedule' ? `schedule up to ${assignCount} drafts (${perDay} a day)` : `give up to ${assignCount} drafts`
    if (!window.confirm(`Do you want to ${what} to ${picked.length} account(s)?`)) return
    setBulkBusy(true)
    try {
      const res = await fetch('/api/admin/assign-posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userIds: picked.map((u) => u.id),
          mode,
          count: Number(assignCount),
          perDay,
          startAt: startAt ? new Date(startAt).toISOString() : undefined,
          onlyWithImage,
          uneven,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      toast({
        title: mode === 'schedule' ? 'Posts scheduled' : 'Posts assigned',
        description: `${data.posts} posts, ${data.accounts} account(s)${data.days ? `, over ${data.days} day(s)` : ''}`,
        variant: 'success',
      })
      setSelected([])
      fetchUsers()
    } catch (err: any) {
      toast({ title: 'Not done', description: err.message, variant: 'destructive' })
    } finally {
      setBulkBusy(false)
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
      case 'ADMIN':
        return <Badge className="bg-blue-600 text-white hover:bg-blue-600 text-[10px]">Admin</Badge>
      case 'EDITOR':
        return <Badge className="bg-emerald-600 text-white hover:bg-emerald-600 text-[10px]">Moderator</Badge>
      case 'AUTHOR':
        return <Badge className="bg-amber-600 text-white hover:bg-amber-600 text-[10px]">Content Creator</Badge>
      case 'VIEWER':
      default:
        return <Badge className="bg-slate-600 text-white hover:bg-slate-600 text-[10px]">Viewer</Badge>
    }
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <UserCog className="h-7 w-7 text-blue-500" />
            <span>Users & Access Control</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage user accounts, assign roles (Admin, Moderator, Content Creator, Viewer), and control editorial privileges.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchUsers}
            disabled={loading}
            className="text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white shadow flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add New User</span>
          </Button>
        </div>
      </div>

      {/* User Directory Card */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle className="text-base font-semibold">
                User Accounts ({users.length})
              </CardTitle>
              <CardDescription className="text-xs">
                Role-based privileges determine publishing and administrative access.
              </CardDescription>
            </div>

            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, email or role…"
                className="h-9 w-60 lg:w-72 rounded-md border border-input bg-background pl-8 pr-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {picked.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-y bg-blue-500/5 px-4 py-3">
              <span className="text-xs font-semibold">{picked.length} selected</span>
              <Button size="sm" variant="outline" className="text-xs" disabled={bulkBusy} onClick={() => bulkUpdate('Activate', { isActive: true })}>
                Activate
              </Button>
              <Button size="sm" variant="outline" className="text-xs" disabled={bulkBusy} onClick={() => bulkUpdate('Deactivate', { isActive: false })}>
                Deactivate
              </Button>

              <select
                value={bulkRole}
                onChange={(e) => setBulkRole(e.target.value)}
                disabled={bulkBusy}
                aria-label="New role for selected accounts"
                className="h-9 rounded-md border border-input bg-background px-2 text-xs"
              >
                <option value="">Change role to…</option>
                <option value="EDITOR">Moderator / Editor</option>
                <option value="AUTHOR">Content Creator</option>
                <option value="VIEWER">Viewer</option>
              </select>
              <Button size="sm" variant="outline" className="text-xs" disabled={bulkBusy || !bulkRole} onClick={() => bulkUpdate('Change role', { role: bulkRole })}>
                Apply role
              </Button>

              <input
                type="password"
                autoComplete="new-password"
                value={bulkPassword}
                onChange={(e) => setBulkPassword(e.target.value)}
                disabled={bulkBusy}
                placeholder="New password (min 8)"
                className="h-9 w-48 rounded-md border border-input bg-background px-3 text-xs"
              />
              <Button size="sm" variant="outline" className="text-xs" disabled={bulkBusy || bulkPassword.trim().length < 8} onClick={() => bulkUpdate('Set password', { password: bulkPassword })}>
                Set password
              </Button>

              <Button size="sm" variant="destructive" className="ml-auto text-xs" disabled={bulkBusy} onClick={bulkRemove}>
                {bulkBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Remove'}
              </Button>
            </div>
          )}

          {picked.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3 text-xs">
              <span className="font-semibold">Posts</span>
              <label className="flex items-center gap-1">
                Drafts
                <input type="number" min={1} max={500} value={assignCount} onChange={(e) => setAssignCount(e.target.value)} className="h-9 w-20 rounded-md border border-input bg-background px-2" />
              </label>
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={onlyWithImage} onChange={(e) => setOnlyWithImage(e.target.checked)} />
                Only with image
              </label>
              <Button size="sm" variant="outline" className="text-xs" disabled={bulkBusy} onClick={() => assignPosts('assign')}>
                Assign
              </Button>
              <label className="ml-4 flex items-center gap-1">
                Per day
                <input type="text" inputMode="numeric" placeholder="50,100,200" title="One number, or a different number for each day: 50,100,200" value={perDay} onChange={(e) => setPerDay(e.target.value.replace(/[^0-9, ]/g, ''))} className="h-9 w-28 rounded-md border border-input bg-background px-2" />
              </label>
              <label className="flex items-center gap-1">
                Start
                <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} className="h-9 rounded-md border border-input bg-background px-2" />
              </label>
              <label className="flex items-center gap-1" title="Each account gets a different number of posts each day">
                <input type="checkbox" checked={uneven} onChange={(e) => setUneven(e.target.checked)} />
                Uneven split
              </label>
              <Button size="sm" className="bg-blue-600 text-xs text-white hover:bg-blue-500" disabled={bulkBusy} onClick={() => assignPosts('schedule')}>
                Assign & schedule
              </Button>
            </div>
          )}
          {loading ? (
            <div className="py-16 text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-3" />
              <p className="text-xs text-muted-foreground">Loading user accounts…</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 text-center">
              <UserIcon className="mx-auto h-12 w-12 text-muted-foreground/40 mb-3" />
              <h3 className="text-base font-semibold">No users found</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                {searchQuery
                  ? 'No accounts matched your search keyword.'
                  : 'Click "Add New User" to create administrative or content creator accounts.'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all accounts"
                      checked={allPicked}
                      disabled={bulkBusy || selectable.length === 0}
                      onChange={() => setSelected(allPicked ? [] : selectable.map((u) => u.id))}
                    />
                  </TableHead>
                  <TableHead className="w-[28%]">User & Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Posts Authored</TableHead>
                  <TableHead>Account Status</TableHead>
                  <TableHead>Last Active</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((u) => {
                  const initials = u.name
                    ? u.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2)
                    : u.email.slice(0, 2).toUpperCase()

                  return (
                    <TableRow key={u.id} className="hover:bg-muted/40 transition">
                      <TableCell>
                        {u.role !== 'ADMIN' && u.role !== 'SUPER_ADMIN' && (
                          <input
                            type="checkbox"
                            aria-label={`Select ${u.name}`}
                            checked={selected.includes(u.id)}
                            disabled={bulkBusy}
                            onChange={(e) =>
                              setSelected((prev) => (e.target.checked ? [...prev, u.id] : prev.filter((id) => id !== u.id)))
                            }
                          />
                        )}
                      </TableCell>

                      {/* Name & Email with Avatar Initials */}
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="h-9 w-9 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center font-mono">
                            {initials}
                          </div>
                          <div>
                            <p className="font-semibold text-xs text-foreground">{u.name}</p>
                            <p className="text-[11px] text-muted-foreground font-mono">{u.email}</p>
                          </div>
                        </div>
                      </TableCell>

                      {/* Role Badge */}
                      <TableCell>{getRoleBadge(u.role)}</TableCell>

                      {/* Posts Authored */}
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-mono">
                          {u._count?.posts || 0} posts
                        </span>
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        {u.isActive ? (
                          <span className="inline-flex items-center text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                            <CheckCircle className="h-3.5 w-3.5 mr-1" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-xs text-rose-500 font-medium">
                            <XCircle className="h-3.5 w-3.5 mr-1" /> Inactive
                          </span>
                        )}
                      </TableCell>

                      {/* Last Login */}
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never logged in'}
                      </TableCell>

                      {/* Created Date */}
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Edit Role & Permissions"
                            onClick={() => {
                              setEditingUser(u)
                              setEditName(u.name || '')
                              setEditRole(
                                u.role === 'SUPER_ADMIN' ? 'ADMIN' : (u.role as any)
                              )
                              setEditIsActive(u.isActive)
                              setEditPassword('')
                            }}
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-blue-600 hover:bg-blue-500/10"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            title="Delete User"
                            onClick={() => setUserToDelete(u)}
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-4 w-4 text-rose-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add New User Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center space-x-2">
              <UserIcon className="h-5 w-5 text-blue-500" />
              <span>Create New User Account</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Add a new team member and assign their administrative or editorial privileges.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateUser} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Full Name</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. John Doe"
                className="text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Email Address</Label>
              <Input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="e.g. author@yoursite.com"
                className="text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Initial Password</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="text-xs font-mono"
                required
              />
            </div>

            {/* Role Selection */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Role & Access Level</Label>
              <Select
                value={newRole}
                onValueChange={(val: any) => setNewRole(val)}
              >
                <SelectTrigger className="h-10 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">
                    <div className="space-y-0.5 py-1">
                      <p className="font-semibold text-xs text-blue-600">Admin</p>
                      <p className="text-[10px] text-muted-foreground">Full access to settings, monetization, and system</p>
                    </div>
                  </SelectItem>
                  <SelectItem value="EDITOR">
                    <div className="space-y-0.5 py-1">
                      <p className="font-semibold text-xs text-emerald-600">Moderator / Editor</p>
                      <p className="text-[10px] text-muted-foreground">Review, edit, publish all posts, manage categories</p>
                    </div>
                  </SelectItem>
                  <SelectItem value="AUTHOR">
                    <div className="space-y-0.5 py-1">
                      <p className="font-semibold text-xs text-amber-600">Content Creator</p>
                      <p className="text-[10px] text-muted-foreground">Write posts, run price research, synthesize AI content</p>
                    </div>
                  </SelectItem>
                  <SelectItem value="VIEWER">
                    <div className="space-y-0.5 py-1">
                      <p className="font-semibold text-xs text-slate-500">Viewer</p>
                      <p className="text-[10px] text-muted-foreground">Read-only access to drafts and price data</p>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Active Status */}
            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20">
              <div className="space-y-0.5">
                <Label className="text-xs font-semibold">Account Status</Label>
                <p className="text-[11px] text-muted-foreground">
                  Active users can log into the dashboard immediately.
                </p>
              </div>
              <Switch checked={newIsActive} onCheckedChange={setNewIsActive} />
            </div>

            <DialogFooter className="border-t pt-3 flex justify-between">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddModal(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={creating}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs"
              >
                {creating ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    Creating User…
                  </>
                ) : (
                  'Create User Account'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit User Modal */}
      <Dialog open={editingUser !== null} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center space-x-2">
              <Edit className="h-5 w-5 text-blue-500" />
              <span>Edit User: {editingUser?.email}</span>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleUpdateUser} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Full Name</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Role & Access Level</Label>
              <Select
                value={editRole}
                onValueChange={(val: any) => setEditRole(val)}
              >
                <SelectTrigger className="h-10 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin (Full Control)</SelectItem>
                  <SelectItem value="EDITOR">Moderator / Editor (Publish & Review)</SelectItem>
                  <SelectItem value="AUTHOR">Content Creator (Write & AI Research)</SelectItem>
                  <SelectItem value="VIEWER">Viewer (Read-only)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Reset Password (Optional)</Label>
              <Input
                type="password"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                placeholder="Leave blank to keep existing password"
                className="text-xs font-mono"
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20">
              <div className="space-y-0.5">
                <Label className="text-xs font-semibold">Account Status</Label>
                <p className="text-[11px] text-muted-foreground">
                  Active accounts have login access.
                </p>
              </div>
              <Switch checked={editIsActive} onCheckedChange={setEditIsActive} />
            </div>

            <DialogFooter className="border-t pt-3 flex justify-between">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingUser(null)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={updating}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs"
              >
                {updating ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    Saving Changes…
                  </>
                ) : (
                  'Save User Changes'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete User Modal */}
      <Dialog open={userToDelete !== null} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center space-x-2 text-rose-600">
              <ShieldAlert className="h-5 w-5" />
              <span>Delete User Account?</span>
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed pt-2">
              Are you sure you want to permanently delete:
              <br />
              <strong className="text-foreground text-sm block mt-1">
                {userToDelete?.name} ({userToDelete?.email})
              </strong>
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {ownedContent && (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 space-y-2">
              <p className="text-xs text-amber-900 leading-relaxed">
                This user owns <strong>{ownedContent.total}</strong> item(s) (
                {Object.entries(ownedContent.counts)
                  .filter(([, n]) => n > 0)
                  .map(([k, n]) => `${n} ${k}`)
                  .join(', ')}
                ). Choose an administrator to take them over before deleting.
              </p>
              {transferCandidates.length > 0 ? (
                <Select value={transferToId} onValueChange={setTransferToId}>
                  <SelectTrigger className="h-9 text-xs bg-white">
                    <SelectValue placeholder="Select administrator" />
                  </SelectTrigger>
                  <SelectContent>
                    {transferCandidates.map((a) => (
                      <SelectItem key={a.id} value={a.id} className="text-xs">
                        {a.name} ({a.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-xs text-rose-700">
                  No other active administrator exists. Create one first, then delete this user.
                </p>
              )}
            </div>
          )}
          <DialogFooter className="border-t pt-3 flex justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setUserToDelete(null)}
              disabled={deleting}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteUser}
              disabled={deleting || (ownedContent !== null && !transferToId)}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs"
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Deleting…
                </>
              ) : (
                ownedContent ? 'Transfer & Delete User' : 'Yes, Delete User'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
