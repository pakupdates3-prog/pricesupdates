import prisma from '@/lib/db'
import { ADSENSE_KEY, adsenseClientId } from '@/lib/adsense'

export const dynamic = 'force-dynamic'

/** Tells Google which AdSense account may sell ads on this site. */
export async function GET() {
  const row = await prisma.setting.findUnique({ where: { key: ADSENSE_KEY } })
  const client = adsenseClientId(row?.value)
  if (!client) return new Response('Not found', { status: 404 })
  return new Response(`google.com, ${client.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
