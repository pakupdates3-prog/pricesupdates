/**
 * Internal-link suggestions. Deterministic and conservative so links stay natural:
 *  - a link is only ever placed on text that ALREADY appears in the article (no stuffed anchors);
 *  - never inside headings, tables, existing links, scripts or styles;
 *  - never to the same target twice, never to the article itself.
 */

export interface LinkCandidate {
  id: string
  title: string
  slug: string
  focusKeyword?: string | null
  status?: string
}

const SKIP_TAGS = new Set(['a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'script', 'style', 'button', 'summary', 'title', 'table', 'select', 'textarea', 'code', 'pre'])
const VOID = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'source', 'wbr'])

export const postUrl = (slug: string) => `/posts/${slug}`

/** hrefs already used inside the article */
export function existingHrefs(html: string): string[] {
  return Array.from(html.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)).map((m) => m[1])
}

export function internalLinkCount(html: string): number {
  return existingHrefs(html).filter((h) => h.startsWith('/') || /pricesupdates\.com/i.test(h)).length
}

export function linksTo(html: string, slug: string): boolean {
  return existingHrefs(html).some((h) => h.split('?')[0].replace(/\/$/, '').endsWith('/' + slug) || h.split('?')[0] === '/' + slug)
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Anchor texts for a target, best first: full model name, then the name without the brand. */
export function anchorsFor(c: LinkCandidate): string[] {
  const title = c.title.replace(/\s+/g, ' ').trim()
  const out: string[] = [title]
  const words = title.split(' ')
  if (words.length >= 3) out.push(words.slice(1).join(' '))
  const fk = (c.focusKeyword || '').trim()
  if (fk && fk.toLowerCase() !== title.toLowerCase() && fk.split(' ').length >= 2) out.push(fk)
  return Array.from(new Set(out)).filter((a) => a.length >= 5)
}

/** matches the anchor as a whole phrase, not as the start of a longer model name (S25 vs S25 Ultra) */
function anchorRegex(anchor: string): RegExp {
  return new RegExp(`(?<![\\w+-])${esc(anchor)}(?![\\w+-])(?!\\s+(?:Ultra|Plus|Pro|Max|Mini|Lite|FE|Edge|Fold|Flip|\\+))`, 'i')
}

function tokenize(html: string) {
  return html.split(/(<!--[\s\S]*?-->|<[^>]+>)/)
}

/** Finds the first allowed text occurrence. Returns a readable context snippet, or null. */
export function findMention(html: string, anchor: string): { context: string } | null {
  const re = anchorRegex(anchor)
  const skipDepth = new Map<string, number>()
  let skipping = 0
  for (const part of tokenize(html)) {
    if (part.startsWith('<!--')) continue
    if (part.startsWith('<')) {
      const m = part.match(/^<\s*(\/?)\s*([a-zA-Z0-9]+)/)
      if (!m) continue
      const closing = !!m[1]
      const name = m[2].toLowerCase()
      if (SKIP_TAGS.has(name) && !VOID.has(name) && !part.endsWith('/>')) {
        const d = skipDepth.get(name) || 0
        if (closing && d > 0) {
          skipDepth.set(name, d - 1)
          skipping--
        } else if (!closing) {
          skipDepth.set(name, d + 1)
          skipping++
        }
      }
      continue
    }
    if (skipping > 0) continue
    const hit = part.match(re)
    if (hit && hit.index !== undefined) {
      const start = Math.max(0, hit.index - 60)
      const end = Math.min(part.length, hit.index + hit[0].length + 60)
      return { context: (start > 0 ? '…' : '') + part.slice(start, end).replace(/\s+/g, ' ') + (end < part.length ? '…' : '') }
    }
  }
  return null
}

/** Wraps the first allowed occurrence of anchor in a link. Returns the new html, or null if none. */
export function applyLink(html: string, anchor: string, url: string): string | null {
  const re = anchorRegex(anchor)
  const parts = tokenize(html)
  const skipDepth = new Map<string, number>()
  let skipping = 0
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]
    if (part.startsWith('<!--')) continue
    if (part.startsWith('<')) {
      const m = part.match(/^<\s*(\/?)\s*([a-zA-Z0-9]+)/)
      if (!m) continue
      const closing = !!m[1]
      const name = m[2].toLowerCase()
      if (SKIP_TAGS.has(name) && !VOID.has(name) && !part.endsWith('/>')) {
        const d = skipDepth.get(name) || 0
        if (closing && d > 0) {
          skipDepth.set(name, d - 1)
          skipping--
        } else if (!closing) {
          skipDepth.set(name, d + 1)
          skipping++
        }
      }
      continue
    }
    if (skipping > 0) continue
    const hit = part.match(re)
    if (hit && hit.index !== undefined) {
      parts[i] =
        part.slice(0, hit.index) +
        `<a href="${url}">${hit[0]}</a>` +
        part.slice(hit.index + hit[0].length)
      return parts.join('')
    }
  }
  return null
}

const BRANDISH = (t: string) => t.trim().split(/\s+/)[0]?.toLowerCase() || ''

export interface Suggestion {
  targetId: string
  targetTitle: string
  targetSlug: string
  type: 'mention' | 'related'
  anchor: string
  context?: string
  reason: string
  score: number
}

/** Links this article could carry towards other articles. */
export function suggestOutbound(source: { id: string; title: string; content: string }, candidates: LinkCandidate[]): Suggestion[] {
  const out: Suggestion[] = []
  const brand = BRANDISH(source.title)
  const srcWords = new Set(source.title.toLowerCase().split(/\s+/))
  for (const c of candidates) {
    if (c.id === source.id) continue
    if (linksTo(source.content, c.slug)) continue
    let found: { anchor: string; context: string } | null = null
    for (const a of anchorsFor(c)) {
      const hit = findMention(source.content, a)
      if (hit) {
        found = { anchor: a, context: hit.context }
        break
      }
    }
    const sameBrand = BRANDISH(c.title) === brand
    const overlap = c.title.toLowerCase().split(/\s+/).filter((w) => srcWords.has(w)).length
    if (found) {
      out.push({
        targetId: c.id,
        targetTitle: c.title,
        targetSlug: c.slug,
        type: 'mention',
        anchor: found.anchor,
        context: found.context,
        reason: 'This article already mentions it in the text, so the link reads naturally.',
        score: 10 + (sameBrand ? 3 : 0) + overlap,
      })
    } else if (sameBrand && overlap >= 2) {
      out.push({
        targetId: c.id,
        targetTitle: c.title,
        targetSlug: c.slug,
        type: 'related',
        anchor: anchorsFor(c)[0] || c.title,
        reason: 'Same brand and a close model. Mention it in a sentence (for example in a comparison) and link that phrase.',
        score: 3 + overlap,
      })
    }
  }
  out.sort((a, b) => b.score - a.score)
  const mentions = out.filter((s) => s.type === 'mention').slice(0, 8)
  const related = out.filter((s) => s.type === 'related').slice(0, 6)
  return [...mentions, ...related]
}
