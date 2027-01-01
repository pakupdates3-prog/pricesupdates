import { online, waitForInternet } from '@/lib/net-wait'
import prisma from '@/lib/db'
import { createSlug } from '@/lib/utils'
import { readJson, writeJson } from '@/lib/multisource/cache'
import { politeGet, SourceBlocked } from '@/lib/multisource/http'
import { LAPTOP_SOURCES, readLaptopList, parseLaptopPage, countLaptopCore, type LaptopItem, type LaptopSourceId } from './sources'

/**
 * Laptop auto-import. It runs inside the server, saves everything as DRAFT and keeps its own list,
 * log and state, completely apart from the mobile importer.
 */
export type LaptopChoice = LaptopSourceId | 'all'
export interface LaptopSettings { source: LaptopChoice; brand: string; maxTotal: number; watch?: boolean }
export interface LaptopJob {
  running: boolean
  settings?: LaptopSettings
  cookie?: string
  port?: number
  stat: { saved: number; same: number; skipped: number; failed: number }
  done: number
  status: string
  log: string[]
}

const JOB = 'laptop-job.json'
const LIST = 'laptop-list.json'
const DONE = 'laptop-done.json'
const TIMES = 'laptop-list-times.json'
const DAY = 24 * 3600e3
/** Pakistan shops first (they have a PKR price), the big world catalog last */
const ORDER: LaptopSourceId[] = ['mega', 'laptophouse', 'laptoparena']
const sourcesOf = (c: LaptopChoice): LaptopSourceId[] => (c === 'all' ? ORDER : [c])
const g = globalThis as unknown as { __laptopJob?: { active: boolean; stop: boolean } }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const blank = (): LaptopJob => ({ running: false, stat: { saved: 0, same: 0, skipped: 0, failed: 0 }, done: 0, status: '', log: [] })

const loadJob = (): LaptopJob => ({ ...blank(), ...readJson<Partial<LaptopJob>>(JOB, {}) })
const saveJob = (s: LaptopJob) => writeJson(JOB, s)
const loadList = () => readJson<Partial<Record<LaptopSourceId, LaptopItem[]>>>(LIST, {})
const loadDone = () => readJson<Record<string, string>>(DONE, {})
const markDone = (url: string, how: string) => { const d = loadDone(); d[url] = how; writeJson(DONE, d) }

/** safe view for the browser (never the cookie) */
export const publicLaptopJob = () => {
  const { cookie: _c, ...rest } = loadJob()
  return { ...rest, alive: !!g.__laptopJob?.active }
}

/** laptops that were not tried yet, newest first */
export function waiting(source: LaptopChoice, brand = ''): LaptopItem[] {
  const done = loadDone()
  const list = loadList()
  return sourcesOf(source).flatMap((id) =>
    (list[id] || []).filter((x) => !done[x.url] && (!brand || x.brand === brand)).sort((a, b) => b.order - a.order)
  )
}

/** reads the lists that are missing or older than a day, so newly launched laptops are picked up */
async function refreshOld(choice: LaptopChoice, add: (m: string) => void) {
  for (const id of sourcesOf(choice)) {
    if (Date.now() - (readJson<Record<string, number>>(TIMES, {})[id] || 0) < DAY) continue
    try { add(`List of ${id}: ${await refreshList(id)} laptops`) } catch (e: any) { add(`List of ${id} could not be read: ${String(e?.message || e).slice(0, 80)}`) }
  }
}

export function laptopOverview() {
  const list = loadList()
  return LAPTOP_SOURCES.map((s) => {
    const items = waiting(s.id)
    const brands = new Map<string, number>()
    items.forEach((x) => brands.set(x.brand, (brands.get(x.brand) || 0) + 1))
    return {
      ...s,
      total: list[s.id]?.length || 0,
      waiting: items.length,
      brands: [...brands.entries()].map(([brand, count]) => ({ brand, count })).sort((a, b) => b.count - a.count),
    }
  })
}

export async function refreshList(source: LaptopSourceId): Promise<number> {
  const items = await readLaptopList(source)
  if (!items.length) throw new Error('No laptops were found in the list of this website.')
  const all = loadList()
  all[source] = items
  writeJson(LIST, all)
  writeJson(TIMES, { ...readJson<Record<string, number>>(TIMES, {}), [source]: Date.now() })
  return items.length
}

/** reads one laptop page and returns what would be saved */
export async function readLaptop(item: LaptopItem) {
  return parseLaptopPage(item.source, await politeGet(item.url, 30000))
}

export function startLaptopJob(settings: LaptopSettings, cookie: string, port: number): { ok: boolean; error?: string } {
  if (g.__laptopJob?.active) return { ok: false, error: 'Already running.' }
  if (!settings.watch && settings.source !== 'all' && !waiting(settings.source, settings.brand).length) return { ok: false, error: 'No laptops are waiting. Press "Read list" first.' }
  saveJob({ ...blank(), running: true, settings, cookie, port })
  void runLoop()
  return { ok: true }
}

export function stopLaptopJob() {
  const s = loadJob()
  s.running = false
  s.status = g.__laptopJob?.active ? 'Stopping after the current laptop...' : ''
  saveJob(s)
  if (g.__laptopJob) g.__laptopJob.stop = true
}

