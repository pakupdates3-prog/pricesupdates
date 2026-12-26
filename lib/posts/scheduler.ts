import prisma from '@/lib/db'

/** Publishes SCHEDULED posts whose time has come. */
export async function publishDuePosts() {
  const due = await prisma.post.findMany({
    where: { status: 'SCHEDULED', scheduledAt: { lte: new Date() } },
    select: { id: true, scheduledAt: true },
    orderBy: { scheduledAt: 'asc' },
    take: 2, // after the PC was off, the backlog goes out gradually instead of all at once
  })
  for (const p of due) {
    await prisma.post.update({ where: { id: p.id }, data: { status: 'PUBLISHED', publishedAt: new Date() } })
  }
  return due.length
}

const g = globalThis as unknown as { postScheduler?: ReturnType<typeof setInterval> }

/** One timer per server process; checks every minute. */
export function startPostScheduler() {
  if (g.postScheduler) return
  const tick = () => {
    publishDuePosts().catch((err) => console.error('[scheduler]', err.message))
  }
  g.postScheduler = setInterval(tick, 60 * 1000)
  g.postScheduler.unref?.()
  tick()
}
