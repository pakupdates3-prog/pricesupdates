/**
 * Prisma client singleton — prevents multiple instances during hot-reload in dev.
 */
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

// Local development. The database allows only 500 NEW connections an hour (shared with the live site) and closes one
// that is idle for 20 seconds. So the dev server keeps a few connections and holds them open. (Only when the address
// does not already set a limit; the live site keeps its own settings.)
const POOL = 8
function devUrl(): string | undefined {
  const u = process.env.DATABASE_URL
  if (!u || process.env.NODE_ENV === 'production' || /connection_limit=/.test(u)) return undefined
  return u + (u.includes('?') ? '&' : '?') + `connection_limit=${POOL}&pool_timeout=120&connect_timeout=30`
}
const url = devUrl()

const READS = /^(find|count|aggregate|groupBy)/

/** local only: a dropped connection is tried again instead of failing the import */
function withRetry(client: PrismaClient) {
  client.$use(async (params, next) => {
    for (let attempt = 1; ; attempt++) {
      try {
        return await next(params)
      } catch (e: any) {
        const text = `${e?.code || e?.errorCode || ''} ${e?.message || ''}`
        // never reached the server: safe to repeat anything. Closed half way: only repeat reading.
        const retry = /P1001|P2024|Can't reach database/.test(text) || (/P1017|closed the connection/.test(text) && READS.test(params.action))
        if (!retry || attempt >= 6) throw e
        await new Promise((r) => setTimeout(r, attempt * 3000))
      }
    }
  })
  return client
}

/** asks the server to keep each pooled connection for an hour and touches it often, so none is thrown away */
function keepOpen(client: PrismaClient) {
  let busy = false
  setInterval(async () => {
    if (busy) return
    busy = true
    // side by side, so that every connection of the pool gets one
    await Promise.all(Array.from({ length: POOL }, () => client.$executeRawUnsafe('SET SESSION wait_timeout = 3600'))).catch(() => {})
    busy = false
  }, 15000).unref?.()
}

function create() {
  const client = new PrismaClient({
    ...(url ? { datasources: { db: { url } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })
  if (process.env.NODE_ENV === 'production') return client
  if (url) keepOpen(client)
  return withRetry(client)
}

export const prisma = globalForPrisma.prisma ?? create()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma
