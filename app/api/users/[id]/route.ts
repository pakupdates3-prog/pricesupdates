import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/require-admin'

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  try {
    const body = await req.json()
    const { name, role, isActive, password } = body

    const user = await prisma.user.findUnique({
      where: { id: params.id },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const updateData: any = {}
    if (name !== undefined) updateData.name = name.trim()
    if (role !== undefined) updateData.role = role
    if (isActive !== undefined) updateData.isActive = Boolean(isActive)
    if (password && password.trim().length >= 6) {
      updateData.passwordHash = await bcrypt.hash(password.trim(), 10)
    }

    const updated = await prisma.user.update({
      where: { id: params.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ user: updated })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

/** Counts of content that still points at this user (blocks a plain delete). */
async function countOwnedContent(userId: string) {
  const [posts, pages, postRevisions, pageRevisions, media, researchJobs, adConfigs, trustedSources, campaigns] =
    await Promise.all([
      prisma.post.count({ where: { authorId: userId } }),
      prisma.page.count({ where: { authorId: userId } }),
      prisma.postRevision.count({ where: { authorId: userId } }),
      prisma.pageRevision.count({ where: { authorId: userId } }),
      prisma.mediaAsset.count({ where: { uploadedById: userId } }),
      prisma.researchJob.count({ where: { createdById: userId } }),
      prisma.adConfiguration.count({ where: { createdById: userId } }),
      prisma.trustedSource.count({ where: { addedById: userId } }),
      prisma.emailCampaign.count({ where: { createdById: userId } }),
    ])
  const counts = { posts, pages, postRevisions, pageRevisions, media, researchJobs, adConfigs, trustedSources, campaigns }
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  return { counts, total }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  try {
    const body = await req.json().catch(() => ({}))
    const transferToUserId: string | undefined = body?.transferToUserId

    const user = await prisma.user.findUnique({
      where: { id: params.id },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (user.id === auth.userId) {
      return NextResponse.json({ error: 'You cannot delete your own account while logged in.' }, { status: 400 })
    }

    // Never remove the last administrator
    if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
      const adminCount = await prisma.user.count({
        where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] }, isActive: true },
      })
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: 'Cannot delete the only administrator account.' },
          { status: 400 }
        )
      }
    }

    const { counts, total } = await countOwnedContent(user.id)

    // Content exists: the caller must say which admin takes it over
    if (total > 0 && !transferToUserId) {
      return NextResponse.json(
        {
          error: 'This user owns content. Choose an administrator to transfer it to.',
          code: 'HAS_CONTENT',
          counts,
          total,
        },
        { status: 409 }
      )
    }

    if (total > 0 && transferToUserId) {
      const target = await prisma.user.findUnique({ where: { id: transferToUserId } })
      if (
        !target ||
        target.id === user.id ||
        !target.isActive ||
        (target.role !== 'ADMIN' && target.role !== 'SUPER_ADMIN')
      ) {
        return NextResponse.json(
          { error: 'Transfer target must be a different, active administrator.' },
          { status: 400 }
        )
      }

      // Move everything and delete in one transaction: all or nothing
      await prisma.$transaction([
        prisma.post.updateMany({ where: { authorId: user.id }, data: { authorId: target.id } }),
        prisma.page.updateMany({ where: { authorId: user.id }, data: { authorId: target.id } }),
        prisma.postRevision.updateMany({ where: { authorId: user.id }, data: { authorId: target.id } }),
        prisma.pageRevision.updateMany({ where: { authorId: user.id }, data: { authorId: target.id } }),
        prisma.mediaAsset.updateMany({ where: { uploadedById: user.id }, data: { uploadedById: target.id } }),
        prisma.researchJob.updateMany({ where: { createdById: user.id }, data: { createdById: target.id } }),
        prisma.adConfiguration.updateMany({ where: { createdById: user.id }, data: { createdById: target.id } }),
        prisma.trustedSource.updateMany({ where: { addedById: user.id }, data: { addedById: target.id } }),
        prisma.emailCampaign.updateMany({ where: { createdById: user.id }, data: { createdById: target.id } }),
        prisma.user.delete({ where: { id: user.id } }),
      ])
      return NextResponse.json({ success: true, transferred: total, transferredTo: target.email })
    }

    await prisma.user.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
