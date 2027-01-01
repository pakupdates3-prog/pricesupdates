import { NextResponse } from 'next/server'
import { requireStaff } from '@/lib/require-admin'
import { SourceBlocked } from '@/lib/multisource/http'
import { LAPTOP_SOURCES, countLaptopCore, type LaptopSourceId } from '@/lib/laptops/sources'
import type { LaptopChoice } from '@/lib/laptops/job'
import { laptopOverview, publicLaptopJob, refreshList, waiting, readLaptop, startLaptopJob, stopLaptopJob } from '@/lib/laptops/job'

export const maxDuration = 300

export async function GET() {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  return NextResponse.json({ sources: laptopOverview(), job: publicLaptopJob() })
}

export async function POST(req: Request) {
  const auth = await requireStaff()
  if (!auth.ok) return auth.response
  const body = await req.json().catch(() => ({} as any))
  const source = LAPTOP_SOURCES.find((s) => s.id === body.source)?.id as LaptopSourceId | undefined
  const brand = String(body.brand || '').slice(0, 40)
  const choice: LaptopChoice | undefined = body.source === 'all' ? 'all' : source

  try {
    if (body.action === 'status') return NextResponse.json({ job: publicLaptopJob() })
    if (body.action === 'stop') { stopLaptopJob(); return NextResponse.json({ job: publicLaptopJob() }) }
    if (!choice) return NextResponse.json({ error: 'Choose a website.' }, { status: 400 })

    if (body.action === 'readlist') {
      if (!source) return NextResponse.json({ error: 'Choose one website.' }, { status: 400 })
      return NextResponse.json({ total: await refreshList(source) })
    }

    // shows what one laptop would look like; nothing is saved
    if (body.action === 'preview') {
      const item = waiting(choice, brand)[0]
      if (!item) return NextResponse.json({ error: 'No laptops are waiting. Press "Read list" first.' }, { status: 404 })
      const page = await readLaptop(item)
      return NextResponse.json({ name: page.name || item.name, url: item.url, image: page.image, specs: page.specs, extra: page.extra.length, enough: countLaptopCore(page.specs) >= 4 })
    }

    if (body.action === 'start') {
      const maxTotal = Math.max(1, Math.min(100000, Number(body.maxTotal) || 50))
      const port = Number(new URL(req.url).port) || 3000
      const r = startLaptopJob({ source: choice, brand, maxTotal, watch: !!body.watch }, req.headers.get('cookie') || '', port)
      return NextResponse.json({ ...r, job: publicLaptopJob() }, { status: r.ok ? 200 : 409 })
    }
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed' }, { status: e instanceof SourceBlocked ? 429 : 500 })
  }
}
