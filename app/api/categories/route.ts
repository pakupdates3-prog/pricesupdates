import { requireStaff, requireAdmin } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { createSlug } from '@/lib/utils'

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: [
        { catOrder: 'asc' },
        { name: 'asc' },
      ],
      include: {
        parent: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        children: {
          orderBy: [
            { catOrder: 'asc' },
            { name: 'asc' },
          ],
          include: {
            _count: { select: { posts: true } },
            children: {
              orderBy: { name: 'asc' },
              include: {
                _count: { select: { posts: true } },
              },
            },
          },
        },
        _count: { select: { posts: true, children: true } },
      },
    })
    return NextResponse.json({ categories })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { name, slug, description, parentId, icon } = body

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 })
    }

    const finalSlug = slug ? createSlug(slug) : createSlug(name)

    // Check if slug already exists
    const existing = await prisma.category.findUnique({
      where: { slug: finalSlug },
    })

    if (existing) {
      return NextResponse.json({ error: `A category with slug "${finalSlug}" already exists.` }, { status: 400 })
    }

    // Get current max order
    const maxOrder = await prisma.category.aggregate({
      _max: { catOrder: true },
    })
    const nextOrder = (maxOrder._max.catOrder ?? 0) + 1

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        slug: finalSlug,
        description: description?.trim() || null,
        parentId: parentId || null,
        icon: icon?.trim() || null,
        catOrder: nextOrder,
        isActive: true,
      },
    })

    return NextResponse.json({ category }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { id, name, slug, description, parentId, icon, action, direction } = body

    if (!id) {
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 })
    }

    const currentCat = await prisma.category.findUnique({ where: { id } })
    if (!currentCat) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    // Reorder Action: Move Up / Down
    if (action === 'reorder') {
      const currentOrder = currentCat.catOrder ?? 0
      // Find adjacent category with the same parentId
      const adjacentCat = await prisma.category.findFirst({
        where: {
          parentId: currentCat.parentId,
          id: { not: id },
          catOrder: direction === 'up' ? { lt: currentOrder } : { gt: currentOrder },
        },
        orderBy: {
          catOrder: direction === 'up' ? 'desc' : 'asc',
        },
      })

      if (adjacentCat) {
        const swapOrder = adjacentCat.catOrder ?? 0
        await prisma.$transaction([
          prisma.category.update({ where: { id }, data: { catOrder: swapOrder } }),
          prisma.category.update({ where: { id: adjacentCat.id }, data: { catOrder: currentOrder } }),
        ])
      } else {
        // If no adjacent found, just increment or decrement
        const newOrder = direction === 'up' ? Math.max(0, currentOrder - 1) : currentOrder + 1
        await prisma.category.update({ where: { id }, data: { catOrder: newOrder } })
      }

      return NextResponse.json({ success: true })
    }

    // Normal Update: Edit details
    const finalSlug = slug ? createSlug(slug) : (name ? createSlug(name) : currentCat.slug)

    // Check slug collision
    if (finalSlug !== currentCat.slug) {
      const existing = await prisma.category.findUnique({ where: { slug: finalSlug } })
      if (existing) {
        return NextResponse.json({ error: `Slug "${finalSlug}" is already taken.` }, { status: 400 })
      }
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: name ? name.trim() : currentCat.name,
        slug: finalSlug,
        description: description !== undefined ? (description?.trim() || null) : currentCat.description,
        parentId: parentId !== undefined ? (parentId || null) : currentCat.parentId,
        icon: icon !== undefined ? (icon?.trim() || null) : currentCat.icon,
      },
    })

    return NextResponse.json({ category: updated })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 })
    }

    const cat = await prisma.category.findUnique({
      where: { id },
      include: { children: true, _count: { select: { posts: true } } },
    })

    if (!cat) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    // If it has children, unlink children so they don't break
    if (cat.children.length > 0) {
      await prisma.category.updateMany({
        where: { parentId: id },
        data: { parentId: null },
      })
    }

    // Delete postCategory links
    await prisma.postCategory.deleteMany({
      where: { categoryId: id },
    })

    await prisma.category.delete({
      where: { id },
    })

    return NextResponse.json({ success: true, message: `Category "${cat.name}" deleted successfully.` })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
