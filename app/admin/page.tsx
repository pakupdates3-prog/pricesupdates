import Link from 'next/link'
import prisma from '@/lib/db'
import {
  FileText,
  Users,
  Package,
  Search,
  Sparkles,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  Globe,
  Clock,
  Plus,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  let postCount = 0
  let draftCount = 0
  let subscriberCount = 0
  let productCount = 0
  let countryCount = 0
  let researchCount = 0
  let recentPosts: any[] = []
  let recentAuditLogs: any[] = []
  let dbConnected = true

  try {
    const [posts, drafts, subs, prods, countries, research, latestPosts, auditLogs] =
      await Promise.all([
        prisma.post.count({ where: { status: 'PUBLISHED' } }),
        prisma.post.count({ where: { status: 'DRAFT' } }),
        prisma.subscriber.count({ where: { status: 'CONFIRMED' } }),
        prisma.product.count(),
        prisma.country.count({ where: { isActive: true } }),
        prisma.researchJob.count(),
        prisma.post.findMany({
          take: 5,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            createdAt: true,
            author: { select: { name: true } },
          },
        }),
        prisma.auditLog.findMany({
          take: 5,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            action: true,
            entityType: true,
            createdAt: true,
            user: { select: { name: true, email: true } },
          },
        }),
      ])

    postCount = posts
    draftCount = drafts
    subscriberCount = subs
    productCount = prods
    countryCount = countries
    researchCount = research
    recentPosts = latestPosts
    recentAuditLogs = auditLogs
  } catch (err) {
    console.warn('[AdminDashboard] Database query fallback (tables might need migration):', err)
    dbConnected = false
  }

  const statCards = [
    {
      title: 'Published Articles',
      value: postCount,
      sub: `${draftCount} drafts awaiting review`,
      icon: FileText,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      href: '/admin/posts',
    },
    {
      title: 'Active Subscribers',
      value: subscriberCount,
      sub: 'Double opt-in verified',
      icon: Users,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      href: '/admin/subscribers',
    },
    {
      title: 'Catalog Products',
      value: productCount,
      sub: 'Tracked with multi-country variants',
      icon: Package,
      color: 'text-indigo-500',
      bg: 'bg-indigo-500/10',
      href: '/admin/products',
    },
    {
      title: 'Price Research Jobs',
      value: researchCount,
      sub: 'AI & multi-source extractions',
      icon: Search,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      href: '/admin/price-research',
    },
  ]

  return (
    <div className="space-y-8 p-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Overview of global price intelligence, published guides, and publishing workflow.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/price-research">
              <Search className="mr-2 h-4 w-4" />
              Research Product
            </Link>
          </Button>
          <Button size="sm" asChild className="bg-blue-600 hover:bg-blue-700 text-white">
            <Link href="/admin/ai-generator">
              <Sparkles className="mr-2 h-4 w-4" />
              AI Generator
            </Link>
          </Button>
        </div>
      </div>

      {!dbConnected && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-amber-900 dark:text-amber-200 flex items-start space-x-3">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-sm">
            <strong>Database initialization notice:</strong> PostgreSQL database is awaiting migration
            or credentials. Once `npx prisma migrate dev` and `npx prisma db seed` run, live stats will
            populate automatically.
          </div>
        </div>
      )}

      {/* 4-Column Stat Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="hover:border-primary/50 transition duration-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-muted-foreground">{stat.sub}</p>
                  <Link
                    href={stat.href}
                    className="text-xs text-primary font-medium hover:underline inline-flex items-center"
                  >
                    View <ArrowUpRight className="h-3 w-3 ml-0.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Launchpad & Workflow Tiles */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-blue-900/10 via-background to-background border-blue-500/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center space-x-2">
              <Sparkles className="h-4 w-4 text-blue-500" />
              <span>AI Content Engine</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Generate structured, SEO-optimized price guides with source grounding & similarity checks.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button size="sm" asChild className="w-full bg-blue-600 hover:bg-blue-700 text-white">
              <Link href="/admin/ai-generator">Launch Generator</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-900/10 via-background to-background border-purple-500/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-purple-500" />
              <span>Batch Price Updates</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Scan categories across Pakistan, India, UAE, UK, US and detect actual market price changes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button size="sm" variant="outline" asChild className="w-full">
              <Link href="/admin/price-updates">Check Category Prices</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-900/10 via-background to-background border-emerald-500/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center space-x-2">
              <Globe className="h-4 w-4 text-emerald-500" />
              <span>Multi-Country Setup</span>
            </CardTitle>
            <CardDescription className="text-xs">
              {countryCount > 0 ? `${countryCount} active countries configured` : 'Configure target markets & currencies'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button size="sm" variant="outline" asChild className="w-full">
              <Link href="/admin/countries">Manage Countries</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity: Posts & Audit Logs */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Posts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">Recent Posts</CardTitle>
              <CardDescription className="text-xs">Recently created price guides & drafts</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="text-xs">
              <Link href="/admin/posts">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentPosts.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No articles created yet.{' '}
                <Link href="/admin/posts/new" className="text-primary hover:underline font-medium">
                  Create your first post
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recentPosts.map((post) => (
                  <div key={post.id} className="py-3 flex items-center justify-between">
                    <div className="space-y-1">
                      <Link
                        href={`/admin/posts/${post.id}`}
                        className="text-sm font-medium hover:text-primary transition line-clamp-1"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        by {post.author?.name || 'Admin'} •{' '}
                        {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={post.status === 'PUBLISHED' ? 'success' : 'secondary'}>
                      {post.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Audit Trail */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">Audit Logs</CardTitle>
              <CardDescription className="text-xs">Recent security and editorial activity</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="text-xs">
              <Link href="/admin/audit-logs">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentAuditLogs.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No recent activity recorded.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recentAuditLogs.map((log) => (
                  <div key={log.id} className="py-3 flex items-center justify-between text-xs">
                    <div className="space-y-0.5">
                      <p className="font-medium text-foreground">
                        {log.action} <span className="text-muted-foreground">({log.entityType})</span>
                      </p>
                      <p className="text-muted-foreground">
                        by {log.user?.name || log.user?.email || 'System'}
                      </p>
                    </div>
                    <span className="text-muted-foreground">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
