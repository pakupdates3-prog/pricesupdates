import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import {
  buildSpecsFromRaw,
  detectProductCategory,
  ProductSpecs,
} from '@/lib/ai/specs-builder'
import { crawlAndExtractProduct } from '@/lib/research/universal-search'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const p1 = searchParams.get('p1') || searchParams.get('item1') || ''
    const p2 = searchParams.get('p2') || searchParams.get('item2') || ''

    if (!p1 && !p2) {
      // Return list of available products for the selector dropdown
      const posts = await prisma.post.findMany({
        select: {
          id: true,
          title: true,
          slug: true,
          categories: { select: { category: { select: { name: true, slug: true } } } },
          featuredImage: { select: { url: true } },
        },
        orderBy: { title: 'asc' },
        take: 100,
      })

      return NextResponse.json({
        products: posts.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          category: p.categories[0]?.category?.name || 'General',
          imageUrl: p.featuredImage?.url || null,
        })),
      })
    }

    async function resolveProduct(identifier: string) {
      if (!identifier) return null

      // Check DB by slug first
      let post = await prisma.post.findUnique({
        where: { slug: identifier },
        include: {
          featuredImage: true,
          categories: { include: { category: true } },
        },
      })

      // Check DB by title match
      if (!post) {
        post = await prisma.post.findFirst({
          where: {
            title: { contains: identifier, mode: 'insensitive' },
          },
          include: {
            featuredImage: true,
            categories: { include: { category: true } },
          },
        })
      }

      if (post) {
        // Parse specs from post.content if available, or build from title
        const catSlug = post.categories[0]?.category?.slug
        const specs = buildSpecsFromRaw(post.title, {}, [], 'PKR', 'Pakistan', catSlug as any)

        // Try extracting price from content if present
        const pkrMatch = post.content.match(/Price in Pakistan:\s*<span[^>]*>([^<]+)<\/span>/i)
        if (pkrMatch) specs.priceLocal = pkrMatch[1].trim()

        const usdMatch = post.content.match(/USD:\s*<span[^>]*>([^<]+)<\/span>/i)
        if (usdMatch) specs.priceUsd = usdMatch[1].trim()

        return {
          title: post.title,
          slug: post.slug,
          category: post.categories[0]?.category?.name || 'General',
          imageUrl: post.featuredImage?.url || null,
          specs,
        }
      }

      // If not in DB, crawl and extract dynamically
      const cleanName = identifier.replace(/-/g, ' ').trim()
      const cat = detectProductCategory(cleanName)
      const extracted = await crawlAndExtractProduct(cleanName, cat)
      const specs = buildSpecsFromRaw(cleanName, extracted.rawSpecs, [], 'PKR', 'Pakistan', cat)

      return {
        title: cleanName,
        slug: identifier,
        category: cat,
        imageUrl: extracted.imageUrl || null,
        specs,
      }
    }

    const [item1, item2] = await Promise.all([
      resolveProduct(p1),
      resolveProduct(p2),
    ])

    // Calculate price difference
    let priceDiffPkr = 0
    let priceDiffPercent = 0
    let cheaperProduct: string | null = null

    if (item1?.specs.priceLocal && item2?.specs.priceLocal) {
      const p1Num = parseInt(item1.specs.priceLocal.replace(/\D/g, ''), 10) || 0
      const p2Num = parseInt(item2.specs.priceLocal.replace(/\D/g, ''), 10) || 0

      if (p1Num > 0 && p2Num > 0) {
        priceDiffPkr = Math.abs(p1Num - p2Num)
        const minPrice = Math.min(p1Num, p2Num)
        priceDiffPercent = Math.round((priceDiffPkr / minPrice) * 100)
        cheaperProduct = p1Num < p2Num ? item1.title : item2.title
      }
    }

    return NextResponse.json({
      item1,
      item2,
      comparison: {
        priceDiffPkr,
        priceDiffPercent,
        cheaperProduct,
      },
    })
  } catch (err: any) {
    console.error('Error in compare API:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
