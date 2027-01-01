import { online, waitForInternet } from '@/lib/net-wait'
import { readJson, writeJson } from './cache'

/**
 * Auto-import that runs INSIDE the server (not in the browser tab), so closing the page does not stop it.
 * Its state is kept on disk; when the server starts again (restart, crash, laptop reboot + start) a job that was
 * running continues by itself. Only "Stop" turns it off. It signs in with the session of the person who pressed Start.
 */
export interface JobSettings { sources: string[]; minSources: number; brand: string; maxTotal: number; gap: number; waitMin: number }
export interface JobState {
  running: boolean
  settings?: JobSettings
  cookie?: string
  port?: number
  stat: { saved: number; same: number; skipped: number; failed: number }
  done: number
  status: string
  log: string[]
  startedAt?: string
  updatedAt?: string
}

const FILE = 'auto-job.json'
const g = globalThis as unknown as { __autoJob?: { active: boolean; stop: boolean } }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const blank = (): JobState => ({ running: false, stat: { saved: 0, same: 0, skipped: 0, failed: 0 }, done: 0, status: '', log: [] })

export const loadJob = (): JobState => ({ ...blank(), ...readJson<Partial<JobState>>(FILE, {}) })
const save = (s: JobState) => { s.updatedAt = new Date().toISOString(); writeJson(FILE, s) }
/** safe view for the browser (never the cookie) */
export const publicJob = (): Omit<JobState, 'cookie'> & { alive: boolean } => {
  const { cookie: _c, ...rest } = loadJob()
  return { ...rest, alive: !!g.__autoJob?.active }
}

export function startJob(settings: JobSettings, cookie: string, port: number): { ok: boolean; error?: string } {
  if (g.__autoJob?.active) return { ok: false, error: 'Already running on the server.' }
  const s: JobState = { ...blank(), running: true, settings, cookie, port, startedAt: new Date().toISOString() }
  save(s)
  void runLoop()
  return { ok: true }
}

export function stopJob() {
  const s = loadJob()
  s.running = false
  s.status = 'Stopping...'
  save(s)
  if (g.__autoJob) g.__autoJob.stop = true
}

/** called once when the server starts: continue a job that was running when the server went down */
export async function resumeJobIfNeeded() {
  const s = loadJob()
  if (!s.running || g.__autoJob?.active) return
  s.log = [`↻ Server restarted, continuing automatically.`, ...s.log].slice(0, 250)
  s.status = 'Server restarted, continuing...'
  save(s)
  void runLoop()
}

