import axios, { AxiosRequestConfig, AxiosResponse } from 'axios'

/**
 * Polite access to GSMArena: one request at a time with a pause between requests, and when the site answers
 * "429 Too Many Requests" every further request waits until the time the site asked for has passed.
 * No retries, no workarounds: if the site says wait, we wait.
 */
type State = { nextAllowed: number; cooldownUntil: number; chain: Promise<unknown> }
const g = globalThis as unknown as { __gsmGuard?: State }
const state: State = (g.__gsmGuard ||= { nextAllowed: 0, cooldownUntil: 0, chain: Promise.resolve() })

const MIN_GAP_MS = 4000
const JITTER_MS = 2500
const MAX_COOLDOWN_MS = 12 * 60 * 60 * 1000

export function gsmCooldownLeftMs(): number {
  return Math.max(0, state.cooldownUntil - Date.now())
}

export function gsmCooldownText(): string {
  const ms = gsmCooldownLeftMs()
  if (!ms) return ''
  const min = Math.ceil(ms / 60000)
  return min >= 90 ? `${Math.round(min / 60)} hour(s)` : `${min} minute(s)`
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function gsmGet(url: string, config: AxiosRequestConfig = {}): Promise<AxiosResponse> {
  const run = async (): Promise<AxiosResponse> => {
    if (gsmCooldownLeftMs() > 0) {
      throw new Error(`GSMARENA_COOLDOWN: GSMArena asked us to wait; about ${gsmCooldownText()} left.`)
    }
    const wait = state.nextAllowed - Date.now()
    if (wait > 0) await sleep(wait)
    try {
      return await axios.get(url, config)
    } catch (err: any) {
      if (err?.response?.status === 429) {
        const ra = parseInt(String(err.response.headers?.['retry-after'] || ''), 10)
        const ms = Math.min(MAX_COOLDOWN_MS, (Number.isFinite(ra) && ra > 0 ? ra * 1000 : 30 * 60 * 1000))
        state.cooldownUntil = Date.now() + ms
        throw new Error(`GSMARENA_COOLDOWN: GSMArena answered 429; paused for about ${gsmCooldownText()}.`)
      }
      throw err
    } finally {
      state.nextAllowed = Date.now() + MIN_GAP_MS + Math.floor(Math.random() * JITTER_MS)
    }
  }
  // queue so that requests never overlap
  const p = state.chain.then(run, run)
  state.chain = p.catch(() => undefined)
  return p
}
