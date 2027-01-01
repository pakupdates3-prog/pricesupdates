import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '@/lib/db'
import { createSlug } from '@/lib/utils'
import { planSchedule } from '@/lib/posts/plan'
import { startPostScheduler } from '@/lib/posts/scheduler'

/** the chosen category together with every sub-category under it */
async function categoryTree(id: string): Promise<string[]> {
  const all = await prisma.category.findMany({ select: { id: true, parentId: true } })
  const ids = [id]
  for (let i = 0; i < ids.length; i++) for (const c of all) if (c.parentId === ids[i] && !ids.includes(c.id)) ids.push(c.id)
  return ids
}

export async function GET(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)

    const category = searchParams.get('category')
    // the counts on top follow the chosen category too
    const base: any = category ? { categories: { some: { categoryId: { in: await categoryTree(category) } } } } : {}
    const where: any = { ...base }
    if (status && status !== 'ALL') {
      where.status = status
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
      ]
    }

    // only the ids, for "select all posts in this list"
    if (searchParams.get('idsOnly') === '1') {
      const rows = await prisma.post.findMany({ where, select: { id: true }, orderBy: { createdAt: 'desc' }, take: 5000 })
      return NextResponse.json({ ids: rows.map((r) => r.id) })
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
        prisma.post.count({ where: base }),
        prisma.post.count({ where: { ...base, status: 'PUBLISHED' } }),
        prisma.post.count({ where: { ...base, status: 'DRAFT' } }),
        prisma.post.count({ where: { ...base, status: 'SCHEDULED' } }),
        prisma.post.count({ where: { ...base, status: 'ARCHIVED' } }),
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


/**
 * Bulk status change: { ids: string[], status: 'PUBLISHED' | 'DRAFT' }
 * or a schedule: { ids, status: 'SCHEDULED', perDay: "50" or "50,100,200", startAt }
 */
export async function PATCH(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const { ids, status, perDay, startAt } = await req.json()
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'IDs array is required' }, { status: 400 })
    }
    if (status === 'SCHEDULED') {
      const quota = String(perDay ?? '').split(',').map((x) => Math.min(500, Math.floor(Number(x)))).filter((x) => x >= 1)
      if (!quota.length) return NextResponse.json({ error: 'Write how many posts a day.' }, { status: 400 })
      const start = startAt ? new Date(startAt) : new Date()
      if (Number.isNaN(start.getTime())) return NextResponse.json({ error: 'Start time is not valid.' }, { status: 400 })
      // published posts are never taken off the site by a schedule
      const posts = await prisma.post.findMany({
        where: { id: { in: ids.slice(0, 5000) }, status: { in: ['DRAFT', 'SCHEDULED'] } },
        select: { id: true },
        orderBy: { createdAt: 'desc' },
      })
      if (!posts.length) return NextResponse.json({ error: 'None of the selected posts is a draft.' }, { status: 400 })
      const plan = planSchedule(posts.length, quota, [''], start, false)
      for (let i = 0; i < posts.length; i += 25) {
        await prisma.$transaction(
          posts.slice(i, i + 25).map((p, j) => prisma.post.update({ where: { id: p.id }, data: { status: 'SCHEDULED', scheduledAt: plan.slots[i + j].at } }))
        )
      }
      startPostScheduler()
      return NextResponse.json({ success: true, count: posts.length, days: plan.days })
    }
    if (status !== 'PUBLISHED' && status !== 'DRAFT') {
      return NextResponse.json({ error: 'Status must be PUBLISHED, DRAFT or SCHEDULED' }, { status: 400 })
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
