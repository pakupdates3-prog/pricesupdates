import { compareMetrics, findRow, MetricResult, SpecGroup } from './specs'
import type { Kind } from './kinds'

export interface Device {
  id: string
  title: string
  slug: string
  status: string
  imageUrl?: string | null
  groups: SpecGroup[]
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const STYLE = `<style>
.cmp{font-family:inherit;line-height:1.6}
.cmp h2{margin:2rem 0 .75rem;font-size:1.5rem}
.cmp .cmp-hero{display:grid;grid-template-columns:1fr auto 1fr;gap:1rem;align-items:center;margin:1rem 0}
.cmp .cmp-card{border:1px solid #e2e8f0;border-radius:16px;padding:1rem;text-align:center;background:#fff}
.cmp .cmp-card img{max-width:160px;max-height:160px;width:auto;height:auto;margin:0 auto .5rem;display:block;object-fit:contain}
.cmp .cmp-card a{font-weight:700;font-size:1.1rem;text-decoration:none}
.cmp .cmp-vs{font-weight:800;font-size:1.25rem;color:#64748b}
.cmp .cmp-scroll{overflow-x:auto}
.cmp table{width:100%;border-collapse:collapse;font-size:.95rem}
.cmp th,.cmp td{padding:.6rem .75rem;border-bottom:1px solid #e2e8f0;text-align:left;vertical-align:top}
.cmp thead th{background:#f1f5f9}
.cmp td.win{background:#ecfdf5;font-weight:700;color:#047857}
.cmp .cmp-note{color:#64748b;font-size:.85rem}
.cmp .cmp-verdict{border-left:4px solid #059669;background:#f0fdf4;padding:.9rem 1.1rem;border-radius:8px}
.cmp details{border:1px solid #e2e8f0;border-radius:10px;padding:.7rem 1rem;margin:.5rem 0}
.cmp summary{cursor:pointer;font-weight:600}
@media(max-width:640px){.cmp .cmp-hero{grid-template-columns:1fr}.cmp .cmp-vs{text-align:center}}
</style>`

export function comparisonTitle(a: Device, b: Device) {
  return `${a.title} vs ${b.title}`
}

/** Plain facts only: every sentence is generated from numbers that exist in both articles. */
function verdictFor(a: Device, b: Device, rows: MetricResult[]) {
  const winsA = rows.filter((r) => r.winner === 'a')
  const winsB = rows.filter((r) => r.winner === 'b')
  const nm = (r: MetricResult) => (r.metric.name === 'RAM' ? 'RAM' : r.metric.name.toLowerCase())
  const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1])
  const phrase = (d: Device, wins: MetricResult[], _other: Device) => {
    const mineOf = (r: MetricResult) => (d === a ? r.aText : r.bText)
    const theirsOf = (r: MetricResult) => (d === a ? r.bText : r.aText)
    const high = wins.filter((r) => r.metric.dir === 'high').slice(0, 4).map((r) => `${nm(r)} (${mineOf(r)} vs ${theirsOf(r)})`)
    const low = wins.filter((r) => r.metric.dir === 'low').slice(0, 2).map((r) => `${nm(r)} (${mineOf(r)} vs ${theirsOf(r)})`)
    const bits: string[] = []
    if (high.length) bits.push('has the edge in ' + list(high))
    if (low.length) bits.push('is lighter, at ' + low.map((x) => x.replace(/^[a-z ]+ \(/, '').replace(/\)$/, '')).join(', '))
    return bits.join(' and ')
  }
  const parts: string[] = []
  if (winsA.length) parts.push(`${a.title} ${phrase(a, winsA, b)}.`)
  if (winsB.length) parts.push(`${b.title} ${phrase(b, winsB, a)}.`)
  if (!parts.length) parts.push('On the numbers that both listings share, these two are very close, so the choice comes down to the price and the features you care about.')
  let lead = ''
  if (winsA.length > winsB.length) lead = `${a.title} leads on ${winsA.length} of ${winsA.length + winsB.length} measurable points. `
  else if (winsB.length > winsA.length) lead = `${b.title} leads on ${winsB.length} of ${winsA.length + winsB.length} measurable points. `
  else if (winsA.length) lead = `Each one wins on the same number of measurable points. `
  return { text: lead + parts.join(' '), winsA: winsA.length, winsB: winsB.length }
}

function mergedGroups(a: Device, b: Device) {
  const names: string[] = []
  for (const g of [...a.groups, ...b.groups]) if (!names.includes(g.name)) names.push(g.name)
  return names.map((name) => {
    const ga = a.groups.find((g) => g.name === name)?.rows || []
    const gb = b.groups.find((g) => g.name === name)?.rows || []
    const labels: string[] = []
    for (const r of [...ga, ...gb]) if (!labels.some((l) => l.toLowerCase() === r.label.toLowerCase())) labels.push(r.label)
    const rows = labels.map((label) => ({
      label,
      a: ga.find((r) => r.label.toLowerCase() === label.toLowerCase())?.value || '',
      b: gb.find((r) => r.label.toLowerCase() === label.toLowerCase())?.value || '',
    }))
    return { name, rows }
  })
}

export function buildComparison(kind: Kind, a: Device, b: Device) {
  const title = `${comparisonTitle(a, b)}: Specs, Price & Differences`
  const metrics = compareMetrics(a.groups, b.groups)
  const verdict = verdictFor(a, b, metrics)
  const priceA = findRow(a.groups, /^price/i)
  const priceB = findRow(b.groups, /^price/i)
  const groups = mergedGroups(a, b)
  const link = (d: Device) => `/posts/${d.slug}`
  const img = (d: Device) => (d.imageUrl ? `<img src="${esc(d.imageUrl)}" alt="${esc(d.title)}" width="160" height="160" loading="lazy">` : '')

  const keyTable = metrics.length
    ? `<h2>Key differences</h2><div class="cmp-scroll"><table><thead><tr><th>Feature</th><th>${esc(a.title)}</th><th>${esc(b.title)}</th></tr></thead><tbody>${metrics
        .map(
          (r) =>
            `<tr><th scope="row">${esc(r.metric.name)}</th><td class="${r.winner === 'a' ? 'win' : ''}">${esc(r.aText)}</td><td class="${r.winner === 'b' ? 'win' : ''}">${esc(r.bText)}</td></tr>`
        )
        .join('')}</tbody></table></div><p class="cmp-note">Highlighted cells show the better value. Only numbers that appear in both listings are compared.</p>`
    : ''

  const specTables = groups
    .map(
      (g) =>
        `<h3>${esc(g.name)}</h3><div class="cmp-scroll"><table><tbody>${g.rows
          .map((r) => `<tr><th scope="row">${esc(r.label)}</th><td>${r.a ? esc(r.a) : '—'}</td><td>${r.b ? esc(r.b) : '—'}</td></tr>`)
          .join('')}</tbody></table></div>`
    )
    .join('')

  const faqs: Array<[string, string]> = [
    [`Which is better, ${a.title} or ${b.title}?`, verdict.text],
  ]
  const bat = metrics.find((r) => r.metric.name === 'Battery')
  if (bat) faqs.push([`Which has the bigger battery?`, `${bat.winner === 'tie' ? 'Both have the same battery' : (bat.winner === 'a' ? a.title : b.title) + ' has the bigger battery'} (${a.title}: ${bat.aText}; ${b.title}: ${bat.bText}).`])
  const ram = metrics.find((r) => r.metric.name === 'RAM')
  if (ram) faqs.push([`Which has more RAM?`, `${ram.winner === 'tie' ? 'They have the same RAM' : (ram.winner === 'a' ? a.title : b.title) + ' has more RAM'} (${a.title}: ${ram.aText}; ${b.title}: ${ram.bText}).`])
  if (priceA && priceB) faqs.push([`What is the price difference?`, `${a.title}: ${priceA}. ${b.title}: ${priceB}.`])
  faqs.push([`Where can I read the full details?`, `Each ${kind.noun} has its own page with the complete specification list: ${a.title} and ${b.title}.`])

  const html = `<!--cmp:${a.id}|${b.id}-->${STYLE}<div class="cmp">
<div class="cmp-hero">
<div class="cmp-card">${img(a)}<a href="${link(a)}">${esc(a.title)}</a>${priceA ? `<div class="cmp-note">${esc(priceA)}</div>` : ''}</div>
<div class="cmp-vs">VS</div>
<div class="cmp-card">${img(b)}<a href="${link(b)}">${esc(b.title)}</a>${priceB ? `<div class="cmp-note">${esc(priceB)}</div>` : ''}</div>
</div>
<section id="verdict"><h2>Quick verdict</h2><div class="cmp-verdict"><p>${esc(verdict.text)}</p></div></section>
<section id="key-differences">${keyTable}</section>
<section id="full-comparison"><h2>Full specification comparison</h2>${specTables}</section>
<section id="faqs"><h2>Frequently asked questions</h2>${faqs.map(([q, an]) => `<details><summary>${esc(q)}</summary><p>${esc(an)}</p></details>`).join('')}</section>
</div>`

  const excerpt = `${a.title} vs ${b.title} compared side by side: ${metrics.slice(0, 4).map((r) => r.metric.name.toLowerCase()).join(', ') || 'specifications'} and every other listed specification.`.slice(0, 300)
  return {
    title,
    html,
    excerpt,
    seoTitle: `${comparisonTitle(a, b)} - Full Comparison | Pricesupdates`,
    focusKeyword: `${a.title} vs ${b.title}`.toLowerCase(),
    metricCount: metrics.length,
    specRows: groups.reduce((n, g) => n + g.rows.length, 0),
  }
}
