import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/require-admin'
import {
  VERIFICATION_ENGINES,
  CUSTOM_META_KEY,
  VERIFY_FILES_KEY,
  safeJson,
  type MetaTag,
  type VerifyFile,
} from '@/lib/seo-verification'

export const dynamic = 'force-dynamic'

/** Fetches the live site and reports whether each saved verification tag/file is really being served. */
export async function POST(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  const origin = (process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin).replace(/\/$/, '')
  const rows = await prisma.setting.findMany({ where: { group: 'seo' } })
  const map: Record<string, string> = {}
  rows.forEach((r) => (map[r.key] = r.value))

  let html = ''
  let homeStatus = 0
  try {
    const res = await fetch(`${origin}/?_vcheck=${Date.now()}`, {
      cache: 'no-store',
      headers: { 'user-agent': 'SiteVerificationSelfCheck/1.0' },
    })
    homeStatus = res.status
    html = await res.text()
  } catch {
    return NextResponse.json({ error: `Could not reach ${origin}` }, { status: 502 })
  }

  const hasTag = (name: string, content: string) => {
    const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`<meta[^>]*name=["']${esc(name)}["'][^>]*content=["']${esc(content)}["']`, 'i').test(html) ||
      new RegExp(`<meta[^>]*content=["']${esc(content)}["'][^>]*name=["']${esc(name)}["']`, 'i').test(html)
  }

  const results: { label: string; kind: string; ok: boolean; detail: string }[] = []

  for (const e of VERIFICATION_ENGINES) {
    const code = map[e.settingKey]
    if (!code) continue
    const ok = hasTag(e.metaName, code)
    results.push({ label: e.label, kind: 'meta tag', ok, detail: ok ? 'Found on the live homepage' : 'Not found on the live homepage yet' })
  }
  for (const t of safeJson<MetaTag[]>(map[CUSTOM_META_KEY], [])) {
    const ok = hasTag(t.name, t.content)
    results.push({ label: t.name, kind: 'meta tag', ok, detail: ok ? 'Found on the live homepage' : 'Not found on the live homepage yet' })
  }
  for (const f of safeJson<VerifyFile[]>(map[VERIFY_FILES_KEY], [])) {
    try {
      const r = await fetch(`${origin}/${f.name}?_vcheck=${Date.now()}`, { cache: 'no-store' })
      const body = r.ok ? await r.text() : ''
      const ok = r.ok && body.trim() === f.content.trim()
      results.push({ label: f.name, kind: 'file', ok, detail: ok ? 'File is being served correctly' : `Got HTTP ${r.status}` })
    } catch {
      results.push({ label: f.name, kind: 'file', ok: false, detail: 'Could not fetch the file' })
    }
  }

  return NextResponse.json({ origin, homeStatus, results })
}
