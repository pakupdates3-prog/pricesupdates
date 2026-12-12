import fs from 'fs'
import path from 'path'
import { prisma } from '@/lib/db'

export const UPLOAD_ROOT = path.join(process.cwd(), 'public', 'uploads')

const MIME: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
}

export function mimeForPath(p: string): string | null {
  return MIME[path.extname(p).toLowerCase()] ?? null
}

/**
 * Save an uploaded file. It is written to disk (fast, served by Next) AND to the database,
 * because the app folder is rebuilt on every deploy and runtime files in public/ would be lost.
 */
export async function persistUpload(absPath: string, buffer: Buffer): Promise<void> {
  const rel = path.relative(UPLOAD_ROOT, absPath).split(path.sep).join('/')
  try {
    fs.mkdirSync(path.dirname(absPath), { recursive: true })
    fs.writeFileSync(absPath, buffer)
  } catch {
    // Disk may be read-only on some hosts; the database copy below is what guarantees persistence
  }
  const mimeType = mimeForPath(rel) || 'application/octet-stream'
  try {
    await prisma.mediaBlob.upsert({
      where: { path: rel },
      update: { data: buffer, mimeType },
      create: { path: rel, data: buffer, mimeType },
    })
  } catch (err) {
    // e.g. the media_blobs migration has not been applied yet: keep working with the disk copy only
    console.error('[media] could not store upload in database:', (err as Error).message)
  }
}

/** Read a stored upload by its path under /uploads (disk first, then database). */
export async function readUpload(rel: string): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const mimeType = mimeForPath(rel)
  if (!mimeType) return null

  const abs = path.join(UPLOAD_ROOT, rel)
  if (abs.startsWith(UPLOAD_ROOT + path.sep) && fs.existsSync(abs)) {
    return { buffer: fs.readFileSync(abs), mimeType }
  }
  try {
    const row = await prisma.mediaBlob.findUnique({ where: { path: rel } })
    return row ? { buffer: Buffer.from(row.data), mimeType: row.mimeType || mimeType } : null
  } catch {
    return null
  }
}
