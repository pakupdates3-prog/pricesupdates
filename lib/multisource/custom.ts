import fs from 'fs'
import path from 'path'
import * as cheerio from 'cheerio'
import { readJson, writeJson } from './cache'
import { politeGet } from './http'
import { parseArticlePage } from './article-specs'
import { SOURCES, type Source, type CatItem } from './sources'

/**
 * Websites you add yourself (a link to a list of phones). One generic reader handles them:
 * it takes the phone links of a list page, follows "next page", and reads the specs table of each phone page.
 * If a website refuses automatic reading it is paused by itself; remove it from the page if it does not work.
 */
export interface CustomSource { id: string; label: string; listUrl: string; contains: string; addedAt: number }
const FILE = 'custom-sources.json'
export const loadCustom = (): CustomSource[] => readJson<CustomSource[]>(FILE, [])

const titleCase = (s: string) => s.replace(/[-_]+/g, ' ').replace(/\b([a-z])/g, (m) => m.toUpperCase()).trim()
const absUrl = (href: string, base: string) => { try { return new URL(href, base).href } catch { return '' } }
const hostKey = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return '' } }

const NOT_PHONE = /\/(category|categories|tag|tags|author|authors|page|feed|wp-|login|register|about|contact|privacy|terms|search|compare|brand|brands|news|blog|deals?|cart|checkout|my-account)(\/|$)/i
const MEDIA = /\.(jpe?g|png|gif|webp|svg|pdf|css|js|xml|ico)(\?|$)/i

/** "vivo-v80-lite-price-in-pakistan-specs" -> "Vivo V80 Lite" */
function nameFromSlug(slug: string): string {
  // some websites end the link with their own record number ("...-pro-16182"); model numbers are 4 digits at most
  const s = decodeURIComponent(slug).toLowerCase().replace(/\.(html?|php)$/, '').replace(/[-_]\d{5,}$/, '')
  const cut = s.split(/-(?:price|prices|specs?|specifications?|review|reviews|launched|launch|official|features|full|detailed|and|vs|comparison|in-pakistan|pakistan)(?:-|$)/)[0]
  return titleCase(cut || s)
}

export function makeSource(c: CustomSource): Source {
  const host = (() => { try { return new URL(c.listUrl).hostname } catch { return '' } })()
  return {
    id: c.id, label: c.label, short: c.label.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '?', priority: 20, host,
    async brands() {
      return [{ name: 'All phones (list pages)', url: c.listUrl }]
    },
    async scanPage(_brand, url): Promise<{ items: CatItem[]; next: string | null }> {
      const $ = cheerio.load(await politeGet(url))
      $('script, style, noscript, nav, header, footer, aside, .sidebar, .widget, .menu, .breadcrumb, .breadcrumbs').remove()
      const items: CatItem[] = []
      const seen = new Set<string>()
      const here = hostKey(c.listUrl)
      $('a[href]').each((_, a) => {
        let h = absUrl($(a).attr('href') || '', url).split('#')[0]
        if (!h || MEDIA.test(h) || hostKey(h) !== here) return
        const u = new URL(h)
        if (u.search && !c.contains) return
        const p = u.pathname.replace(/\/+$/, '')
        const last = p.split('/').filter(Boolean).pop() || ''
        if (!last || last.length < 5 || NOT_PHONE.test(p + '/') || h.replace(/\/+$/, '') === url.replace(/\/+$/, '') || h.replace(/\/+$/, '') === c.listUrl.replace(/\/+$/, '')) return
        if (c.contains && !h.includes(c.contains)) return
        if (seen.has(h)) return
        seen.add(h)
        if (/^(best|top|how|why|what|new-|latest|upcoming)|calculator|newsletter|guide|tips|tricks|^vs-|-vs-|compare|comparison|list-of|under-\d|deals?$/i.test(last)) return
        if (!/\d/.test(last) && !/price|spec|review/i.test(last)) return
        // a link that is only a code ("/model/8c9c153") takes its name from the link text
        const coded = /^[0-9a-f]{6,10}$/i.test(last)
        const name = coded ? ($(a).text() || $(a).find('img').attr('alt') || '').replace(/\s+/g, ' ').trim().slice(0, 80) : nameFromSlug(last)
        if (name.length < 3) return
        items.push({ name, url: h, brand: '' })
      })
      let next = $('a[rel=next], a.next, .next a, .pagination a.next').first().attr('href') || ''
      if (!next) $('a').each((_, a) => { if (!next && /^(next|older|›|»|next ›|next »)$/i.test($(a).text().trim())) next = $(a).attr('href') || '' })
      let nextUrl = next ? absUrl(next, url) : ''
      if (!nextUrl && items.length >= 8) {
        const m = url.match(/\/page\/(\d+)\/?/)
        const root = url.replace(/\/page\/\d+\/?$/, '').replace(/\/?$/, '/')
        nextUrl = `${root}page/${(m ? Number(m[1]) : 1) + 1}/`
      }
      if (nextUrl === url) nextUrl = ''
      return { items, next: nextUrl || null }
    },
    parse: (html) => parseArticlePage(html).specs,
    raw: (html) => parseArticlePage(html).raw,
  }
}

/** Puts the websites you added after the built-in ones. Called at the start of every request. */
export function syncCustomSources() {
  const keep = SOURCES.filter((s) => !s.id.startsWith('c_'))
  SOURCES.length = 0
  SOURCES.push(...keep, ...loadCustom().map(makeSource))
}

export function addCustomSource(label: string, listUrl: string, contains: string): CustomSource {
  let u: URL
  try { u = new URL(listUrl) } catch { throw new Error('That is not a valid link. It must start with https://') }
  if (!/^https?:$/.test(u.protocol)) throw new Error('The link must start with https://')
  const list = loadCustom()
  const name = (label || u.hostname.replace(/^www\./, '').split('.')[0]).replace(/[^\w .-]/g, '').slice(0, 24).trim()
  const id = 'c_' + (name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'site') + (list.some((x) => x.listUrl === u.href) ? '2' : '')
  if (list.some((x) => x.id === id && x.listUrl === u.href)) throw new Error('This list is already added.')
  const c: CustomSource = { id: list.some((x) => x.id === id) ? id + Date.now().toString(36).slice(-3) : id, label: name || 'Site', listUrl: u.href, contains: contains.trim().slice(0, 60), addedAt: Date.now() }
  list.push(c)
  writeJson(FILE, list)
  syncCustomSources()
  return c
}

export function removeCustomSource(id: string) {
  writeJson(FILE, loadCustom().filter((x) => x.id !== id))
  try { fs.unlinkSync(path.join(process.cwd(), '.cache', 'multisource', `catalog-${id}.json`)) } catch { /* not read yet */ }
  syncCustomSources()
}
