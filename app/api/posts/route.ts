import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '@/lib/db'
import { createSlug } from '@/lib/utils'

export async function GET(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)

    const where: any = {}
    if (status && status !== 'ALL') {
      where.status = status
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
      ]
    }

    const [posts, total, countAll, countPublished, countDraft, countScheduled, countArchived] =
      await Promise.all([
        prisma.post.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            author: { select: { name: true, email: true } },
            categories: { include: { category: true } },
            seo: true,
            featuredImage: { select: { id: true, url: true, altText: true } },
          },
        }),
        prisma.post.count({ where }),
        prisma.post.count(),
        prisma.post.count({ where: { status: 'PUBLISHED' } }),
        prisma.post.count({ where: { status: 'DRAFT' } }),
        prisma.post.count({ where: { status: 'SCHEDULED' } }),
        prisma.post.count({ where: { status: 'ARCHIVED' } }),
      ])

    return NextResponse.json({
      posts,
      total,
      page,
      limit,
      counts: {
        all: countAll,
        published: countPublished,
        draft: countDraft,
        scheduled: countScheduled,
        archived: countArchived,
      },
    })
  } catch (err: any) {
    console.error('[API Posts GET] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const session = await getServerSession()
    const body = await req.json()
    const {
      title,
      slug,
      content,
      excerpt,
      status = 'DRAFT',
      categoryIds = [],
      categoryName,
      seo,
      featuredImageId,
    } = body

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Resolve categoryIds if categoryName provided
    const resolvedCategoryIds = [...categoryIds]
    if (categoryName && resolvedCategoryIds.length === 0) {
      try {
        const cat = await prisma.category.findFirst({
          where: {
            OR: [
              { name: { equals: categoryName } },
              { slug: createSlug(categoryName) },
            ],
          },
        })
        if (cat) {
          resolvedCategoryIds.push(cat.id)
        }
      } catch {}
    }

    const finalSlug = slug?.trim() ? createSlug(slug) : createSlug(title)

    // Check slug uniqueness
    const existing = await prisma.post.findUnique({ where: { slug: finalSlug } })
    const uniqueSlug = existing ? `${finalSlug}-${Date.now().toString().slice(-4)}` : finalSlug

    // Get author
    let authorId = ''
    if (session?.user?.email) {
      const user = await prisma.user.findUnique({ where: { email: session.user.email } })
      if (user) authorId = user.id
    }
    if (!authorId) {
      const firstAdmin = await prisma.user.findFirst()
      if (firstAdmin) authorId = firstAdmin.id
    }

    // Create SEO record first if provided
    let seoId: string | undefined = undefined
    if (seo) {
      const createdSeo = await prisma.seoMetadata.create({
        data: {
          entityType: 'POST',
          seoTitle: seo.seoTitle || title,
          metaDescription: seo.metaDescription || excerpt || '',
          focusKeyword: seo.focusKeyword || '',
          secondaryKeywords: seo.secondaryKeywords || [],
          canonicalUrl: seo.canonicalUrl || '',
          robotsIndex: seo.robotsIndex ?? true,
          robotsFollow: seo.robotsFollow ?? true,
          schemaType: seo.schemaType || 'Article',
          ogTitle: seo.ogTitle || seo.seoTitle || title,
          ogDescription: seo.ogDescription || seo.metaDescription || excerpt || '',
          ogImageId: featuredImageId || undefined,
          twitterImageId: featuredImageId || undefined,
        },
      })
      seoId = createdSeo.id
    }

    const post = await prisma.post.create({
      data: {
        title,
        slug: uniqueSlug,
        content: content || '',
        excerpt: excerpt || '',
        status,
        authorId: (authorId || null) as any,
        seoId: (seoId || null) as any,
        featuredImageId: (featuredImageId || null) as any,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
        categories: {
          create: resolvedCategoryIds.map((catId: string) => ({
            categoryId: catId,
          })),
        },
      },
      include: {
        seo: true,
        featuredImage: true,
        categories: { include: { category: true } },
      },
    })

    // Log action to AuditLog
    if (authorId) {
      await prisma.auditLog.create({
        data: {
          userId: authorId,
          action: 'CREATE_POST',
          entityType: 'POST',
          entityId: post.id,
          newValue: { title: post.title, slug: post.slug, status: post.status },
        },
      }).catch(() => {})
    }

    return NextResponse.json({ post }, { status: 201 })
  } catch (err: any) {
    console.error('[API Posts POST] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { ids } = body

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'IDs array is required' }, { status: 400 })
    }

    // Delete associated relations if any or delete posts in batch
    await prisma.post.deleteMany({
      where: { id: { in: ids } },
    })

    return NextResponse.json({ success: true, count: ids.length })
  } catch (err: any) {
    console.error('[API Posts Bulk DELETE] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}


/** Bulk status change: { ids: string[], status: 'PUBLISHED' | 'DRAFT' } */
export async function PATCH(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const { ids, status } = await req.json()
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'IDs array is required' }, { status: 400 })
    }
    if (status !== 'PUBLISHED' && status !== 'DRAFT') {
      return NextResponse.json({ error: 'Status must be PUBLISHED or DRAFT' }, { status: 400 })
    }
    const list: string[] = ids.filter((x: unknown) => typeof x === 'string').slice(0, 500)

    if (status === 'PUBLISHED') {
      // first publication time is kept if the post was published before
      const a = await prisma.post.updateMany({ where: { id: { in: list }, publishedAt: null }, data: { status: 'PUBLISHED', publishedAt: new Date() } })
      const b = await prisma.post.updateMany({ where: { id: { in: list }, publishedAt: { not: null } }, data: { status: 'PUBLISHED' } })
      return NextResponse.json({ success: true, count: a.count + b.count })
    }
    const r = await prisma.post.updateMany({ where: { id: { in: list } }, data: { status: 'DRAFT' } })
    return NextResponse.json({ success: true, count: r.count })
  } catch (err: any) {
    console.error('[API Posts Bulk PATCH] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
