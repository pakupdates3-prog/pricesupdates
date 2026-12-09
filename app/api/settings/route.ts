import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '@/lib/db'

export async function GET() {
  try {
    const settingsList = await prisma.setting.findMany()
    const settingsMap: Record<string, string> = {}
    settingsList.forEach((s) => {
      settingsMap[s.key] = s.value
    })

    // Defaults
    if (!settingsMap['permalink_structure']) {
      settingsMap['permalink_structure'] = '/%category%/%postname%/'
    }
    if (!settingsMap['category_base']) {
      settingsMap['category_base'] = 'category'
    }
    if (!settingsMap['site_name']) {
      settingsMap['site_name'] = 'Price Intelligence'
    }
    if (settingsMap['show_blog_in_menu'] === undefined) {
      settingsMap['show_blog_in_menu'] = 'true'
    }

    return NextResponse.json({ settings: settingsMap })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const entries = Object.entries(body)

    for (const [key, value] of entries) {
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        await prisma.setting.upsert({
          where: { key },
          update: { value: String(value) },
          create: {
            key,
            value: String(value),
            group: 'general',
            isPublic: true,
          },
        })
      }
    }

    return NextResponse.json({ success: true, message: 'Settings saved successfully' })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
