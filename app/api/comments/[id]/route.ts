import { requireStaff } from "@/lib/require-admin"
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { containsLink } from '@/lib/utils'

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()
    const { content, editToken, status, authorName, authorEmail } = body
    // Admin status comes from the signed-in session, never from the request body
    const isAdmin = (await requireStaff()).ok

    const comment = await prisma.comment.findUnique({
      where: { id: params.id },
    })

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found.' }, { status: 404 })
    }

    // SCENARIO 1: ADMIN EDITING OR MODERATING
    if (isAdmin) {
      const updateData: any = {}
      if (content !== undefined) {
        updateData.content = content.trim()
        updateData.hasLinks = containsLink(content)
      }
      if (status !== undefined) {
        updateData.status = status
      }
      if (authorName !== undefined) {
        updateData.authorName = authorName.trim()
      }
      if (authorEmail !== undefined) {
        updateData.authorEmail = authorEmail?.trim() || null
      }

      const updated = await prisma.comment.update({
        where: { id: params.id },
        data: updateData,
      })

      return NextResponse.json({
        success: true,
        comment: updated,
        message: 'Comment updated by admin successfully.',
      })
    }

    // SCENARIO 2: VISITOR EDITING THEIR OWN COMMENT
    if (!editToken || editToken !== comment.editToken) {
      return NextResponse.json(
        { error: 'Unauthorized: You do not have permission to edit this comment.' },
        { status: 403 }
      )
    }

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Comment content cannot be empty.' }, { status: 400 })
    }

    const cleanContent = content.trim().slice(0, 3000)

    // USER REQUIREMENT:
    // "or visitor edit karna b chahe to link not allowed ho or per wo edit kar sakte ho apne comment"
    // Strictly block links when a visitor edits their comment!
    if (containsLink(cleanContent)) {
      return NextResponse.json(
        {
          error: 'Links and URLs are strictly prohibited when editing comments. Please remove all links before saving.',
        },
        { status: 400 }
      )
    }

    const updated = await prisma.comment.update({
      where: { id: params.id },
      data: {
        content: cleanContent,
        hasLinks: false,
        status: 'APPROVED', // Since links are forbidden, approved!
      },
    })

    return NextResponse.json({
      success: true,
      comment: updated,
      message: 'Your comment was successfully updated!',
    })
  } catch (err: any) {
    console.error('[API /api/comments/[id] PUT] Error:', err)
    return NextResponse.json({ error: err.message || 'Failed to update comment.' }, { status: 500 })
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(req.url)
    const editToken = searchParams.get('editToken')
    // Admin status comes from the signed-in session, never from the query string
    const isAdmin = (await requireStaff()).ok

    const comment = await prisma.comment.findUnique({
      where: { id: params.id },
    })

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found.' }, { status: 404 })
    }

    // Verify permission: Either Admin or Author with editToken
    if (!isAdmin && (!editToken || editToken !== comment.editToken)) {
      return NextResponse.json(
        { error: 'Unauthorized to delete this comment.' },
        { status: 403 }
      )
    }

    await prisma.comment.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true, message: 'Comment deleted successfully.' })
  } catch (err: any) {
    console.error('[API /api/comments/[id] DELETE] Error:', err)
    return NextResponse.json({ error: err.message || 'Failed to delete comment.' }, { status: 500 })
  }
}
