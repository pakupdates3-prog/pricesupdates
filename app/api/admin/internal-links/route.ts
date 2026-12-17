import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireStaff } from '@/lib/require-admin'
import { anchorsFor, applyLink, findMention, insertRelatedParagraph, internalLinkCount, linksTo, postUrl, relatedParagraph, relatedTemplate, renderRelatedTemplate, suggestOutbound } from '@/lib/internal-links'

export const dynamic = 'force-dynamic'

const MAX_LINKS = 8

/** The logged-in id may not exist in the users table (temporary admin login); fall back to the post's own author. */
async function revisionAuthor(userId: string, postId: string): Promise<string | null> {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } })
  if (u) return u.id
  const p = await prisma.post.findUnique({ where: { id: postId }, select: { authorId: true } })
  return p?.authorId ?? null
}

interface Plan {
  sourceId: string
  title: string
  slug: string
  text: Array<{ targetId: string; targetTitle: string; targetSlug: string; anchor: string; context: string }>
  line: { targets: Array<{ id: string; title: string; slug: string }>; template: string } | null
}

/** What the tool WOULD do for one article. Nothing is saved here: the admin reviews it first. */
async function planFor(postId: string): Promise<Plan | null> {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, title: true, slug: true, content: true, seo: { select: { focusKeyword: true } } },
  })
  if (!post) return null
  const brand = post.title.trim().split(/\s+/)[0]
  const pool = await prisma.post.findMany({
    where: { id: { not: post.id }, title: { startsWith: brand } },
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: { id: true, title: true, slug: true, status: true, seo: { select: { focusKeyword: true } } },
  })
  const candidates = pool.map((c) => ({ id: c.id, title: c.title, slug: c.slug, status: c.status, focusKeyword: c.seo?.focusKeyword }))
  const suggestions = suggestOutbound(post, candidates)
  let count = internalLinkCount(post.content)
  const text: Plan['text'] = []
  const related: Array<{ id: string; title: string; slug: string }> = []
  for (const sg of suggestions) {
    if (count + text.length >= MAX_LINKS) break
    if (sg.type === 'mention') text.push({ targetId: sg.targetId, targetTitle: sg.targetTitle, targetSlug: sg.targetSlug, anchor: sg.anchor, context: sg.context || '' })
    else if (related.length < 3 && count + text.length + related.length < MAX_LINKS) related.push({ id: sg.targetId, title: sg.targetTitle, slug: sg.targetSlug })
  }
  if (text.length === 0 && related.length === 0) return null
  return { sourceId: post.id, title: post.title, slug: post.slug, text, line: related.length ? { targets: related, template: relatedTemplate(post.slug) } : null }
}

/** Applies the plan the admin approved (after any edits). One revision per article. */
async function commitPlan(p: any, userId: string): Promise<{ title: string; applied: number; skipped: string[] }> {
  const post = await prisma.post.findUnique({ where: { id: String(p?.sourceId || '') }, select: { id: true, title: true, content: true, excerpt: true, slug: true } })
  if (!post) return { title: '', applied: 0, skipped: ['Article not found'] }
  let html = post.content
  let count = internalLinkCount(html)
  let applied = 0
  const skipped: string[] = []
  for (const it of Array.isArray(p.text) ? p.text : []) {
    const target = await prisma.post.findUnique({ where: { id: String(it.targetId || '') }, select: { id: true, slug: true, title: true } })
    const anchor = String(it.anchor || '').trim()
    if (!target || target.id === post.id || anchor.length < 3 || anchor.length > 150) { skipped.push('Invalid item'); continue }
    if (linksTo(html, target.slug)) { skipped.push(target.title + ': already linked'); continue }
    if (count >= MAX_LINKS) { skipped.push(target.title + ': link limit reached'); continue }
    const next = applyLink(html, anchor, postUrl(target.slug))
    if (!next) { skipped.push(target.title + ': the phrase "' + anchor + '" is not in a normal paragraph'); continue }
    html = next
    count++
    applied++
  }
  const ids: string[] = Array.isArray(p.line?.targetIds) ? p.line.targetIds.map(String).slice(0, 3) : []
  if (ids.length) {
    const targets = (await prisma.post.findMany({ where: { id: { in: ids } }, select: { id: true, slug: true, title: true } })).filter(
      (t) => t.id !== post.id && !linksTo(html, t.slug)
    )
    const template = String(p.line?.template || '').trim()
    if (targets.length && template.includes('{links}') && template.length <= 300 && count + targets.length <= MAX_LINKS) {
      html = insertRelatedParagraph(html, renderRelatedTemplate(template, targets.map((t) => ({ title: t.title, url: postUrl(t.slug) }))))
      applied += targets.length
      count += targets.length
    } else if (targets.length) {
      skipped.push('Related line skipped (it must contain {links}, stay under 300 characters and the article may not exceed ' + MAX_LINKS + ' links)')
    }
  }
  if (applied > 0) {
    const by = await revisionAuthor(userId, post.id)
    if (by) {
      await prisma.postRevision.create({
        data: { postId: post.id, title: post.title, content: post.content, excerpt: post.excerpt, authorId: by, note: 'Before approved internal links' },
      })
    }
    await prisma.post.update({ where: { id: post.id }, data: { content: html } })
  }
  return { title: post.title, applied, skipped }
}

