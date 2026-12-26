import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/require-admin'
import { startPostScheduler } from '@/lib/posts/scheduler'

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
    const perDay = Math.min(200, Math.max(1, Math.floor(Number(body.perDay) || 20)))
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

    if (schedule) {
      const gap = Math.floor((24 * 60 * 60 * 1000) / perDay)
      // Which account gets post i: in turn, or in random shares that are drawn again for every day
      let shares: number[] = []
      const ownerOf = posts.map((_, i) => {
        if (!body.uneven) return users[i % users.length].id
        if (i % perDay === 0) shares = users.map(() => 0.2 + Math.random())
        let r = Math.random() * shares.reduce((a, b) => a + b, 0)
        const n = shares.findIndex((s) => (r -= s) <= 0)
        return users[n < 0 ? users.length - 1 : n].id
      })
      for (let i = 0; i < posts.length; i += 25) {
        await prisma.$transaction(
          posts.slice(i, i + 25).map((p, j) =>
            prisma.post.update({
              where: { id: p.id },
              data: {
                authorId: ownerOf[i + j],
                status: 'SCHEDULED',
                scheduledAt: new Date(start.getTime() + (i + j) * gap),
              },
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
      days: schedule ? Math.ceil(posts.length / perDay) : 0,
    })
  } catch (err: any) {
    console.error('[assign-posts]', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
