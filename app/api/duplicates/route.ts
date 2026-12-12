import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import {
  scanAllDuplicates,
  getPassedDuplicatePairs,
  passDuplicatePair,
  unpassDuplicatePair,
} from '@/lib/content/duplicate-detector'
import { createSlug } from '@/lib/utils'

export async function GET() {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const duplicatePairs = await scanAllDuplicates()
    const passedPairs = await getPassedDuplicatePairs()

    // Also fetch recent duplicate notifications
    const recentDuplicateAlerts = await prisma.notification.findMany({
      where: { type: 'DUPLICATE_PREVENTED' },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    return NextResponse.json({
      success: true,
      duplicatePairs,
      passedPairs,
      recentDuplicateAlerts,
      totalDuplicates: duplicatePairs.length,
      totalPassed: passedPairs.length,
    })
  } catch (err: any) {
    console.error('Error scanning duplicates:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const {
      action,
      pairId,
      primaryId,
      secondaryId,
      primaryTitle,
      secondaryTitle,
      primarySlug,
      secondarySlug,
      postId,
      title,
      slug,
      status,
    } = body

    if (!action) {
      return NextResponse.json({ error: 'Action is required' }, { status: 400 })
    }

    // 1. PASS ACTION: Mark pair as OK / Valid Variant (e.g., S26+ vs S26 Ultra)
    if (action === 'pass') {
      if (!primaryId || !secondaryId) {
        return NextResponse.json(
          { error: 'primaryId and secondaryId are required to pass a pair' },
          { status: 400 }
        )
      }

      const updatedPassed = await passDuplicatePair({
        id: pairId,
        primaryId,
        secondaryId,
        primaryTitle: primaryTitle || 'Model A',
        secondaryTitle: secondaryTitle || 'Model B',
        primarySlug: primarySlug || '',
        secondarySlug: secondarySlug || '',
        reason: 'Marked as valid distinct model variant by admin',
      })

      return NextResponse.json({
        success: true,
        message: 'Marked as OK (Passed)! This pair will never appear in duplicate scans again.',
        passedPairs: updatedPassed,
      })
    }

    // 2. UNPASS ACTION: Remove from whitelist so it gets re-scanned
    if (action === 'unpass') {
      const targetKey = pairId || `${primaryId}:${secondaryId}`
      const updatedPassed = await unpassDuplicatePair(targetKey)

      return NextResponse.json({
        success: true,
        message: 'Pair removed from passed list and will be re-evaluated on next scan.',
        passedPairs: updatedPassed,
      })
    }

    // 3. REMOVE ACTIONS: Move selected model to Trash
    if (action === 'remove_primary' || action === 'keep_secondary') {
      if (!primaryId) return NextResponse.json({ error: 'primaryId required' }, { status: 400 })
      await prisma.post.update({
        where: { id: primaryId },
        data: { status: 'TRASH' },
      })
      return NextResponse.json({
        success: true,
        message: 'Post A removed and moved to Trash.',
      })
    }

    if (action === 'remove_secondary' || action === 'keep_primary') {
      if (!secondaryId) return NextResponse.json({ error: 'secondaryId required' }, { status: 400 })
      await prisma.post.update({
        where: { id: secondaryId },
        data: { status: 'TRASH' },
      })
      return NextResponse.json({
        success: true,
        message: 'Post B removed and moved to Trash.',
      })
    }

    if (action === 'remove_both' || action === 'delete_both') {
      if (primaryId) {
        await prisma.post.update({ where: { id: primaryId }, data: { status: 'TRASH' } })
      }
      if (secondaryId) {
        await prisma.post.update({ where: { id: secondaryId }, data: { status: 'TRASH' } })
      }
      return NextResponse.json({
        success: true,
        message: 'Both posts removed and moved to Trash.',
      })
    }

    // 4. QUICK EDIT ACTION: Update title, slug, status directly
    if (action === 'quick_edit') {
      if (!postId) return NextResponse.json({ error: 'postId required' }, { status: 400 })

      const existing = await prisma.post.findUnique({ where: { id: postId } })
      if (!existing) {
        return NextResponse.json({ error: 'Post not found' }, { status: 404 })
      }

      const finalSlug = slug ? createSlug(slug) : existing.slug

      const updated = await prisma.post.update({
        where: { id: postId },
        data: {
          title: title ?? existing.title,
          slug: finalSlug,
          status: status ?? existing.status,
        },
      })

      return NextResponse.json({
        success: true,
        message: `Updated "${updated.title}" successfully.`,
        post: updated,
      })
    }

    if (action === 'dismiss') {
      return NextResponse.json({ success: true, message: 'Duplicate pair dismissed from view.' })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (err: any) {
    console.error('Error resolving duplicate:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
