import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/require-admin'
import { startPostScheduler } from '@/lib/posts/scheduler'
import { planSchedule } from '@/lib/posts/plan'

export const dynamic = 'force-dynamic'

/**
 * Gives DRAFT posts to the selected accounts (in turn), and optionally schedules them.
 * Only drafts that are still with an administrator are taken, so work already given to someone stays with them.
 */
export async function POST(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  try {
    const body = await req.json()
    const userIds: string[] = Array.isArray(body.userIds) ? body.userIds : []
    const count = Math.min(500, Math.max(1, Math.floor(Number(body.count) || 0)))
    // one number, or a cycle such as "50,100,200" (a different quantity each day)
    const perDay = String(body.perDay ?? '')
      .split(',')
      .map((x) => Math.min(200, Math.floor(Number(x))))
      .filter((x) => x >= 1)
    if (!perDay.length) perDay.push(20)
    const schedule = body.mode === 'schedule'

    const users = await prisma.user.findMany({
      where: { id: { in: userIds }, isActive: true },
      select: { id: true },
    })
    if (!users.length) return NextResponse.json({ error: 'Select at least one active account.' }, { status: 400 })

    let start = new Date()
    if (schedule && body.startAt) {
      start = new Date(body.startAt)
      if (Number.isNaN(start.getTime())) return NextResponse.json({ error: 'Start time is not valid.' }, { status: 400 })
    }

    const posts = await prisma.post.findMany({
      where: {
        status: 'DRAFT',
        author: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } },
        ...(body.onlyWithImage ? { featuredImageId: { not: null } } : {}),
      },
      select: { id: true },
      orderBy: { createdAt: 'desc' },
      take: count,
    })
    if (!posts.length) return NextResponse.json({ error: 'No unassigned drafts match.' }, { status: 400 })

    let days = 0
    if (schedule) {
      const plan = planSchedule(posts.length, perDay, users.map((u) => u.id), start, Boolean(body.uneven))
      days = plan.days
      for (let i = 0; i < posts.length; i += 25) {
        await prisma.$transaction(
          posts.slice(i, i + 25).map((p, j) =>
            prisma.post.update({
              where: { id: p.id },
              data: { authorId: plan.slots[i + j].userId, status: 'SCHEDULED', scheduledAt: plan.slots[i + j].at },
            })
          )
        )
      }
      startPostScheduler()
    } else {
      await prisma.$transaction(
        users.map((u, n) =>
          prisma.post.updateMany({
            where: { id: { in: posts.filter((_, i) => i % users.length === n).map((p) => p.id) } },
            data: { authorId: u.id },
          })
        )
      )
    }

    return NextResponse.json({
      posts: posts.length,
      accounts: Math.min(users.length, posts.length),
      days,
    })
  } catch (err: any) {
    console.error('[assign-posts]', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
