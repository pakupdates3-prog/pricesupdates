import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

/** Small JSON files on disk: catalogs of model names and already-read phone pages (so nothing is fetched twice). */
const ROOT = path.join(process.cwd(), '.cache', 'multisource')

function ensure(dir: string) {
  fs.mkdirSync(dir, { recursive: true })
}

export function readJson<T>(name: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, name), 'utf8')) as T
  } catch {
    return fallback
  }
}

export function writeJson(name: string, value: unknown) {
  const file = path.join(ROOT, name)
  ensure(path.dirname(file))
  fs.writeFileSync(file, JSON.stringify(value))
}

const pageFile = (url: string) => 'pages/' + crypto.createHash('sha1').update(url).digest('hex') + '.json'
const PAGE_TTL_MS = 45 * 24 * 3600e3

export function readPage(url: string): Record<string, string> | null {
  const v = readJson<{ at: number; specs: Record<string, string> } | null>(pageFile(url), null)
  if (!v || Date.now() - v.at > PAGE_TTL_MS) return null
  return v.specs
}

export function writePage(url: string, specs: Record<string, string>) {
  writeJson(pageFile(url), { at: Date.now(), url, specs })
}
