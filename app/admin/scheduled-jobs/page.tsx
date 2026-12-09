'use client'

import * as React from 'react'
import { Clock, Play, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'

const INITIAL_JOBS = [
  {
    name: 'Hourly Price Scan',
    type: 'PRICE_CHECK',
    cron: '0 * * * *',
    interval: 'Every hour',
    lastRun: '12 minutes ago',
    status: 'SUCCESS',
  },
  {
    name: 'Daily XML Sitemap Generator',
    type: 'SITEMAP_GENERATE',
    cron: '0 0 * * *',
    interval: 'Daily at midnight',
    lastRun: '18 hours ago',
    status: 'SUCCESS',
  },
  {
    name: 'Weekly Price Drop Digest',
    type: 'EMAIL_DIGEST',
    cron: '0 9 * * 1',
    interval: 'Every Monday at 9:00 AM',
    lastRun: '5 days ago',
    status: 'SUCCESS',
  },
  {
    name: 'Cache & Log Cleanup',
    type: 'CLEANUP',
    cron: '0 3 * * 0',
    interval: 'Every Sunday at 3:00 AM',
    lastRun: '6 days ago',
    status: 'SUCCESS',
  },
]

export default function AdminScheduledJobsPage() {
  const { toast } = useToast()
  const [runningJob, setRunningJob] = React.useState<string | null>(null)

  const handleTrigger = (jobName: string) => {
    setRunningJob(jobName)
    setTimeout(() => {
      setRunningJob(null)
      toast({
        title: 'Job Triggered',
        description: `"${jobName}" executed successfully in the background.`,
        variant: 'success',
      })
    }, 1000)
  }

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <Clock className="h-7 w-7 text-blue-500" />
          <span>Background Job Scheduler (Cron)</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Automated background tasks for price updates, cache invalidation, sitemap generation, and email
          broadcasts.
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Configured Background Jobs</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task Name</TableHead>
                <TableHead>Cron Expression</TableHead>
                <TableHead>Schedule Interval</TableHead>
                <TableHead>Last Run</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INITIAL_JOBS.map((job) => (
                <TableRow key={job.name}>
                  <TableCell className="font-semibold text-xs">{job.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{job.cron}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{job.interval}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{job.lastRun}</TableCell>
                  <TableCell>
                    <Badge variant="success" className="text-[10px]">
                      {job.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="xs"
                      disabled={runningJob === job.name}
                      onClick={() => handleTrigger(job.name)}
                      className="text-xs"
                    >
                      <Play className="h-3 w-3 mr-1" />
                      Run Now
                    </Button>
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
