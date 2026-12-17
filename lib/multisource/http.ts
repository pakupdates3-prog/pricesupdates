import axios from 'axios'
import { readJson, writeJson } from './cache'

/**
 * Polite access for the Multi-Source section.
 *  - one request at a time per website, with a pause between requests
 *  - a website that answers 429 / 403 / a bot challenge is left alone for a while (no retries, no workarounds)
 * Nothing here is shared with the older importer code.
 */
type HostState = { nextAllowed: number; blockedUntil: number; reason: string; chain: Promise<unknown> }
const g = globalThis as unknown as { __msHosts?: Map<string, HostState> }
const hosts: Map<string, HostState> = (g.__msHosts ||= new Map())

const GAP: Record<string, [number, number]> = { 'www.gsmarena.com': [4000, 6500] }
const DEFAULT_GAP: [number, number] = [2500, 4500]

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

export class SourceBlocked extends Error {
  host: string
  constructor(host: string, msg: string) {
    super(msg)
    this.host = host
    this.name = 'SourceBlocked'
  }
}

/**
 * Your own limits per website (so it is never pushed into blocking us): pages per hour / per day and the pause between pages.
 * 0 = no limit. The counts are kept on disk, so they survive a restart.
 */
export interface Throttle { perHour: number; perDay: number; gapSec: number }
// A moderate limit for every website unless you change it. The pause between pages is random between the gap and 2x the gap.
const DEFAULT_THROTTLE: Throttle = { perHour: 120, perDay: 1000, gapSec: 4 }
const SAFE_DEFAULTS: Record<string, Throttle> = {
  // sites that already pushed back (429 / 403): slower and fewer pages
  'www.gsmarena.com': { perHour: 30, perDay: 250, gapSec: 12 },
  'www.smartprix.com': { perHour: 25, perDay: 150, gapSec: 10 },
  'hamariweb.com': { perHour: 20, perDay: 100, gapSec: 15 },
  'www.urdupoint.com': { perHour: 20, perDay: 100, gapSec: 15 },
  'www.91mobiles.com': { perHour: 20, perDay: 100, gapSec: 15 },
}
const THROTTLE_FILE = 'throttle.json'
const USAGE_FILE = 'usage.json'

export const getThrottle = (host: string): Throttle => {
  const all = readJson<Record<string, Throttle>>(THROTTLE_FILE, {})
  return all[host] || SAFE_DEFAULTS[host] || DEFAULT_THROTTLE
}
export function setThrottle(host: string, t: Partial<Throttle>) {
  const all = readJson<Record<string, Throttle>>(THROTTLE_FILE, {})
  const cur = getThrottle(host)
  const n = (v: unknown, d: number, max: number) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(max, Math.floor(Number(v)))) : d)
  all[host] = { perHour: n(t.perHour, cur.perHour, 100000), perDay: n(t.perDay, cur.perDay, 1000000), gapSec: n(t.gapSec, cur.gapSec, 600) }
  writeJson(THROTTLE_FILE, all)
}
const usageOf = (host: string): number[] => {
  const all = readJson<Record<string, number[]>>(USAGE_FILE, {})
  const day = Date.now() - 24 * 3600e3
  return (all[host] || []).filter((t) => t > day)
}
const recordUse = (host: string) => {
  const all = readJson<Record<string, number[]>>(USAGE_FILE, {})
  const day = Date.now() - 24 * 3600e3
  all[host] = [...(all[host] || []).filter((t) => t > day), Date.now()]
  writeJson(USAGE_FILE, all)
}
/** minutes until our own limit lets the next page through (0 = allowed now) */
function limitWaitMinutes(host: string): { minutes: number; why: string } {
  const t = getThrottle(host)
  const u = usageOf(host)
  const now = Date.now()
  let ms = 0
  let why = ''
  if (t.perHour > 0) {
    const h = u.filter((x) => x > now - 3600e3).sort((a, b) => a - b)
    if (h.length >= t.perHour) { ms = Math.max(ms, h[h.length - t.perHour] + 3600e3 - now); why = `your limit of ${t.perHour} pages per hour is reached` }
  }
  if (t.perDay > 0) {
    const d = [...u].sort((a, b) => a - b)
    if (d.length >= t.perDay) { const w = d[d.length - t.perDay] + 24 * 3600e3 - now; if (w > ms) { ms = w; why = `your limit of ${t.perDay} pages per day is reached` } }
  }
  return { minutes: ms > 0 ? Math.ceil(ms / 60000) : 0, why }
}
export function throttleInfo(host: string) {
  const u = usageOf(host)
  const now = Date.now()
  return { ...getThrottle(host), usedHour: u.filter((x) => x > now - 3600e3).length, usedDay: u.length }
}

