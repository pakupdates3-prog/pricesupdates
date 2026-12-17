import * as cheerio from 'cheerio'

export interface MergeResult {
  html: string
  added: string[] // "Group: Label"
  filled: string[]
}

const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase()

/**
 * Adds the specification rows that the OLD article is missing from the NEW article.
 * Existing values are never overwritten; only missing rows (or rows with an empty value) are added.
 */
export function mergeMissingSpecs(oldHtml: string, newHtml: string): MergeResult {
  const $o = cheerio.load(oldHtml, null, false)
  const $n = cheerio.load(newHtml, null, false)
  const added: string[] = []
  const filled: string[] = []

  $n('.spec-group').each((_, g) => {
    const groupTitle = norm($n(g).find('h3').first().text())
    const newRows = $n(g)
      .find('tr')
      .toArray()
      .map((tr) => ({ label: norm($n(tr).find('th').first().text()), html: $n.html(tr), value: $n(tr).find('td').first().text().trim() }))
      .filter((r) => r.label && r.value)
    if (!newRows.length) return

    let oldGroup = $o('.spec-group')
      .toArray()
      .find((x) => norm($o(x).find('h3').first().text()) === groupTitle)

    if (!oldGroup) {
      const last = $o('.spec-group').last()
      if (last.length) {
        last.after($n.html(g))
        newRows.forEach((r) => added.push(`${$n(g).find('h3').first().text().trim()}: ${r.label}`))
      }
      return
    }
    const tbody = $o(oldGroup).find('tbody').first()
    const existing = new Map<string, any>()
    $o(oldGroup)
      .find('tr')
      .each((__, tr) => {
        existing.set(norm($o(tr).find('th').first().text()), tr)
      })
    for (const r of newRows) {
      const hit = existing.get(r.label)
      if (!hit) {
        if (tbody.length) tbody.append(r.html)
        added.push(`${$n(g).find('h3').first().text().trim()}: ${r.label}`)
      } else if (!$o(hit).find('td').first().text().trim()) {
        $o(hit).find('td').first().text(r.value)
        filled.push(`${$n(g).find('h3').first().text().trim()}: ${r.label}`)
      }
    }
  })
  return { html: $o.html(), added, filled }
}

/** An article that still carries the old generator's invented defaults / demo leftovers. */
export function hasLegacyFabrication(html: string): boolean {
  return (
    /Copy mobile template code|Mobile price template demo|8GB \/ 12GB LPDDR5X|Titanium Gray, Black, Green, Violet|Verified Official|Mall of the Emirates|4\.8 \/ 5\.0 \(Community Score\)/i.test(html) ||
    /<img[^>]*\ssrc=""/i.test(html)
  )
}

/**
 * Adds what an older (already cleaned) article lacks from the freshly built one:
 * the in-depth editorial block and a real price (only when the old page still says "not announced").
 */
export function mergeEditorialAndPrice(oldHtml: string, newHtml: string): { html: string; added: string[] } {
  const $o = cheerio.load(oldHtml, null, false)
  const $n = cheerio.load(newHtml, null, false)
  const added: string[] = []

  const newEd = $n('#editorial').first()
  if (newEd.length && !$o('#editorial').length) {
    const html = $n.html(newEd)
    const anchor = $o('#pros-cons').first().length ? $o('#pros-cons').first() : $o('#faqs').first()
    if (anchor.length) anchor.before(html)
    else if ($o('main').length) $o('main').first().append(html)
    else $o.root().append(html)
    added.push('Editorial section')
  }

  const oldPrice = $o('.price-number').first()
  const newPrice = $n('.price-number').first()
  if (newPrice.length && /not announced/i.test(oldPrice.text()) && !/not announced/i.test(newPrice.text())) {
    oldPrice.text(newPrice.text())
    const ob = $o('.price-panel .badge').first()
    const nb = $n('.price-panel .badge').first()
    if (ob.length && nb.length) ob.text(nb.text())
    const matrix = $n('div:contains("GLOBAL BENCHMARK INTELLIGENCE")').filter((_, e) => $n(e).children('div').length > 1 && $n(e).find('table').length > 0).last()
    if (matrix.length && !$o('table:contains("USD Equivalent")').length) {
      const a = $o('#pros-cons').first().length ? $o('#pros-cons').first() : $o('#editorial').first()
      if (a.length) a.before($n.html(matrix))
    }
    added.push('Price')
  }
  return { html: $o.html(), added }
}
