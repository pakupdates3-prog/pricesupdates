'use client'

import * as React from 'react'
import { Users, Mail, CheckCircle, Clock, XCircle, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

export default function AdminSubscribersPage() {
  const [subscribers, setSubscribers] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetch('/api/subscribers')
      .then((res) => res.json())
      .then((data) => {
        if (data?.subscribers) setSubscribers(data.subscribers)
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }, [])

  const confirmedCount = subscribers.filter((s) => s.status === 'CONFIRMED').length
  const pendingCount = subscribers.filter((s) => s.status === 'PENDING').length

  const exportCsv = () => {
    const headers = ['Email', 'Name', 'Status', 'Date Joined']
    const rows = subscribers.map((s) => [
      s.email,
      s.name || '',
      s.status,
      new Date(s.createdAt).toISOString(),
    ])
    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers, ...rows].map((e) => e.join(',')).join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', 'subscribers.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <Users className="h-7 w-7 text-blue-500" />
            <span>Subscribers & Audiences</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your audience, double opt-in verification statuses, and export email lists.
          </p>
        </div>

        <Button onClick={exportCsv} variant="outline" size="sm" disabled={subscribers.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Export to CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Total Registered</p>
              <h3 className="text-2xl font-bold mt-1">{subscribers.length}</h3>
            </div>
            <Users className="h-7 w-7 text-blue-500 opacity-80" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Verified (Double Opt-In)</p>
              <h3 className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">
                {confirmedCount}
              </h3>
            </div>
            <CheckCircle className="h-7 w-7 text-emerald-500 opacity-80" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Pending Confirmation</p>
              <h3 className="text-2xl font-bold mt-1 text-amber-600 dark:text-amber-400">
                {pendingCount}
              </h3>
            </div>
            <Clock className="h-7 w-7 text-amber-500 opacity-80" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Subscriber List</CardTitle>
        </CardHeader>
        <CardContent>
          {subscribers.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No subscribers yet. The newsletter widget on the public website collects verified readers.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email Address</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Joined Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscribers.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium text-xs font-mono">{sub.email}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{sub.name || '—'}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          sub.status === 'CONFIRMED'
                            ? 'success'
                            : sub.status === 'PENDING'
                            ? 'warning'
                            : 'secondary'
                        }
                        className="text-[10px]"
                      >
                        {sub.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {new Date(sub.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
