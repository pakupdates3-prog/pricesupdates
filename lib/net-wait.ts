/** For the long imports: when the internet is off they wait for it instead of failing or stopping. */
const PROBES = ['https://www.google.com/generate_204', 'https://www.cloudflare.com/cdn-cgi/trace']

export async function online(): Promise<boolean> {
  for (const url of PROBES) {
    try {
      await fetch(url, { signal: AbortSignal.timeout(20000), cache: 'no-store' })
      return true
    } catch {
      // try the next address
    }
  }
  return false
}

/** resolves when the internet works (or the import is stopped); returns true if it had to wait */
export async function waitForInternet(stopped: () => boolean, add: (m: string) => void): Promise<boolean> {
  if (await online()) return false
  add('Internet is off. Waiting; the import continues by itself.')
  while (!stopped()) {
    for (let t = 0; t < 30 && !stopped(); t++) await new Promise((r) => setTimeout(r, 1000))
    if (await online()) {
      add('Internet is back. Continuing.')
      break
    }
  }
  return true
}
