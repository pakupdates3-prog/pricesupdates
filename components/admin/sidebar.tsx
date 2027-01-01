'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { Logo, LogoMark } from '@/components/brand/logo'
import {
  LayoutDashboard,
  FileText,
  FilePlus,
  Files,
  FolderTree,
  Tags,
  Image as ImageIcon,
  Sparkles,
  Search,
  RefreshCw,
  Package,
  Building2,
  Link2,
  BarChart3,
  ArrowRightLeft,
  Layers,
  Megaphone,
  Users,
  Mail,
  Palette,
  Menu as MenuIcon,
  Layout,
  Globe,
  Languages,
  DollarSign,
  Clock,
  UserCog,
  Settings,
  ScrollText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  MessageSquare,
  Cpu,
  Smartphone,
  CopyCheck,
  CalendarClock,
  Wrench,
  KeyRound,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface AdminSidebarProps {
  user?: {
    name?: string | null
    email?: string | null
    role?: string | null
  }
}

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  badge?: string
}

interface NavSection {
  title: string
  icon: React.ElementType
  items: NavItem[]
}

const dashboard: NavItem = { label: 'Dashboard', href: '/admin', icon: LayoutDashboard }

const navSections: NavSection[] = [
  {
    title: 'Content',
    icon: FileText,
    items: [
      { label: 'All Posts', href: '/admin/posts', icon: FileText },
      { label: 'New Post', href: '/admin/posts/new', icon: FilePlus },
      { label: 'Pages', href: '/admin/pages', icon: Files },
      { label: 'Categories', href: '/admin/categories', icon: FolderTree },
      { label: 'Tags', href: '/admin/tags', icon: Tags },
      { label: 'Media Library', href: '/admin/media', icon: ImageIcon },
      { label: 'Comments', href: '/admin/comments', icon: MessageSquare },
      { label: 'Internal Links', href: '/admin/internal-links', icon: Link2 },
      { label: 'Duplicate Manager', href: '/admin/duplicates', icon: CopyCheck },
      { label: 'Themes & Templates', href: '/admin/templates', icon: Palette },
      { label: 'Navigation Menus', href: '/admin/menus', icon: MenuIcon },
      { label: 'Widget Areas', href: '/admin/widgets', icon: Layout },
    ],
  },
  {
    title: 'Data Import',
    icon: Layers,
    items: [
      { label: 'Import by Category', href: '/admin/data-import', icon: Layers },
      { label: 'Data Scraper', href: '/admin/data-scraper', icon: Layers },
      { label: 'Comparisons', href: '/admin/comparisons', icon: ArrowRightLeft },
      { label: 'Repair Posts', href: '/admin/draft-repair', icon: Wrench },
      { label: 'Mobile Specs Importer', href: '/admin/specs-importer', icon: Smartphone },
      { label: 'AI Content Generator', href: '/admin/ai-generator', icon: Sparkles },
    ],
  },
  {
    title: 'Prices',
    icon: DollarSign,
    items: [
      { label: 'Price Updates', href: '/admin/price-updates', icon: RefreshCw },
      { label: 'Competitor Research', href: '/admin/price-research', icon: Search },
      { label: 'Search API Keys', href: '/admin/research-keys', icon: KeyRound },
      { label: 'Trusted Sources', href: '/admin/sources', icon: Link2 },
      { label: 'Products & Variants', href: '/admin/products', icon: Package },
      { label: 'Brands', href: '/admin/brands', icon: Building2 },
      { label: 'Countries', href: '/admin/countries', icon: Globe },
      { label: 'Currencies', href: '/admin/currencies', icon: DollarSign },
      { label: 'Languages', href: '/admin/languages', icon: Languages },
    ],
  },
  {
    title: 'SEO & Earnings',
    icon: BarChart3,
    items: [
      { label: 'SEO Settings', href: '/admin/seo', icon: BarChart3 },
      { label: 'Year Rollover', href: '/admin/settings/year-rollover', icon: CalendarClock },
      { label: 'Permalinks', href: '/admin/settings/permalinks', icon: Link2 },
      { label: 'URL Redirects', href: '/admin/seo/redirects', icon: ArrowRightLeft },
      { label: 'Ads Management', href: '/admin/ads', icon: Megaphone },
      { label: 'Affiliates', href: '/admin/affiliates', icon: Link2 },
      { label: 'Subscribers', href: '/admin/subscribers', icon: Users },
      { label: 'Email Campaigns', href: '/admin/emails', icon: Mail },
    ],
  },
  {
    title: 'Settings',
    icon: Settings,
    items: [
      { label: 'Users & Roles', href: '/admin/users', icon: UserCog },
      { label: 'Site Settings', href: '/admin/settings', icon: Settings },
      { label: 'Scheduled Jobs', href: '/admin/scheduled-jobs', icon: Clock },
      { label: 'Audit Logs', href: '/admin/audit-logs', icon: ScrollText },
      { label: 'Tools Dashboard', href: '/admin/tools', icon: Wrench },
      { label: 'Facebook Transcript', href: '/admin/tools/facebook-transcript', icon: Wrench },
      { label: 'YouTube Transcript', href: '/admin/tools/youtube-transcript', icon: Wrench },
    ],
  },
]

