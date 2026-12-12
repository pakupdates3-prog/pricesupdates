import type { CheerioAPI } from 'cheerio'

/**
 * Reads the real specification tables of a GSMArena device page, section by section.
 * Nothing is guessed: a field that the page does not contain is simply absent.
 */
export function parseGsmarenaSpecs($: CheerioAPI): Record<string, string> {
  const flat: Record<string, string> = {}
  const clean = (s: string) => s.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()

  $('#specs-list table').each((_, table) => {
    const section = clean($(table).find('th').first().text()).toLowerCase()
    $(table)
      .find('tr')
      .each((__, tr) => {
        $(tr).find('br').replaceWith(' + ')
        const ttl = clean($(tr).find('td.ttl').text())
        const nfo = clean($(tr).find('td.nfo').text())
        if (!nfo) return
        if (!ttl) {
          // continuation row (the title cell is empty): belongs to the previous row
          flat[`${section}|note`] = (flat[`${section}|note`] ? flat[`${section}|note`] + '; ' : '') + nfo
          return
        }
        flat[`${section}|${ttl.toLowerCase()}`] = nfo
      })
  })
  return flat
}

const first = (flat: Record<string, string>, keys: string[]) => {
  for (const k of keys) if (flat[k]) return flat[k]
  return ''
}

/** Turns the section-aware table into the plain keys the page builder understands. Empty values are omitted. */
export function normalizeGsmarenaSpecs(flat: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {}
  const put = (k: string, v: string) => {
    if (v && v.trim()) out[k] = v.trim()
  }

  const dType = flat['display|type']
  const dSize = flat['display|size']
  const dRes = flat['display|resolution']
  put('Display Type', dType || '')
  put('Display Size', (dSize || '').split(',')[0]) // "6.5 inches" (the rest is area/ratio)
  put('Resolution', (dRes || '').split(',')[0]) // "1080 x 2400 pixels"
  const hz = (dType || '').match(/(\d{2,3})\s*Hz/i)
  if (hz) put('Refresh Rate', `${hz[1]} Hz`)
  put('Protection', flat['display|protection'] || '')
  put('Display', [dType, (dSize || '').split(',')[0], (dRes || '').split(',')[0]].filter(Boolean).join(' · '))

  const mainCam = first(flat, ['main camera|single', 'main camera|dual', 'main camera|triple', 'main camera|quad', 'main camera|penta'])
  put('Main Camera', mainCam)
  put('Video', flat['main camera|video'] || '')
  const selfie = first(flat, ['selfie camera|single', 'selfie camera|dual'])
  put('Selfie Camera', selfie)

  put('Chipset', flat['platform|chipset'] || '')
  put('Processor', flat['platform|chipset'] || '')
  put('CPU', flat['platform|cpu'] || '')
  put('GPU', flat['platform|gpu'] || '')
  put('OS', flat['platform|os'] || '')

  put('Card slot', flat['memory|card slot'] || '')
  const internal = flat['memory|internal'] || ''
  put('Internal', internal)
  const stor = Array.from(new Set(internal.split(',').map((v) => (v.trim().match(/^(\d+(?:\.\d+)?\s*(?:GB|TB))/i) || [])[1]).filter(Boolean) as string[]))
  put('Storage', stor.length ? stor.join(' / ') : internal)
  // "128GB 6GB RAM, 256GB 8GB RAM"  ->  RAM list
  const rams = Array.from(new Set(Array.from(internal.matchAll(/(\d+(?:\.\d+)?)\s*GB\s*RAM/gi)).map((m) => `${m[1]}GB`)))
  if (rams.length) put('RAM', rams.join(' / ') + ' RAM')

  const battery = flat['battery|type'] || ''
  put('Battery', battery)
  put('Charging', flat['battery|charging'] || '')
  if (/wireless/i.test(flat['battery|charging'] || '')) {
    const w = (flat['battery|charging'] || '').match(/[^;,]*wireless[^;,]*/i)
    if (w) put('Wireless Charging', w[0].trim())
  }

  put('Technology', flat['network|technology'] || '')
  put('SIM', flat['body|sim'] || '')
  put('Dimensions', flat['body|dimensions'] || '')
  put('Weight', flat['body|weight'] || '')
  put('Build', flat['body|build'] || '')
  const ip = `${flat['body|note'] || ''} ${flat['body|build'] || ''}`.match(/IP\d{2}[^;,]*/i)
  if (ip) put('IP Rating', ip[0].trim())

  put('WLAN', flat['comms|wlan'] || '')
  put('Bluetooth', flat['comms|bluetooth'] || '')
  put('NFC', flat['comms|nfc'] || '')
  put('USB', flat['comms|usb'] || '')
  put('GPS', flat['comms|positioning'] || '')
  put('Sensors', flat['features|sensors'] || '')
  put('Loudspeaker', flat['sound|loudspeaker'] || '')
  put('3.5mm jack', flat['sound|3.5mm jack'] || '')
  put('Colors', flat['misc|colors'] || '')
  put('Price', flat['misc|price'] || '')
  put('Announced', flat['launch|announced'] || '')
  put('Status', flat['launch|status'] || '')
  return out
}

/** How many real facts we got: below this the page was blocked / not a spec page, so nothing must be saved. */
export function countRealSpecs(normalized: Record<string, string>): number {
  const keys = ['Display Type', 'Display Size', 'Main Camera', 'Chipset', 'OS', 'Internal', 'Battery', 'Dimensions', 'Weight', 'SIM', 'Technology']
  return keys.filter((k) => normalized[k]).length
}
