import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { createSlug } from '@/lib/utils'

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const post = await prisma.post.findUnique({
      where: { id: params.id },
      include: {
        author: { select: { name: true, email: true } },
        categories: { include: { category: true } },
        featuredImage: true,
        seo: true,
      },
    })

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    return NextResponse.json({ post })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const {
      title,
      slug,
      content,
      excerpt,
      status,
      categoryIds,
      featuredImageId,
      seo,
    } = body

    const existing = await prisma.post.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    const finalSlug = slug ? createSlug(slug) : existing.slug

    // Update post
    const updated = await prisma.post.update({
      where: { id: params.id },
      data: {
        title: title ?? existing.title,
        slug: finalSlug,
        content: content ?? existing.content,
        excerpt: excerpt ?? existing.excerpt,
        status: status ?? existing.status,
        featuredImageId: featuredImageId !== undefined ? featuredImageId : existing.featuredImageId,
        publishedAt: status === 'PUBLISHED' && !existing.publishedAt ? new Date() : existing.publishedAt,
        categories: categoryIds
          ? {
              deleteMany: {},
              create: categoryIds.map((catId: string) => ({ categoryId: catId })),
            }
          : undefined,
      },
      include: { seo: true },
    })

    // Update or create SEO metadata
    if (seo) {
      if (updated.seo) {
        await prisma.seoMetadata.update({
          where: { id: updated.seo.id },
          data: {
            seoTitle: seo.seoTitle,
            metaDescription: seo.metaDescription,
            focusKeyword: seo.focusKeyword,
            canonicalUrl: seo.canonicalUrl,
            robotsIndex: seo.robotsIndex,
            robotsFollow: seo.robotsFollow,
            schemaType: seo.schemaType,
            ogTitle: seo.ogTitle,
            ogDescription: seo.ogDescription,
          },
        })
      } else {
        const newSeo = await prisma.seoMetadata.create({
          data: {
            entityType: 'POST',
            seoTitle: seo.seoTitle || updated.title,
            metaDescription: seo.metaDescription || updated.excerpt || '',
            focusKeyword: seo.focusKeyword || '',
            schemaType: seo.schemaType || 'Article',
          },
        })
        await prisma.post.update({
          where: { id: updated.id },
          data: { seoId: newSeo.id },
        })
      }
    }

    return NextResponse.json({ post: updated })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    await prisma.post.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
