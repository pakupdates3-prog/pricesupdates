import prisma from '@/lib/db'
import { VERIFY_FILES_KEY, isValidVerifyFileName, safeJson, type VerifyFile } from '@/lib/seo-verification'

export const dynamic = 'force-dynamic'

/** Serves admin-configured verification files (reached through rewrites in next.config.js). */
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const name = params.name
  if (!isValidVerifyFileName(name)) return new Response('Not found', { status: 404 })

  const row = await prisma.setting.findUnique({ where: { key: VERIFY_FILES_KEY } })
  const file = safeJson<VerifyFile[]>(row?.value, []).find((f) => f.name === name)
  if (!file) return new Response('Not found', { status: 404 })

  const type = name.endsWith('.xml') ? 'application/xml; charset=utf-8' : 'text/html; charset=utf-8'
  return new Response(file.content, {
    headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=300' },
  })
}