async function runLoop() {
  if (g.__autoJob?.active) return
  g.__autoJob = { active: true, stop: false }
  const ctl = g.__autoJob
  let st = loadJob()
  // every save also notices a "Stop" written by stopJob (it flips running to false on disk)
  const set = (fn: (s: JobState) => void) => {
    fn(st)
    if (!loadJob().running) { st.running = false; ctl.stop = true }
    save(st)
  }
  const add = (m: string) => set((s) => { s.log = [m, ...s.log].slice(0, 250) })
  const settings = st.settings!
  const ports = [...new Set([st.port || 3000, Number(process.env.PORT) || 3000, 3000, 3001, 3002])]
  let base = ''

  // find the address of this server (it may still be starting)
  for (let i = 0; i < 90 && !ctl.stop && !base; i++) {
    for (const p of ports) {
      try { const r = await fetch(`http://127.0.0.1:${p}/api/auth/session`, { signal: AbortSignal.timeout(8000) }); if (r.ok) { base = `http://127.0.0.1:${p}`; break } } catch { /* not up yet */ }
    }
    if (!base) await sleep(2000)
  }

  const api = async (body: unknown) => {
    try {
      const res = await fetch(base + '/api/admin/multisource', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie: st.cookie || '' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(290000),
      })
      return { ok: res.ok, status: res.status, d: (await res.json().catch(() => ({}))) as any }
    } catch (e: any) { return { ok: false, status: 0, d: { error: e?.message || 'Network error' } } }
  }
  const wait = async (seconds: number, label?: string) => {
    for (let t = seconds; t > 0 && !ctl.stop; t--) {
      if (label && t % 30 === 0) set((s) => { s.status = `${label}: ${Math.ceil(t / 60)} min left` })
      await sleep(1000)
    }
  }

  try {
    let netFails = 0
    let pausedRounds = 0
    const skip = new Set<string>()
    while (!ctl.stop && base && st.done < settings.maxTotal) {
      await waitForInternet(() => ctl.stop, add)
      const batch: { key: string; name: string }[] = []
      for (let p = 1; p <= 12 && batch.length < 25 && !ctl.stop; p++) {
        const r = await api({ action: 'groups', sources: settings.sources, brand: settings.brand, filter: 'new', minSources: settings.minSources, page: p, hideSkipped: true })
        if (r.status === 401 || r.status === 403) { add('⛔ Your login expired. Open the admin page, sign in and press Start again.'); ctl.stop = true; break }
        if (!r.ok) { netFails++; add('… Server not ready, waiting: ' + String(r.d.error || r.status).slice(0, 80)); await wait(Math.min(120, 10 * netFails)); break }
        netFails = 0
        const items: { key: string; name: string }[] = r.d.items || []
        batch.push(...items.filter((x) => !skip.has(x.key)))
        if (items.length < 50) break
      }
      if (ctl.stop) break
      if (!batch.length) {
        if (netFails) continue
        add('Nothing left to import with these settings.'); set((s) => { s.status = '' }); break
      }
      for (const it of batch) {
        if (ctl.stop || st.done >= settings.maxTotal) break
        await waitForInternet(() => ctl.stop, add)
        if (ctl.stop) break
        set((s) => { s.status = `Importing ${it.name} (${s.done + 1}/${settings.maxTotal})` })
        const r = await api({ action: 'import', key: it.key, sources: settings.sources, dryRun: false, skipIfOnSite: true })
        if (r.status === 401 || r.status === 403) { add('⛔ Your login expired. Open the admin page, sign in and press Start again.'); ctl.stop = true; break }
        if (r.status === 0) { // server restarting / busy: do not mark the phone as bad, just try again
          netFails++; add(`… ${it.name}: server busy, will retry`); await wait(Math.min(120, 10 * netFails)); continue
        }
        // database unavailable (hourly connection limit etc.): the phone is fine, wait and let a later pass take it
        if (r.status >= 500 && /prisma|max_connections|database/i.test(String(r.d.error || ''))) {
          add(`… ${it.name}: database not available, waiting 10 min`); await wait(600, 'Waiting for the database'); continue
        }
        netFails = 0
        // failed because the internet dropped: do not mark the phone as bad
        if (!r.ok && !(await online())) continue
        const srcs =(r.d.used || []).map((u: any) => u.label).join(' + ') || 'no source'
        if (r.ok) {
          const dup = !!r.d.saved?.isDuplicate
          set((s) => { s.stat.saved += dup ? 0 : 1; s.stat.same += dup ? 1 : 0 })
          add(dup ? `🔁 ${it.name}: already on the site` : `✓ ${it.name}: saved as Draft [${srcs}]`)
          pausedRounds = 0
          if (dup && !(r.d.used || []).length) continue
          set((s) => { s.done++ })
        } else {
          skip.add(it.key)
          const errs: { error: string }[] = r.d.errors || []
          const allPaused = errs.length > 0 && errs.every((e) => /paused|blocks automatic|429|limit/i.test(e.error))
          if (allPaused) {
            set((s) => { s.stat.failed++ })
            skip.delete(it.key)
            if (++pausedRounds >= 3) {
              if (settings.waitMin <= 0) { add('⛔ Sources are paused by their limits. Stopped on purpose.'); ctl.stop = true; break }
              add(`⏸ Sources are paused by their limits. Waiting ${settings.waitMin} min, then continuing.`)
              await wait(settings.waitMin * 60, 'Waiting for the limits to reset')
              pausedRounds = 0
            }
          } else {
            add(`– ${it.name}: skipped (${String(r.d.error || 'not enough real specs').slice(0, 90)})`)
            set((s) => { s.stat.skipped++; s.done++ })
            continue
          }
        }
        await wait(Math.max(1, settings.gap))
      }
    }
  } catch (e: any) {
    add('✗ Stopped by an error: ' + String(e?.message || e).slice(0, 120))
  }

  const userStopped = ctl.stop
  st = loadJob()
  if (!base && !userStopped) { st.log = ['⛔ Could not reach the server address. Press Start again.', ...st.log].slice(0, 250); st.running = false; st.status = '' }
  else if (userStopped || st.running === false) { st.running = false; st.status = ''; st.log = ['Stopped. Press Start to continue.', ...st.log].slice(0, 250) }
  else { st.running = false; st.status = ''; st.log = ['Finished.', ...st.log].slice(0, 250) }
  save(st)
  g.__autoJob = { active: false, stop: false }
}