/**
 * GET ?q=&page=      list of posts with their number of outgoing internal links
 * GET ?postId=       suggestions: links this post should add, and posts that should link to it
 * POST               apply one suggested link (only where the anchor already exists in the text)
 */
export async function GET(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  const url = new URL(req.url)
  const postId = url.searchParams.get('postId')

  if (!postId) {
    const q = (url.searchParams.get('q') || '').trim()
    const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
    const take = 25
    const where: any = q ? { OR: [{ title: { contains: q } }, { slug: { contains: q } }] } : {}
    const [total, rows] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * take,
        take,
        select: { id: true, title: true, slug: true, status: true, content: true },
      }),
    ])
    return NextResponse.json({
      total,
      page,
      pages: Math.max(1, Math.ceil(total / take)),
      posts: rows.map((p) => ({ id: p.id, title: p.title, slug: p.slug, status: p.status, outLinks: internalLinkCount(p.content) })),
    })
  }

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, title: true, slug: true, content: true, seo: { select: { focusKeyword: true } } },
  })
  if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

  // candidates: same brand first (first word of the title), then the most recent others
  const brand = post.title.trim().split(/\s+/)[0]
  const pool = await prisma.post.findMany({
    where: { id: { not: post.id } },
    orderBy: [{ createdAt: 'desc' }],
    take: 400,
    select: { id: true, title: true, slug: true, status: true, seo: { select: { focusKeyword: true } } },
  })
  const sameBrand = await prisma.post.findMany({
    where: { id: { not: post.id }, title: { startsWith: brand } },
    take: 300,
    select: { id: true, title: true, slug: true, status: true, seo: { select: { focusKeyword: true } } },
  })
  const seen = new Set<string>()
  const candidates = [...sameBrand, ...pool]
    .filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)))
    .map((c) => ({ id: c.id, title: c.title, slug: c.slug, status: c.status, focusKeyword: c.seo?.focusKeyword }))

  const outbound = suggestOutbound(post, candidates)

  // inbound: other articles (same brand, newest) whose text already mentions this post and do not link to it yet
  const sources = await prisma.post.findMany({
    where: { id: { not: post.id }, title: { startsWith: brand } },
    orderBy: { createdAt: 'desc' },
    take: 120,
    select: { id: true, title: true, slug: true, content: true },
  })
  const myAnchors = anchorsFor({ id: post.id, title: post.title, slug: post.slug, focusKeyword: post.seo?.focusKeyword })
  const inbound: any[] = []
  let alreadyLinkedFrom = 0
  for (const s of sources) {
    if (linksTo(s.content, post.slug)) {
      alreadyLinkedFrom++
      continue
    }
    for (const a of myAnchors) {
      const hit = findMention(s.content, a)
      if (hit) {
        inbound.push({ sourceId: s.id, sourceTitle: s.title, anchor: a, context: hit.context })
        break
      }
    }
    if (inbound.length >= 12) break
  }

  return NextResponse.json({
    post: { id: post.id, title: post.title, slug: post.slug, outLinks: internalLinkCount(post.content), url: postUrl(post.slug) },
    outbound,
    inbound,
    alreadyLinkedFrom,
    maxLinks: MAX_LINKS,
  })
}

