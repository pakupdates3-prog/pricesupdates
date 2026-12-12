/**
 * Shared utility functions for the Global AI Price Intelligence CMS.
 */
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { createHash, randomBytes } from 'crypto'
import sanitizeHtmlLib from 'sanitize-html'

// ---------------------------------------------------------------------------
// Tailwind helper
// ---------------------------------------------------------------------------
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

// ---------------------------------------------------------------------------
// String helpers
// ---------------------------------------------------------------------------
export function createSlug(text: string): string {
  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - 3).trimEnd() + '…'
}

export function extractDomain(url: string): string {
  try { return new URL(url).hostname } catch { return url }
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
}

export function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('')
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

// ---------------------------------------------------------------------------
// Sanitization (server-safe, no DOM)
// ---------------------------------------------------------------------------
export function sanitizeHtml(html: string): string {
  // Allow-list sanitizer (sanitize-html): no scripts, iframes, event handlers or javascript: URLs.
  const safeStyle = [/^(?!.*(url\(|expression|javascript|@import|behavior)).*$/i]
  const styleProps = [
    'color', 'background', 'background-color', 'font-size', 'font-weight', 'font-style', 'text-align',
    'text-decoration', 'line-height', 'margin', 'margin-top', 'margin-bottom', 'margin-left', 'margin-right',
    'padding', 'padding-top', 'padding-bottom', 'padding-left', 'padding-right', 'border', 'border-radius',
    'border-collapse', 'border-color', 'border-width', 'border-style', 'width', 'max-width', 'height',
    'display', 'vertical-align', 'white-space', 'list-style',
  ]
  return sanitizeHtmlLib(html || '', {
    allowedTags: [
      'p', 'br', 'b', 'i', 'em', 'strong', 'u', 's', 'del', 'ins', 'ul', 'ol', 'li', 'blockquote',
      'pre', 'code', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'img', 'figure', 'figcaption',
      'table', 'thead', 'tbody', 'tfoot', 'caption', 'colgroup', 'col', 'tr', 'th', 'td', 'span',
      'div', 'section', 'article', 'aside', 'hr', 'sub', 'sup', 'small', 'mark', 'kbd', 'dl', 'dt',
      'dd', 'details', 'summary',
    ],
    allowedAttributes: {
      '*': ['class', 'id', 'style', 'title', 'lang', 'dir'],
      a: ['href', 'target', 'rel', 'name'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      th: ['colspan', 'rowspan', 'scope'],
      td: ['colspan', 'rowspan'],
      ol: ['start', 'type'],
    },
    allowedStyles: { '*': Object.fromEntries(styleProps.map((p) => [p, safeStyle])) },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https'] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName: string, attribs: Record<string, string>) => ({
        tagName,
        attribs: attribs.target === '_blank' ? { ...attribs, rel: 'noopener noreferrer' } : attribs,
      }),
    },
  })
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------
export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch { return false }
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// ---------------------------------------------------------------------------
// Security
// ---------------------------------------------------------------------------
export function generateToken(length = 32): string {
  return randomBytes(length).toString('hex')
}

export function hashValue(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------
export function formatCurrency(amount: number, currencyCode: string, locale = 'en-US'): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${currencyCode} ${amount.toLocaleString(locale)}`
  }
}

export function formatDate(date: Date | string | number, locale = 'en-US'): string {
  const d = new Date(date)
  if (isNaN(d.getTime())) return 'Invalid date'
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(d)
}

export function formatRelativeDate(date: Date | string | number): string {
  const d = new Date(date)
  if (isNaN(d.getTime())) return 'Invalid date'
  const diffMs = d.getTime() - Date.now()
  const abs = Math.abs(diffMs)
  const sign = diffMs < 0 ? -1 : 1
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
  const MINUTE = 60_000, HOUR = 3_600_000, DAY = 86_400_000
  const WEEK = 604_800_000, MONTH = 2_592_000_000, YEAR = 31_536_000_000
  if (abs < MINUTE)  return 'just now'
  if (abs < HOUR)    return rtf.format(sign * Math.round(abs / MINUTE),  'minute')
  if (abs < DAY)     return rtf.format(sign * Math.round(abs / HOUR),    'hour')
  if (abs < WEEK)    return rtf.format(sign * Math.round(abs / DAY),     'day')
  if (abs < MONTH)   return rtf.format(sign * Math.round(abs / WEEK),    'week')
  if (abs < YEAR)    return rtf.format(sign * Math.round(abs / MONTH),   'month')
  return rtf.format(sign * Math.round(abs / YEAR), 'year')
}

export function estimateReadingTime(text: string, wpm = 200): number {
  const wordCount = stripHtml(text).trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(wordCount / wpm))
}

// ---------------------------------------------------------------------------
// Price intelligence
// ---------------------------------------------------------------------------
export type PriceDirection = 'up' | 'down' | 'unchanged'
export interface PriceChange {
  amount: number
  percentage: number
  direction: PriceDirection
}

export function getPriceChange(oldPrice: number, newPrice: number): PriceChange {
  if (oldPrice === 0) return { amount: newPrice, percentage: 0, direction: 'unchanged' }
  const amount = newPrice - oldPrice
  const percentage = Math.round(Math.abs((amount / oldPrice) * 100) * 100) / 100
  const direction: PriceDirection = amount > 0 ? 'up' : amount < 0 ? 'down' : 'unchanged'
  return { amount: Math.abs(amount), percentage, direction }
}

export function isSuspiciousPrice(current: number, newPrice: number, threshold = 0.30): boolean {
  if (current <= 0 || newPrice <= 0) return false
  return Math.abs(newPrice - current) / current > threshold
}

export type FreshnessStatus = 'FRESH' | 'RECENT' | 'AGING' | 'STALE'
export interface FreshnessConfig {
  freshHours: number
  recentHours: number
  agingHours: number
}

const DEFAULT_FRESHNESS: FreshnessConfig = { freshHours: 24, recentHours: 168, agingHours: 720 }

export function freshnessStatus(
  lastChecked: Date | string | number,
  config: Partial<FreshnessConfig> = {}
): FreshnessStatus {
  const cfg = { ...DEFAULT_FRESHNESS, ...config }
  const ageHours = (Date.now() - new Date(lastChecked).getTime()) / 3_600_000
  if (ageHours <= cfg.freshHours)  return 'FRESH'
  if (ageHours <= cfg.recentHours) return 'RECENT'
  if (ageHours <= cfg.agingHours)  return 'AGING'
  return 'STALE'
}

// ---------------------------------------------------------------------------
// Array / async helpers
// ---------------------------------------------------------------------------
export function chunkArray<T>(arr: T[], size: number): T[][] {
  if (size <= 0) throw new RangeError('Chunk size must be positive.')
  const chunks: T[][] = []
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size))
  return chunks
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export async function retry<T>(fn: () => Promise<T>, attempts = 3, delayMs = 500): Promise<T> {
  let lastError: unknown
  for (let i = 1; i <= attempts; i++) {
    try { return await fn() } catch (err) {
      lastError = err
      if (i < attempts) { console.warn(`[retry] Attempt ${i}/${attempts} failed. Retrying in ${delayMs}ms…`); await sleep(delayMs) }
    }
  }
  throw lastError
}

export function isServer(): boolean {
  return typeof window === 'undefined'
}

export function containsLink(text: string): boolean {
  const urlRegex = /(https?:\/\/|www\.|\b[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.(com|pk|org|net|io|co|in|edu|gov|xyz|biz|info|me|online|app|dev|tech|store|site|club|live|shop|vip|top)(\/[^\s]*)?)/i
  return urlRegex.test(text)
}