/** pages that are opened from "Import by Category" keep the Data Import group open */
const ALIASES: Record<string, string> = { '/admin/multi-source': '/admin/data-import', '/admin/laptop-import': '/admin/data-import' }

export function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = React.useState(false)

  React.useEffect(() => {
    const saved = localStorage.getItem('admin_sidebar_collapsed')
    if (saved !== null) {
      setCollapsed(saved === 'true')
    }
  }, [])

  const toggleCollapsed = () => {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem('admin_sidebar_collapsed', String(next))
  }

  const current = ALIASES[pathname] || pathname
  // the longest matching link wins, so "/admin/posts/new" does not also light up "All Posts"
  const activeHref = navSections.flatMap((s) => s.items.map((i) => i.href)).filter((h) => current === h || current.startsWith(h + '/')).sort((a, b) => b.length - a.length)[0]
  const activeGroup = navSections.find((s) => s.items.some((i) => i.href === activeHref))?.title || ''
  const [open, setOpen] = React.useState(activeGroup)
  React.useEffect(() => { if (activeGroup) setOpen(activeGroup) }, [activeGroup])

  const linkTo = (item: NavItem, isActive: boolean, nested: boolean) => {
    const Icon = item.icon
    return (
      <Link
        key={item.href}
        href={item.href}
        className={cn(
          'group flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          isActive ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white',
          collapsed ? 'justify-center px-0' : 'space-x-3',
          nested && !collapsed && 'ml-4'
        )}
        title={collapsed ? item.label : undefined}
      >
        <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-white' : 'text-slate-400 group-hover:text-white')} />
        {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
      </Link>
    )
  }

  const userInitials = user?.name
    ? user.name.slice(0, 2).toUpperCase()
    : user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : 'AD'

  return (
    <aside
      className={cn(
        'relative flex flex-col border-r border-slate-800 bg-slate-900 text-slate-100 transition-all duration-300 select-none z-30',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800">
        <Link href="/admin" className="flex items-center space-x-3 overflow-hidden">
          {collapsed ? (
            <LogoMark size={40} />
          ) : (
            <Logo size={40} variant="dark" textClassName="text-base" tagline="CMS & Intelligence" />
          )}
        </Link>
        <button
          onClick={toggleCollapsed}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Nav List: the dashboard and five groups that open one at a time */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
        {linkTo(dashboard, pathname === '/admin', false)}
        {navSections.map((section) => {
          const GroupIcon = section.icon
          const isOpen = open === section.title
          return (
            <div key={section.title} className="space-y-1">
              <button
                type="button"
                aria-expanded={isOpen}
                title={collapsed ? section.title : undefined}
                onClick={() => {
                  if (collapsed) { toggleCollapsed(); setOpen(section.title) } else setOpen(isOpen ? '' : section.title)
                }}
                className={cn(
                  'flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-slate-800 hover:text-white',
                  activeGroup === section.title ? 'text-white' : 'text-slate-300',
                  collapsed ? 'justify-center px-0' : 'space-x-3'
                )}
              >
                <GroupIcon className="h-5 w-5 shrink-0 text-slate-400" />
                {!collapsed && <span className="flex-1 truncate text-left">{section.title}</span>}
                {!collapsed && <ChevronRight className={cn('h-4 w-4 text-slate-500 transition-transform', isOpen && 'rotate-90')} />}
              </button>
              {isOpen && !collapsed && section.items.map((item) => linkTo(item, item.href === activeHref, true))}
            </div>
          )
        })}
      </div>

      {/* User Footer */}
      <div className="border-t border-slate-800 p-3">
        <div
          className={cn(
            'flex items-center rounded-xl bg-slate-800/60 p-2.5',
            collapsed ? 'justify-center' : 'justify-between space-x-3'
          )}
        >
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 font-semibold text-xs text-white">
              {userInitials}
            </div>
            {!collapsed && (
              <div className="flex flex-col truncate">
                <span className="text-xs font-medium text-white truncate">
                  {user?.name || user?.email || 'Admin'}
                </span>
                <span className="flex items-center text-[10px] text-emerald-400">
                  <ShieldCheck className="h-3 w-3 mr-1 inline" />
                  {user?.role || 'ADMIN'}
                </span>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-rose-400 transition"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
