import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') || 'ALL'
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)

    const where: any = {}

    if (status !== 'ALL') {
      where.status = status
    }

    if (search.trim()) {
      where.OR = [
        { authorName: { contains: search } },
        { authorEmail: { contains: search } },
        { content: { contains: search } },
        { post: { title: { contains: search } } },
      ]
    }

    const [comments, total, pendingCount, approvedCount, spamCount] = await Promise.all([
      prisma.comment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          post: {
            select: { id: true, title: true, slug: true },
          },
        },
      }),
      prisma.comment.count({ where }),
      prisma.comment.count({ where: { status: 'PENDING' } }),
      prisma.comment.count({ where: { status: 'APPROVED' } }),
      prisma.comment.count({ where: { status: 'SPAM' } }),
    ])

    return NextResponse.json({
      success: true,
      comments,
      counts: {
        total,
        pending: pendingCount,
        approved: approvedCount,
        spam: spamCount,
      },
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (err: any) {
    console.error('[API /api/admin/comments GET] Error:', err)
    return NextResponse.json({ error: err.message || 'Failed to fetch admin comments.' }, { status: 500 })
  }
}
