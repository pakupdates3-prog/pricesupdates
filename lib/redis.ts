/**
 * Redis client singleton with graceful null-fallback.
 * All functions return safe defaults when Redis is not configured.
 */
import Redis from 'ioredis'

let _redis: Redis | null = null

if (process.env.REDIS_URL) {
  try {
    _redis = new Redis(process.env.REDIS_URL, {
      retryStrategy: (times: number) => {
        if (times >= 3) { console.warn('[Redis] Max retries reached. Disabling.'); return null }
        return Math.min(times * 200, 2000)
      },
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    })
    _redis.on('connect', () => console.log('[Redis] Connected.'))
    _redis.on('error',   (err: Error) => console.warn('[Redis] Error:', err.message))
    _redis.connect().catch((err: Error) => console.warn('[Redis] Connect failed:', err.message))
  } catch (err) {
    console.warn('[Redis] Init failed:', (err as Error).message)
    _redis = null
  }
} else {
  console.info('[Redis] REDIS_URL not set — caching disabled.')
}

export const redis = _redis
export function isRedisConfigured(): boolean {
  return _redis !== null && _redis.status === 'ready'
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (!_redis) return null
  try {
    const raw = await _redis.get(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch { return null }
}

export async function cacheSet<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
  if (!_redis) return
  try {
    const serialized = JSON.stringify(value)
    if (ttlSeconds) await _redis.set(key, serialized, 'EX', ttlSeconds)
    else await _redis.set(key, serialized)
  } catch (err) { console.warn(`[Redis] cacheSet(${key}) error:`, (err as Error).message) }
}

export async function cacheDel(key: string): Promise<void> {
  if (!_redis) return
  try { await _redis.del(key) } catch { /* silent */ }
}

export async function cacheExists(key: string): Promise<boolean> {
  if (!_redis) return false
  try { return (await _redis.exists(key)) === 1 } catch { return false }
}

export async function cacheGetOrSet<T>(
  key: string,
  fn: () => Promise<T>,
  ttlSeconds?: number
): Promise<T> {
  const cached = await cacheGet<T>(key)
  if (cached !== null) return cached
  const value = await fn()
  await cacheSet(key, value, ttlSeconds)
  return value
}

export async function invalidatePattern(pattern: string): Promise<void> {
  if (!_redis) return
  try {
    const keys = await _redis.keys(pattern)
    if (keys.length > 0) await _redis.del(...keys)
  } catch { /* silent */ }
}

export default _redis