export async function resumeLaptopJobIfNeeded() {
  const s = loadJob()
  if (!s.running || g.__laptopJob?.active) return
  s.log = ['↻ Server restarted, continuing automatically.', ...s.log].slice(0, 250)
  saveJob(s)
  void runLoop()
}

async function runLoop() {
  if (g.__laptopJob?.active) return
  const ctl: { active: boolean; stop: boolean } = { active: true, stop: false }
  g.__laptopJob = ctl
  const st = loadJob()
  const settings = st.settings!
  const set = (fn: () => void) => {
    fn()
    if (!loadJob().running) { st.running = false; ctl.stop = true }
    saveJob(st)
  }
  const add = (m: string) => set(() => { st.log = [m, ...st.log].slice(0, 250) })
  const wait = async (seconds: number) => { for (let t = 0; t < seconds && !ctl.stop; t++) { await sleep(1000); if (!loadJob().running) ctl.stop = true } }

  const ports = [...new Set([st.port || 3000, Number(process.env.PORT) || 3000, 3000, 3001, 3002])]
  let base = ''
  for (let i = 0; i < 60 && !ctl.stop && !base; i++) {
    for (const p of ports) {
      try { const r = await fetch(`http://127.0.0.1:${p}/api/auth/session`, { signal: AbortSignal.timeout(8000) }); if (r.ok) { base = `http://127.0.0.1:${p}`; break } } catch { /* not up yet */ }
    }
    if (!base) await sleep(2000)
  }

  try {
    const tried = new Set<string>()
    let errorsInRow = 0
    // a website that reached its hourly limit rests while the others go on
    const resting = new Map<LaptopSourceId, number>()
    let checked = 0
    while (base && !ctl.stop && st.done < settings.maxTotal) {
      await waitForInternet(() => ctl.stop || !loadJob().running, add)
      if (ctl.stop || !loadJob().running) { ctl.stop = true; break }
      if (Date.now() - checked > 3600e3) { checked = Date.now(); await refreshOld(settings.source, add) }
      const open = waiting(settings.source, settings.brand).filter((x) => !tried.has(x.url))
      const item = open.find((x) => (resting.get(x.source) || 0) < Date.now())
      if (!item && open.length) { set(() => { st.status = 'Waiting for the website limits' }); await wait(300); continue }
      if (!item) {
        if (!settings.watch) { add('No more laptops are waiting with these settings.'); break }
        set(() => { st.status = 'All caught up. Looking for new laptops once a day.' })
        await wait(3600)
        continue
      }
      tried.add(item.url)
      set(() => { st.status = `Importing ${item.name} (${st.done + 1}/${settings.maxTotal})` })
      try {
        const page = await readLaptop(item)
        if (countLaptopCore(page.specs) < 4) {
          markDone(item.url, 'skipped')
          add(`– ${item.name}: skipped (too few real specs)`)
          set(() => { st.stat.skipped++; st.done++ })
          continue
        }
        const name = page.name || item.name
        // only the very same laptop counts as already there; another processor or memory is another product
        const same = await prisma.post.findFirst({ where: { OR: [{ slug: createSlug(name) }, { title: name }] }, select: { id: true } })
        if (same) {
          markDone(item.url, 'same')
          add(`🔁 ${name}: already on the site`)
          set(() => { st.stat.same++ })
          continue
        }
        const res = await fetch(base + '/api/specs/fetch-single', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', cookie: st.cookie || '' },
          body: JSON.stringify({ modelName: name, specs: page.specs, extraRows: page.extra, imageUrl: page.image, category: 'laptops', status: 'DRAFT', sourceMode: 'BULK', forceOverwrite: true }),
          signal: AbortSignal.timeout(290000),
        })
        if (res.status === 401 || res.status === 403) { add('⛔ Your login expired. Sign in and press Start again.'); break }
        const d = await res.json().catch(() => ({}))
        if (!res.ok || d.success === false) throw new Error(String(d.error || 'Save failed (' + res.status + ')'))
        markDone(item.url, 'saved')
        errorsInRow = 0
        add(`✓ ${name}: saved as Draft`)
        set(() => { st.stat.saved++; st.done++ })
      } catch (e: any) {
        const msg = String(e?.message || e)
        if (e instanceof SourceBlocked) {
          add(`⏸ ${msg}`)
          tried.delete(item.url)
          resting.set(item.source, Date.now() + 1800e3)
          continue
        }
        // no internet is not the laptop's fault: keep it for later
        if (!(await online())) { tried.delete(item.url); continue }
        add(`✗ ${item.name}: ${msg.slice(0, 120)}`)
        set(() => { st.stat.failed++ })
        if (/max_connections|prisma|database/i.test(msg)) { add('Database is not available, trying again in 1 min.'); tried.delete(item.url); await wait(60) }
        else if (++errorsInRow >= 8) { add('Many errors in a row, resting 10 min.'); errorsInRow = 0; await wait(600) }
      }
      await wait(4)
    }
  } catch (e: any) {
    add('✗ Stopped by an error: ' + String(e?.message || e).slice(0, 120))
  }
  if (!base) add('⛔ Could not reach the server address. Press Start again.')
  else add(ctl.stop ? 'Stopped. Press Start to continue.' : 'Finished.')
  st.running = false
  st.status = ''
  saveJob(st)
  g.__laptopJob = { active: false, stop: false }
}
