import { readUpload } from '@/lib/media/storage'

export const dynamic = 'force-dynamic'

const SAFE_PATH = /^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/

/**
 * Serves images uploaded after the last build (and survives redeploys via the database copy).
 * Files that existed at build time are still served directly by Next from public/uploads.
 */
export async function GET(_req: Request, { params }: { params: { path: string[] } }) {
  const rel = (params.path || []).join('/')
  if (!rel || rel.includes('..') || !SAFE_PATH.test(rel)) return new Response('Not found', { status: 404 })

  const file = await readUpload(rel)
  if (!file) return new Response('Not found', { status: 404 })

  return new Response(new Uint8Array(file.buffer), {
    headers: {
      'Content-Type': file.mimeType,
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
