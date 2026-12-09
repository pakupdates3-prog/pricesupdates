'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  ExternalLink,
  Plus,
  User as UserIcon,
  LogOut,
  ChevronRight,
  Bell,
  AlertTriangle,
  Check,
  ShieldAlert,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface AdminHeaderProps {
  user?: {
    name?: string | null
    email?: string | null
    role?: string | null
  }
}

interface NotificationItem {
  id: string
  title: string
  message: string
  type: string
  isRead: boolean
  entityId?: string
  createdAt: string
}

export function AdminHeader({ user }: AdminHeaderProps) {
  const pathname = usePathname()
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = React.useState(0)

  const fetchNotifications = React.useCallback(async () => {
    try {
      const res = await fetch('/api/notifications')
      const data = await res.json()
      if (res.ok) {
        setNotifications(data.notifications || [])
        setUnreadCount(data.unreadCount || 0)
      }
    } catch {}
  }, [])

  React.useEffect(() => {
    fetchNotifications()
    const timer = setInterval(fetchNotifications, 15000) // Poll every 15s
    return () => clearInterval(timer)
  }, [fetchNotifications])

  const markAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_all_read' }),
      })
      setUnreadCount(0)
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    } catch {}
  }

  const segments = pathname
    .split('/')
    .filter(Boolean)
    .map((seg) => seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()))

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-border bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
        <Link href="/admin" className="hover:text-foreground font-medium transition">
          Admin
        </Link>
        {segments.slice(1).map((seg, idx) => (
          <React.Fragment key={idx}>
            <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
            <span className={idx === segments.length - 2 ? 'text-foreground font-medium' : ''}>
              {seg}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-3">
        {/* Quick visit public website */}
        <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex text-xs">
          <Link href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
            View Site
          </Link>
        </Button>

        {/* Notifications & Duplicate Alerts Bell */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-muted/60 border border-border text-foreground hover:bg-muted transition focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow-xs">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0 shadow-lg">
            <div className="flex items-center justify-between border-b px-4 py-3 bg-muted/30">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs">Notifications &amp; Alerts</span>
                {unreadCount > 0 && (
                  <Badge variant="outline" className="text-[10px] text-rose-600 bg-rose-500/10 border-rose-500/30">
                    {unreadCount} Unread
                  </Badge>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                >
                  <Check className="h-3 w-3" />
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-border/40">
              {notifications.length === 0 ? (
                <div className="py-6 text-center text-xs text-muted-foreground">
                  No notifications yet.
                </div>
              ) : (
                notifications.slice(0, 10).map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 text-xs transition flex items-start gap-2.5 ${
                      !n.isRead ? 'bg-amber-500/5' : 'hover:bg-muted/30'
                    }`}
                  >
                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                      {n.type === 'DUPLICATE_PREVENTED' ? (
                        <ShieldAlert className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <div className="space-y-0.5 flex-1 min-w-0">
                      <p className="font-semibold text-foreground text-[11px] leading-tight truncate">
                        {n.title}
                      </p>
                      <p className="text-muted-foreground text-[10px] line-clamp-2 leading-relaxed">
                        {n.message}
                      </p>
                      <span className="text-[9px] text-muted-foreground/70 block pt-0.5">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t p-2 bg-muted/20 flex items-center justify-between text-xs">
              <Link
                href="/admin/duplicates"
                className="text-xs text-amber-600 dark:text-amber-400 font-semibold hover:underline px-2 py-1 flex items-center gap-1"
              >
                <span>Open Duplicate Manager →</span>
              </Link>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Quick New Post */}
        <Button size="sm" asChild className="bg-blue-600 hover:bg-blue-700 text-white font-medium">
          <Link href="/admin/posts/new">
            <Plus className="mr-1.5 h-4 w-4" />
            New Post
          </Link>
        </Button>

        {/* User Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex h-9 w-9 items-center justify-center rounded-full bg-muted border border-border text-foreground hover:bg-accent transition focus:outline-none focus:ring-2 focus:ring-ring">
              <UserIcon className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.name || 'Administrator'}</p>
                <p className="text-xs leading-none text-muted-foreground truncate">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/admin/settings">Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/admin/users">Profile & Users</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="text-rose-600 focus:text-rose-600 cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
