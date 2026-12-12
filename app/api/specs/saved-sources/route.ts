import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import {
  CATEGORY_TOP_SOURCES,
  resolveCategorySources,
} from '@/lib/research/category-sources'

export async function GET(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category') || 'mobile-phones'

    const settingKey = `saved_sources_${category}`
    const setting = await prisma.setting.findUnique({
      where: { key: settingKey },
    })

    // Resolve 10 exact sources tailored to this category/subcategory
    let sources = resolveCategorySources(category)

    if (setting?.value) {
      try {
        const parsed = JSON.parse(setting.value)
        if (Array.isArray(parsed) && parsed.length > 0) {
          sources = parsed
        }
      } catch {
        // Fallback to resolved defaults
      }
    }

    // Also return list of all pre-configured categories
    return NextResponse.json({
      category,
      sources,
      availableCategories: Object.keys(CATEGORY_TOP_SOURCES),
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { category = 'mobile-phones', sources } = body

    if (!Array.isArray(sources)) {
      return NextResponse.json({ error: 'Sources must be an array of URLs' }, { status: 400 })
    }

    // Clean, trim, and filter valid non-empty URLs (no artificial limit)
    const cleanedSources = sources
      .map((s: string) => String(s || '').trim())
      .filter((s: string) => s.length > 0)

    const settingKey = `saved_sources_${category}`

    await prisma.setting.upsert({
      where: { key: settingKey },
      update: { value: JSON.stringify(cleanedSources) },
      create: {
        key: settingKey,
        value: JSON.stringify(cleanedSources),
        group: 'research',
        isPublic: false,
      },
    })

    // Also update legacy key if it is mobile-phones for backwards compatibility
    if (category === 'mobile-phones') {
      await prisma.setting.upsert({
        where: { key: 'saved_specs_sources' },
        update: { value: JSON.stringify(cleanedSources) },
        create: {
          key: 'saved_specs_sources',
          value: JSON.stringify(cleanedSources),
          group: 'research',
          isPublic: false,
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: `Sources for ${category} saved successfully`,
      category,
      sources: cleanedSources,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
