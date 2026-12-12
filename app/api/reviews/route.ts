import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const postId = searchParams.get('postId')
    const postSlug = searchParams.get('postSlug')

    if (!postId && !postSlug) {
      return NextResponse.json({ error: 'postId or postSlug required' }, { status: 400 })
    }

    let targetPostId = postId

    if (!targetPostId && postSlug) {
      const p = await prisma.post.findUnique({
        where: { slug: postSlug },
        select: { id: true },
      })
      if (!p) {
        return NextResponse.json({ error: 'Post not found' }, { status: 404 })
      }
      targetPostId = p.id
    }

    const reviews = await prisma.productReview.findMany({
      where: {
        postId: targetPostId as string,
        status: 'APPROVED',
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        postId: true,
        productName: true,
        authorName: true,
        rating: true,
        usageDuration: true,
        pros: true,
        cons: true,
        reviewText: true,
        status: true,
        hasLinks: true,
        createdAt: true,
      },
    })

    const totalReviews = reviews.length
    const starCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    let sum = 0

    reviews.forEach((r) => {
      const s = Math.min(5, Math.max(1, r.rating)) as 1 | 2 | 3 | 4 | 5
      starCounts[s] = (starCounts[s] || 0) + 1
      sum += r.rating
    })

    const averageRating = totalReviews > 0 ? parseFloat((sum / totalReviews).toFixed(1)) : 0

    return NextResponse.json({
      reviews,
      stats: {
        totalReviews,
        averageRating,
        starCounts,
      },
    })
  } catch (err: any) {
    console.error('Error in reviews GET:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      postId,
      postSlug,
      productName,
      authorName,
      authorEmail,
      rating = 5,
      usageDuration,
      pros,
      cons,
      reviewText,
    } = body

    let targetPostId = postId

    if (!targetPostId && postSlug) {
      const p = await prisma.post.findUnique({
        where: { slug: postSlug },
        select: { id: true },
      })
      if (p) targetPostId = p.id
    }

    if (!targetPostId || !authorName || !reviewText) {
      return NextResponse.json(
        { error: 'Valid post ID or slug, author name, and review experience are required.' },
        { status: 400 }
      )
    }

    const numRating = Math.min(5, Math.max(1, parseInt(rating, 10) || 5))

    // Simple anti-spam link check
    const allText = `${reviewText} ${pros || ''} ${cons || ''}`
    const hasLinks = /https?:\/\/|www\./i.test(allText)
    const status = hasLinks ? 'PENDING' : 'APPROVED'

    const review = await prisma.productReview.create({
      data: {
        postId: targetPostId,
        productName: productName || undefined,
        authorName: authorName.trim(),
        authorEmail: authorEmail ? authorEmail.trim() : null,
        rating: numRating,
        usageDuration: usageDuration ? usageDuration.trim() : null,
        pros: pros ? pros.trim() : null,
        cons: cons ? cons.trim() : null,
        reviewText: reviewText.trim(),
        hasLinks,
        status,
      },
    })

    return NextResponse.json({
      success: true,
      review,
      message: hasLinks
        ? 'Thank you! Your review contains links and is pending editorial verification before public display.'
        : 'Thank you! Your experience review has been published.',
    })
  } catch (err: any) {
    console.error('Error in reviews POST:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
