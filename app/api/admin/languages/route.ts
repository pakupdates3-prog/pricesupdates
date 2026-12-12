import { requireAdmin } from '@/lib/require-admin'
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export const dynamic = 'force-dynamic'

const DEFAULT_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', isDefault: true, isActive: true },
  { code: 'es', name: 'Spanish', nativeName: 'Español', isDefault: false, isActive: true },
  { code: 'de', name: 'German', nativeName: 'Deutsch', isDefault: false, isActive: true },
  { code: 'fr', name: 'French', nativeName: 'Français', isDefault: false, isActive: true },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', isDefault: false, isActive: true },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', isDefault: false, isActive: true },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', isDefault: false, isActive: true },
]

export async function GET() {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    let languages = await prisma.language.findMany({
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    })

    if (languages.length === 0) {
      for (const l of DEFAULT_LANGUAGES) {
        await prisma.language.upsert({
          where: { code: l.code },
          update: {},
          create: l,
        })
      }
      languages = await prisma.language.findMany({
        orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
      })
    }

    return NextResponse.json({ success: true, languages })
  } catch (error: any) {
    console.error('Error fetching languages:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { code, name, nativeName, isDefault, isActive } = body

    if (!code || !name) {
      return NextResponse.json(
        { success: false, error: 'Code and Name are required' },
        { status: 400 }
      )
    }

    const cleanCode = code.trim().toLowerCase()

    const existing = await prisma.language.findUnique({
      where: { code: cleanCode },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Language with code "${cleanCode}" already exists` },
        { status: 400 }
      )
    }

    if (isDefault) {
      await prisma.language.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      })
    }

    const created = await prisma.language.create({
      data: {
        code: cleanCode,
        name: name.trim(),
        nativeName: (nativeName || name).trim(),
        isDefault: Boolean(isDefault),
        isActive: isActive !== false,
      },
    })

    return NextResponse.json({ success: true, language: created }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating language:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { id, code, name, nativeName, isActive, isDefault } = body

    const target = id
      ? await prisma.language.findUnique({ where: { id } })
      : code
      ? await prisma.language.findUnique({ where: { code } })
      : null

    if (!target) {
      return NextResponse.json({ success: false, error: 'Language not found' }, { status: 404 })
    }

    if (isDefault) {
      await prisma.language.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      })
    }

    const updated = await prisma.language.update({
      where: { id: target.id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(nativeName !== undefined && { nativeName: nativeName.trim() }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        ...(isDefault !== undefined && { isDefault: Boolean(isDefault) }),
      },
    })

    return NextResponse.json({ success: true, language: updated })
  } catch (error: any) {
    console.error('Error updating language:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    const code = searchParams.get('code')

    if (!id && !code) {
      return NextResponse.json({ success: false, error: 'ID or code required' }, { status: 400 })
    }

    const target = id
      ? await prisma.language.findUnique({ where: { id } })
      : await prisma.language.findUnique({ where: { code: code! } })

    if (!target) {
      return NextResponse.json({ success: false, error: 'Language not found' }, { status: 404 })
    }

    if (target.isDefault) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete the primary default language' },
        { status: 400 }
      )
    }

    await prisma.language.delete({
      where: { id: target.id },
    })

    return NextResponse.json({ success: true, message: `Language ${target.name} removed` })
  } catch (error: any) {
    console.error('Error deleting language:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
