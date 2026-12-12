import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { nanoid } from 'nanoid'
import { containsLink } from '@/lib/utils'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { postId, parentId, authorName, authorEmail, content } = body

    if (!postId || !authorName?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: 'Post ID, Name, and Comment message are required.' },
        { status: 400 }
      )
    }

    const cleanName = authorName.trim().slice(0, 50)
    const cleanEmail = authorEmail?.trim()?.slice(0, 100) || null
    const cleanContent = content.trim().slice(0, 3000)

    // Check if the comment contains any links or URLs
    const hasLinks = containsLink(cleanContent)

    // RULE:
    // If NO link -> Directly PUBLISHED / APPROVED
    // If LINK is detected -> Automatically PENDING moderation
    const status = hasLinks ? 'PENDING' : 'APPROVED'

    // Generate secret editToken stored by client so visitor can edit their own comment later
    const editToken = nanoid(24)

    const ipAddress = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || null
    const userAgent = req.headers.get('user-agent') || null

    const comment = await prisma.comment.create({
      data: {
        postId,
        parentId: parentId || null,
        authorName: cleanName,
        authorEmail: cleanEmail,
        content: cleanContent,
        status,
        hasLinks,
        editToken,
        ipAddress,
        userAgent,
      },
    })

    const message = hasLinks
      ? 'Your comment contains links and has been submitted to admin for moderation. It will be published after review.'
      : 'Your comment has been published successfully!'

    return NextResponse.json({
      success: true,
      comment,
      status,
      hasLinks,
      editToken,
      message,
    })
  } catch (err: any) {
    console.error('[API /api/comments POST] Error:', err)
    return NextResponse.json({ error: err.message || 'Failed to submit comment.' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const postId = searchParams.get('postId')
    const editTokensParam = searchParams.get('editTokens') || ''
    const editTokens = editTokensParam
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    if (!postId) {
      return NextResponse.json({ error: 'postId parameter is required.' }, { status: 400 })
    }

    // Publicly fetch APPROVED comments, plus any PENDING comments authored by this visitor
    const whereCondition: any = {
      postId,
      OR: [{ status: 'APPROVED' }],
    }

    if (editTokens.length > 0) {
      whereCondition.OR.push({
        status: 'PENDING',
        editToken: { in: editTokens },
      })
    }

    const comments = await prisma.comment.findMany({
      where: whereCondition,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        postId: true,
        parentId: true,
        authorName: true,
        content: true,
        status: true,
        hasLinks: true,
        createdAt: true,
        updatedAt: true,
        editToken: true,
      },
    })

    // Never reveal other people's edit tokens: only echo a token back when the visitor already holds it
    const safeComments = comments.map((c) => ({
      ...c,
      editToken: c.editToken && editTokens.includes(c.editToken) ? c.editToken : null,
    }))

    return NextResponse.json({ success: true, comments: safeComments })
  } catch (err: any) {
    console.error('[API /api/comments GET] Error:', err)
    return NextResponse.json({ error: err.message || 'Failed to fetch comments.' }, { status: 500 })
  }
}
