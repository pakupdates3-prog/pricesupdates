import { requireAdmin, requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const themes = await prisma.themeConfig.findMany({
      orderBy: { name: 'asc' },
    })
    return NextResponse.json({ themes })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { slug } = body

    if (!slug) {
      return NextResponse.json({ error: 'Theme slug is required' }, { status: 400 })
    }

    // Set all themes isActive to false, then set target theme to true
    await prisma.$transaction([
      prisma.themeConfig.updateMany({
        data: { isActive: false },
      }),
      prisma.themeConfig.update({
        where: { slug },
        data: {
          isActive: true,
          activatedAt: new Date(),
        },
      }),
    ])

    return NextResponse.json({ success: true, activeTheme: slug })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
