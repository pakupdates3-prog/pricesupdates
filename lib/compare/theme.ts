import * as cheerio from 'cheerio'
import { splitGroupsBy } from '@/components/category-articles/adapters/spec-groups'
import { isEmptyValue } from '@/components/category-articles/adapters/compact-facts'

const CMP_THEME = `<style>
.cmp h2{color:#0f172a;font-weight:800;letter-spacing:-.01em}
.cmp .cmp-card{border-color:#dbeafe;box-shadow:0 1px 3px rgba(15,23,42,.06)}
.cmp .cmp-card a{color:#1d4ed8}
.cmp .cmp-vs{color:#1e3a8a}
.cmp .cmp-verdict{border-left:4px solid #1d4ed8;background:#eff6ff}
.cmp h3{margin:1.5rem 0 0;padding:.75rem 1rem;background:linear-gradient(90deg,#1d4ed8,#1e3a8a);color:#fff;font-size:.85rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;border-radius:12px 12px 0 0}
.cmp h3+.cmp-scroll{border:1px solid #e2e8f0;border-top:0;border-radius:0 0 12px 12px;overflow:hidden;overflow-x:auto;background:#fff}
.cmp .cmp-scroll table{border-collapse:collapse;margin:0!important}
.cmp .cmp-scroll{margin:0!important}
.cmp h3{margin-bottom:0!important}
.cmp .cmp-scroll th,.cmp .cmp-scroll td{border-bottom:1px solid #eef2f7;padding:.65rem 1rem}
.cmp .cmp-scroll tbody tr:nth-child(even){background:#f8fafc}
.cmp .cmp-scroll tbody th{color:#64748b;font-weight:600;width:28%}
.cmp .cmp-scroll thead th{background:#eff6ff;color:#1e3a8a;font-size:.8rem;text-transform:uppercase;letter-spacing:.04em}
#key-differences .cmp-scroll{border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;overflow-x:auto;background:#fff}
#key-differences thead th{background:linear-gradient(90deg,#1d4ed8,#1e3a8a);color:#fff}
.cmp .cmp-scroll td,.cmp .cmp-scroll thead th+th{border-left:1px solid #cbd5e1}
#key-differences thead th+th{border-left:1px solid rgba(255,255,255,.35)}
.cmp td.win{background:#dbeafe;color:#1d4ed8;font-weight:700}
.cmp details{border-color:#dbeafe}
.cmp summary{color:#1e3a8a}
</style>`

/** Values that say nothing become a dash; a row with nothing on either side is left out. */
function dropEmptyRows(html: string): string {
  try {
    const $ = cheerio.load(html, null, false)
    $('.cmp-scroll tbody tr').each((_, tr) => {
      const tds = $(tr).find('td')
      if (!tds.length) return
      const empty = tds.toArray().filter((td) => isEmptyValue($(td).text()))
      if (empty.length === tds.length) $(tr).remove()
      else empty.forEach((td) => void $(td).text('—'))
    })
    return $.html()
  } catch {
    return html
  }
}

/** Turns the generated \"More specifications\" table of a comparison into proper sections (Network, Launch, Display ...). */
function restructureComparisonSpecs(html: string): string {
  try {
    const $ = cheerio.load(html, null, false)
    const sec = $('#full-comparison')
    if (!sec.length) return html
    type CRow = { label: string; a: string; b: string }
    const groups: { title: string; rows: CRow[] }[] = []
    sec.children('h3').each((_, h) => {
      const title = $(h).text().trim()
      const rows: CRow[] = []
      $(h).next('.cmp-scroll').find('tr').each((_, tr) => {
        const label = $(tr).find('th').first().text().trim()
        const tds = $(tr).find('td')
        if (label) rows.push({ label, a: $(tds[0]).text().trim(), b: $(tds[1]).text().trim() })
      })
      groups.push({ title, rows })
    })
    if (!groups.some((g) => /^more specifications$/i.test(g.title))) return html
    const split = splitGroupsBy<CRow>(groups, (r) => r.a + '|' + r.b, (r, label) => ({ ...r, label }))
    const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const body = split
      .map(
        (g) =>
          `<h3>${esc(g.title)}</h3><div class="cmp-scroll"><table><tbody>${g.rows
            .map((r) => `<tr><th scope="row">${esc(r.label)}</th><td>${r.a ? esc(r.a) : '—'}</td><td>${r.b ? esc(r.b) : '—'}</td></tr>`)
            .join('')}</tbody></table></div>`
      )
      .join('')
    sec.children('h3, .cmp-scroll').remove()
    sec.find('h2').first().after(body)
    return $.html()
  } catch {
    return html
  }
}

/** Adds the two phone names as column headings above each specification section of a generated comparison. */
export function themeComparison(html: string): string {
  html = dropEmptyRows(restructureComparisonSpecs(html))
  const names = Array.from(html.matchAll(/<div class="cmp-card">[\s\S]*?<a href="[^"]*">([^<]+)<\/a>/g)).map((m) => m[1])
  let out = html
  if (names.length >= 2) {
    const head = `<thead><tr><th></th><th>${names[0]}</th><th>${names[1]}</th></tr></thead>`
    out = out.replace(/(<h3>[^<]*<\/h3><div class="cmp-scroll"><table>)(<tbody>)/g, `$1${head}$2`)
  }
  return out + CMP_THEME
}

