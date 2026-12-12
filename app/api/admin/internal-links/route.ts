import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireStaff } from '@/lib/require-admin'
import { anchorsFor, applyLink, findMention, internalLinkCount, linksTo, postUrl, suggestOutbound } from '@/lib/internal-links'

export const dynamic = 'force-dynamic'

const MAX_LINKS = 8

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
  const next = applyLink(source.content, anchor, postUrl(target.slug))
  if (!next) return NextResponse.json({ error: 'That phrase was not found in a normal paragraph (it may be inside a heading, table or link).' }, { status: 422 })

  await prisma.postRevision.create({
    data: { postId: source.id, title: source.title, content: source.content, excerpt: source.excerpt, authorId: auth.userId, note: 'Before adding internal link' },
  })
  await prisma.post.update({ where: { id: source.id }, data: { content: next } })
  return NextResponse.json({ ok: true, outLinks: internalLinkCount(next) })
}