export async function POST(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  const body = await req.json().catch(() => null)
  // 0) MANUAL PAIR: the admin picked two articles; suggest the words to link in both directions
  if (body?.action === 'pair' && body?.aId && body?.bId && body.aId !== body.bId) {
    const [pa, pb] = await Promise.all(
      [body.aId, body.bId].map((id: string) => prisma.post.findUnique({ where: { id: String(id) }, select: { id: true, title: true, slug: true, content: true, seo: { select: { focusKeyword: true } } } }))
    )
    if (!pa || !pb) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    const dir = (src: typeof pa, tgt: typeof pb) => {
      const t = tgt.title.replace(/\s+/g, ' ').trim()
      const w = t.split(' ')
      const cands = new Set<string>(anchorsFor({ id: tgt.id, title: tgt.title, slug: tgt.slug, focusKeyword: tgt.seo?.focusKeyword }))
      if (w.length >= 2) cands.add(w.slice(1).join(' '))
      if (w.length >= 3) cands.add(w.slice(-2).join(' '))
      if (w.length >= 2) cands.add(w[w.length - 1])
      cands.add(t + ' price')
      const mentions: Array<{ anchor: string; context: string }> = []
      for (const a of Array.from(cands)) {
        if (a.length < 3) continue
        const hit = findMention(src.content, a)
        if (hit) mentions.push({ anchor: a, context: hit.context })
      }
      return {
        sourceId: src.id, sourceTitle: src.title,
        targetId: tgt.id, targetTitle: tgt.title,
        linked: linksTo(src.content, tgt.slug),
        outLinks: internalLinkCount(src.content),
        mentions: mentions.slice(0, 5),
      }
    }
    return NextResponse.json({ ok: true, a: dir(pa, pb), b: dir(pb, pa) })
  }

  // 1) PLAN: what would be linked (nothing is saved)
  if (body?.action === 'plan' && body?.sourceId) {
    const plan = await planFor(String(body.sourceId))
    return NextResponse.json({ ok: true, plans: plan ? [plan] : [] })
  }
  if (body?.action === 'plan-all') {
    const offset = Math.max(0, Number(body.offset) || 0)
    const limit = Math.min(10, Math.max(1, Number(body.limit) || 5))
    const total = await prisma.post.count()
    const batch = await prisma.post.findMany({ orderBy: { createdAt: 'asc' }, skip: offset, take: limit, select: { id: true } })
    const plans: Plan[] = []
    for (const b of batch) {
      const p = await planFor(b.id)
      if (p) plans.push(p)
    }
    const next = offset + batch.length
    return NextResponse.json({ ok: true, total, processed: next, done: next >= total || batch.length === 0, plans })
  }
  // 2) COMMIT: apply only what the admin approved (and edited)
  if (body?.action === 'commit' && Array.isArray(body.plans)) {
    const results = []
    for (const p of body.plans.slice(0, 60)) results.push(await commitPlan(p, auth.userId))
    return NextResponse.json({ ok: true, results, applied: results.reduce((n, r) => n + r.applied, 0) })
  }

  const sourceId = String(body?.sourceId || '')
  const targetId = String(body?.targetId || '')
  const anchor = String(body?.anchor || '').trim()
  if (!sourceId || !targetId || anchor.length < 3 || anchor.length > 150) {
    return NextResponse.json({ error: 'sourceId, targetId and anchor are required' }, { status: 400 })
  }
  const [source, target] = await Promise.all([
    prisma.post.findUnique({ where: { id: sourceId }, select: { id: true, title: true, content: true, excerpt: true, authorId: true } }),
    prisma.post.findUnique({ where: { id: targetId }, select: { id: true, slug: true } }),
  ])
  if (!source || !target || source.id === target.id) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  if (linksTo(source.content, target.slug)) return NextResponse.json({ error: 'This article already links to that page.' }, { status: 409 })
  if (internalLinkCount(source.content) >= MAX_LINKS) {
    return NextResponse.json({ error: `This article already has ${MAX_LINKS} internal links. More would look unnatural.` }, { status: 409 })
  }
  const targetFull = await prisma.post.findUnique({ where: { id: target.id }, select: { title: true, slug: true } })
  const next =
    body?.mode === 'custom' && targetFull
      ? (String(body.template || '').includes('{links}') && String(body.template).length <= 300
          ? insertRelatedParagraph(source.content, renderRelatedTemplate(String(body.template), [{ title: anchor, url: postUrl(targetFull.slug) }]))
          : null)
      : body?.mode === 'sentence' && targetFull
      ? insertRelatedParagraph(source.content, relatedParagraph([{ title: targetFull.title, url: postUrl(targetFull.slug) }], source.id))
      : applyLink(source.content, anchor, postUrl(target.slug))
  if (!next) return NextResponse.json({ error: 'That phrase was not found in a normal paragraph (it may be inside a heading, table or link).' }, { status: 422 })

  const by = await revisionAuthor(auth.userId, source.id)
  if (by) {
    await prisma.postRevision.create({
      data: { postId: source.id, title: source.title, content: source.content, excerpt: source.excerpt, authorId: by, note: 'Before adding internal link' },
    })
  }
  await prisma.post.update({ where: { id: source.id }, data: { content: next } })
  return NextResponse.json({ ok: true, outLinks: internalLinkCount(next) })
}