const stateOf = (host: string): HostState => {
  let s = hosts.get(host)
  if (!s) {
    s = { nextAllowed: 0, blockedUntil: 0, reason: '', chain: Promise.resolve() }
    hosts.set(host, s)
  }
  return s
}

export function hostStatus(host: string): { blocked: boolean; minutesLeft: number; reason: string } {
  const s = stateOf(host)
  const left = Math.max(0, s.blockedUntil - Date.now())
  if (left > 0) return { blocked: true, minutesLeft: Math.ceil(left / 60000), reason: s.reason }
  const lim = limitWaitMinutes(host)
  if (lim.minutes > 0) return { blocked: true, minutesLeft: lim.minutes, reason: lim.why }
  return { blocked: false, minutesLeft: 0, reason: '' }
}

export function clearHostBlock(host: string) {
  const s = stateOf(host)
  s.blockedUntil = 0
  s.reason = ''
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function politeGet(url: string, timeout = 25000): Promise<string> {
  const host = new URL(url).host
  const s = stateOf(host)
  const run = async (): Promise<string> => {
    if (Date.now() < s.blockedUntil) throw new SourceBlocked(host, `${host} is paused (${s.reason}); about ${Math.ceil((s.blockedUntil - Date.now()) / 60000)} min left.`)
    const lim = limitWaitMinutes(host)
    if (lim.minutes > 0) throw new SourceBlocked(host, `${host} is paused (${lim.why}); it continues in about ${lim.minutes} min. This is your own limit, not a block.`)
    const wait = s.nextAllowed - Date.now()
    if (wait > 0) await sleep(wait)
    const th = getThrottle(host)
    const [lo, hi] = th.gapSec > 0 ? [th.gapSec * 1000, Math.round(th.gapSec * 2000)] : GAP[host] || DEFAULT_GAP
    recordUse(host)
    try {
      const r = await axios.get(url, {
        headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.7' },
        timeout,
        validateStatus: () => true,
        maxContentLength: 60e6,
        responseType: 'text',
        transformResponse: (d) => d,
      })
      const body = String(r.data ?? '')
      const challenge = r.headers['cf-mitigated'] || /<title>\s*Just a moment|Attention Required! \| Cloudflare/i.test(body.slice(0, 1500))
      if (r.status === 429) {
        const ra = parseInt(String(r.headers['retry-after'] || ''), 10)
        const ms = Math.min(12 * 3600e3, Number.isFinite(ra) && ra > 0 ? ra * 1000 : 30 * 60e3)
        s.blockedUntil = Date.now() + ms
        s.reason = 'asked us to wait (429)'
        throw new SourceBlocked(host, `${host} answered 429; paused for about ${Math.ceil(ms / 60000)} min.`)
      }
      if (challenge || r.status === 403 || r.status === 503) {
        s.blockedUntil = Date.now() + 6 * 3600e3
        s.reason = 'blocks automatic reading'
        throw new SourceBlocked(host, `${host} blocks automatic reading (status ${r.status}); skipped for 6 hours.`)
      }
      if (r.status >= 400) throw new Error(`HTTP ${r.status}`)
      return body
    } finally {
      s.nextAllowed = Date.now() + lo + Math.floor(Math.random() * (hi - lo))
    }
  }
  const p = s.chain.then(run, run)
  s.chain = p.catch(() => undefined)
  return p
}
