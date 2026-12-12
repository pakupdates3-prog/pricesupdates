import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/require-admin'
import {
  VERIFICATION_ENGINES,
  CUSTOM_META_KEY,
  VERIFY_FILES_KEY,
  SEO_SETTING_KEYS,
  extractVerificationCode,
  parseMetaTags,
  isValidVerifyFileName,
  safeJson,
  type MetaTag,
  type VerifyFile,
} from '@/lib/seo-verification'

export const dynamic = 'force-dynamic'

async function save(key: string, value: string) {
  if (!value) {
    await prisma.setting.deleteMany({ where: { key } })
    return
  }
  await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value, group: 'seo', isPublic: true },
  })
}

export async function GET() {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  const rows = await prisma.setting.findMany({ where: { key: { in: SEO_SETTING_KEYS } } })
  const map: Record<string, string> = {}
  rows.forEach((r) => (map[r.key] = r.value))

  return NextResponse.json({
    siteTitle: map['seo_site_title'] || '',
    defaultDescription: map['seo_default_description'] || '',
    engines: Object.fromEntries(VERIFICATION_ENGINES.map((e) => [e.id, map[e.settingKey] || ''])),
    customMeta: safeJson<MetaTag[]>(map[CUSTOM_META_KEY], []),
    files: safeJson<VerifyFile[]>(map[VERIFY_FILES_KEY], []),
  })
}

export async function POST(req: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  const body = await req.json().catch(() => ({}))
  const errors: string[] = []

  // 1. Per-engine codes
  for (const engine of VERIFICATION_ENGINES) {
    if (body.engines && engine.id in body.engines) {
      const code = extractVerificationCode(String(body.engines[engine.id] ?? ''))
      if (code === null) {
        errors.push(`${engine.label}: invalid code. Paste only the code, or the full <meta> tag.`)
      } else {
        await save(engine.settingKey, code)
      }
    }
  }

  // 2. Any other <meta> tags (other search engines / tools)
  if (typeof body.customMetaRaw === 'string') {
    const tags = parseMetaTags(body.customMetaRaw)
    if (body.customMetaRaw.trim() && tags.length === 0) {
      errors.push('Other meta tags: nothing valid found. Paste full tags like <meta name="x" content="y" />.')
    } else {
      await save(CUSTOM_META_KEY, tags.length ? JSON.stringify(tags) : '')
    }
  }

  // 3. Verification files (google123.html, BingSiteAuth.xml, ...)
  if (Array.isArray(body.files)) {
    const files: VerifyFile[] = []
    for (const f of body.files) {
      const name = String(f?.name ?? '').trim()
      const content = String(f?.content ?? '')
      if (!name && !content.trim()) continue
      if (!isValidVerifyFileName(name)) {
        errors.push(`File "${name}": not a recognised verification file name (e.g. google1234abcd.html, BingSiteAuth.xml).`)
        continue
      }
      if (!content.trim() || content.length > 5000) {
        errors.push(`File "${name}": content is empty or too long.`)
        continue
      }
      files.push({ name, content })
    }
    await save(VERIFY_FILES_KEY, files.length ? JSON.stringify(files) : '')
  }

  // 4. Defaults
  if (typeof body.siteTitle === 'string') await save('seo_site_title', body.siteTitle.trim().slice(0, 120))
  if (typeof body.defaultDescription === 'string') {
    await save('seo_default_description', body.defaultDescription.trim().slice(0, 320))
  }

  if (errors.length) return NextResponse.json({ success: false, errors }, { status: 400 })
  return NextResponse.json({ success: true })
}
