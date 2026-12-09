'use client'

import * as React from 'react'
import { Mail, Plus, Send, CheckCircle2, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'

const CAMPAIGNS = [
  {
    id: 'c-1',
    subject: 'Weekly Price Drop Alert: Flagship Phones in Pakistan & UAE',
    status: 'SENT',
    sentCount: 1420,
    sentAt: '2026-10-15',
  },
  {
    id: 'c-2',
    subject: 'Solar Panel & Inverter Market Rates — Monthly Report',
    status: 'SCHEDULED',
    sentCount: 0,
    sentAt: '2026-10-20',
  },
]

export default function AdminEmailsPage() {
  const { toast } = useToast()
  const [subject, setSubject] = React.useState('')
  const [body, setBody] = React.useState('')
  const [sending, setSending] = React.useState(false)

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim()) return

    setSending(true)
    setTimeout(() => {
      setSending(false)
      toast({
        title: 'Campaign Queued',
        description: 'Email campaign queued for verified double-opted subscribers.',
        variant: 'success',
      })
      setSubject('')
      setBody('')
    }, 600)
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <Mail className="h-7 w-7 text-blue-500" />
          <span>Email Campaigns & Price Alerts</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Compose broadcast newsletters and price drop summaries for confirmed double opt-in subscribers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">New Email Broadcast</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSendBroadcast} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Subject Line</label>
                <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Major Price Drop on Samsung Galaxy S26"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Message Body</label>
                <Textarea
                  rows={5}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write message summary and link to latest price guide…"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={sending}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs"
              >
                <Send className="mr-1.5 h-3.5 w-3.5" />
                Queue Campaign
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="md:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Campaign History</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaign Subject</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {CAMPAIGNS.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-semibold text-xs">{c.subject}</TableCell>
                      <TableCell>
                        <Badge variant={c.status === 'SENT' ? 'success' : 'warning'} className="text-[10px]">
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-mono">{c.sentCount.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">{c.sentAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
