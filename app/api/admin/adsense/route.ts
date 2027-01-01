import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/require-admin'
import { ADSENSE_KEY, adsenseClientId } from '@/lib/adsense'

export const dynamic = 'force-dynamic'

export async function GET() {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  const row = await prisma.setting.findUnique({ where: { key: ADSENSE_KEY } })
  return NextResponse.json({ client: adsenseClientId(row?.value) })
}

export async function POST(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response
  const body = await req.json().catch(() => ({}))
  const code = String(body?.code ?? '').trim()
  const client = adsenseClientId(code)
  if (code && !client) {
    return NextResponse.json({ error: 'No AdSense id (ca-pub-...) found in this code.' }, { status: 400 })
  }
  if (client) {
    await prisma.setting.upsert({
      where: { key: ADSENSE_KEY },
      update: { value: client },
      create: { key: ADSENSE_KEY, value: client, group: 'ads', isPublic: true },
    })
  } else {
    await prisma.setting.deleteMany({ where: { key: ADSENSE_KEY } })
  }
  revalidatePath('/', 'layout')
  return NextResponse.json({ client })
}
