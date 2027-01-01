import * as cheerio from 'cheerio'
import { parseAnyPage } from './manual'
import type { Specs } from './sources'

/**
 * For websites you add yourself (often review articles): keeps only rows whose label is a phone spec,
 * so related links and price tables never reach a post, and renames the labels to the site's field names.
 */
const SPEC_LABEL = /^(display|screen|resolution|refresh|chipset|processor|cpu|gpu|ram|storage|internal|memory|rear|main|back|front|selfie|camera|video|battery|charging|durability|protection|build|software|os\b|operating|size|weight|dimensions|network|sim|wi-?fi|wlan|bluetooth|gps|nfc|usb|sensors|colou?rs?|speakers?|audio|card|ip rating)/i
// a heading glued to its first label ("DisplayDisplay Size") is not a field name
const isSpec = (label: string) => label.length <= 30 && SPEC_LABEL.test(label) && !/^([a-z]{4,})\1/i.test(label)

export function parseArticlePage(html: string): { specs: Specs; raw: Specs } {
  const $ = cheerio.load(html)
  // comparison tables (several phones side by side) would give another phone's values
  $('table').filter((_, t) => $(t).find('tr').first().children().length > 3).remove()
  // some websites explain each label inside its own cell ("Width<p>About the width…</p>"): keep only the label
  $('table tr > td:first-child > p').filter((_, p) => !!$(p).parent().clone().children('p').remove().end().text().trim()).remove()
  $('table td br').replaceWith(', ') // several values on separate lines must not run together
  const page = parseAnyPage($.html())

  const raw: Specs = {}
  for (const [k, v] of Object.entries(page.raw)) if (isSpec(k.split('|').pop() || '')) raw[k] = v

  const specs: Specs = {}
  for (const [k, v] of Object.entries(page.specs)) if (isSpec(k)) specs[k] = v

  const find = (re: RegExp) => Object.entries(specs).find(([k]) => re.test(k))?.[1] || ''
  const put = (k: string, v: string | undefined) => {
    if (v && !specs[k]) specs[k] = v.trim()
  }

  const display = find(/^(display|screen)$/i)
  put('Display Size', display.match(/(\d\.\d{1,2})\s*(?:-\s*)?(?:inch(?:es)?|")/i)?.[1]?.concat(' inches'))
  put('Resolution', display.match(/\d{3,4}\s*[x×]\s*\d{3,4}/)?.[0])
  put('Display Type', display.match(/(?:LTPO\s+)?(?:Super\s+)?(?:Dynamic\s+)?(?:AMOLED|P-?OLED|OLED|IPS LCD|LCD)/i)?.[0])
  put('Refresh Rate', display.match(/(\d{2,3})\s*Hz/i)?.[1]?.concat(' Hz'))

  const memory = find(/^(ram\s*[\/&]\s*storage|memory)$/i)
  if (memory) {
    const ram = memory.match(/(\d{1,2})\s*GB/i)?.[1]
    const sizes = (memory.match(/\d{2,4}\s*GB|\d\s*TB/gi) || []).filter((s) => /TB/i.test(s) || parseInt(s, 10) >= 64)
    const storage = Array.from(new Set(sizes.map((s) => s.replace(/\s+/g, '').toUpperCase()))).join(' / ')
    if (ram && Number(ram) <= 24) put('RAM', `${ram}GB`)
    if (storage) {
      put('Storage', storage)
      put('Internal', ram ? `${storage}, ${ram}GB RAM` : storage)
    }
  }

  put('Main Camera', find(/^(rear|main|back)\s*cameras?$/i))
  put('Selfie Camera', find(/^(front|selfie)\s*cameras?$/i))
  put('OS', find(/^(software|operating system)$/i))
  const size = find(/^(size|dimensions)\b/i)
  put('Dimensions', size.match(/[\d.]+\s*[x×]\s*[\d.]+\s*[x×]\s*[\d.]+\s*mm/i)?.[0])
  put('Weight', (find(/^weight$/i) || size).match(/\b(\d{3}(?:\.\d)?)\s*g\b/i)?.[0])
  put('Technology', find(/^network/i).match(/^(?:[2345]G(?:\s*LTE)?)/i)?.[0])

  return { specs, raw }
}
