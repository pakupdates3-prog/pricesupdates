/**
 * Prisma client singleton — prevents multiple instances during hot-reload in dev.
 */
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

// Local development: the auto-import, the bulk update and the page itself all talk to the database at the same time,
// and Prisma's default pool (5 connections, 10 s wait) runs out. Give the dev pool more room (only when the address
// does not already set it). The live site keeps its own settings.
function devUrl(): string | undefined {
  const u = process.env.DATABASE_URL
  if (!u || process.env.NODE_ENV === 'production' || /connection_limit=/.test(u)) return undefined
  return u + (u.includes('?') ? '&' : '?') + 'connection_limit=10&pool_timeout=60'
}
const url = devUrl()

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(url ? { datasources: { db: { url } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma
