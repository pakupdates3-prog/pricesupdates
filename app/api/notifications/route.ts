import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 30,
    })

    const unreadCount = await prisma.notification.count({
      where: { isRead: false },
    })

    return NextResponse.json({
      success: true,
      notifications,
      unreadCount,
    })
  } catch (err: any) {
    console.error('Error fetching notifications:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { action, id } = body

    if (action === 'mark_all_read') {
      await prisma.notification.updateMany({
        where: { isRead: false },
        data: { isRead: true },
      })
      return NextResponse.json({ success: true, message: 'All notifications marked as read' })
    }

    if (id) {
      await prisma.notification.update({
        where: { id },
        data: { isRead: true },
      })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'id or action required' }, { status: 400 })
  } catch (err: any) {
    console.error('Error updating notifications:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
