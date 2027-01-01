import * as cheerio from 'cheerio'
import { politeGet } from '@/lib/multisource/http'

/**
 * Websites of the LAPTOP importer. Kept apart from the mobile importer on purpose.
 * One laptop = one page of one website: laptops with a similar name often differ in processor or memory,
 * so mixing two websites would give wrong specifications.
 */
export type LaptopSourceId = 'mega' | 'laptophouse' | 'laptoparena'
export interface LaptopItem { source: LaptopSourceId; url: string; name: string; brand: string; order: number }
export interface LaptopPage { name: string; specs: Record<string, string>; extra: { label: string; value: string }[]; image: string }

export const LAPTOP_SOURCES: { id: LaptopSourceId; label: string; note: string }[] = [
  { id: 'mega', label: 'Mega.pk', note: 'Laptops sold in Pakistan now, with PKR price' },
  { id: 'laptophouse', label: 'LaptopHouse', note: 'Pakistan shop, detailed specs with PKR price' },
  { id: 'laptoparena', label: 'LaptopArena', note: 'Large world catalog (2025 and 2026 models), no price' },
]

const clean = (s: string) => s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
const words = (slug: string) => slug.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase())
const BRAND_FIX: Record<string, string> = { hp: 'HP', msi: 'MSI', lg: 'LG', asus: 'Asus' }
const brandName = (s: string) => BRAND_FIX[s.toLowerCase()] || cap(s.toLowerCase())

/** the list of laptops a website has (read from its sitemap, so only one or two requests) */
export async function readLaptopList(source: LaptopSourceId): Promise<LaptopItem[]> {
  if (source === 'mega') {
    const xml = await politeGet('https://www.mega.pk/sitemap-products-1.xml', 60000)
    const out: LaptopItem[] = []
    for (const m of xml.matchAll(/<loc>\s*(https:\/\/www\.mega\.pk\/laptop_products\/(\d+)\/([^<\s]+?)\.html)\s*<\/loc>/g)) {
      const name = words(decodeURIComponent(m[3]))
      out.push({ source, url: m[1], name, brand: brandName(name.split(' ')[0]), order: Number(m[2]) })
    }
    return out
  }
  if (source === 'laptophouse') {
    const xml = await politeGet('https://laptophouse.pk/wp-sitemap-posts-product-1.xml', 60000)
    return [...xml.matchAll(/<loc>\s*(https:\/\/laptophouse\.pk\/product\/([^<\s\/]+)\/?)\s*<\/loc>/g)].map((m, i) => {
      const name = words(decodeURIComponent(m[2]))
      return { source, url: m[1], name, brand: brandName(name.split(' ')[0]), order: i }
    })
  }
  const out: LaptopItem[] = []
  for (const part of [8, 7]) {
    const xml = await politeGet(`https://www.laptoparena.net/sitemap${part}.xml`, 90000)
    for (const m of xml.matchAll(/<loc>\s*(https:\/\/www\.laptoparena\.net\/([a-z0-9-]+)\/([^<\s\/]+?)-(\d+))\s*<\/loc>\s*<lastmod>(\d{4})/g)) {
      if (m[2] === 'brands' || Number(m[5]) < 2025 || /desktop|all-in-one|workstation-pc|mini-pc/.test(m[3])) continue
      const brand = brandName(m[2])
      const slug = words(decodeURIComponent(m[3])).replace(/^(notebook|laptop|ultrabook|chromebook|hybrid 2 in 1) /i, '')
      out.push({ source, url: m[1], name: slug.toLowerCase().startsWith(m[2]) ? cap(slug) : `${brand} ${slug}`, brand, order: Number(m[4]) })
    }
  }
  return out
}

/** table rows of a specification page: a one-cell row is a section heading */
function rowsOf($: cheerio.CheerioAPI): { section: string; label: string; value: string }[] {
  const rows: { section: string; label: string; value: string }[] = []
  let section = ''
  $('tr').each((_, tr) => {
    const cells = $(tr).children('th,td').toArray().map((c) => clean($(c).text()))
    if (cells.length === 1) { if (cells[0] && cells[0].length <= 30) section = cells[0] }
    else if (cells.length >= 2 && cells[0] && cells[1] && cells[0].length <= 60 && cells[1].length <= 300) {
      rows.push({ section, label: cells[0].replace(/:$/, ''), value: cells[1] })
    }
  })
  return rows.filter((r) => !/email|your name|official page/i.test(r.label))
}

export function parseLaptopPage(source: LaptopSourceId, html: string): LaptopPage {
  const $ = cheerio.load(html)
  const rows = rowsOf($)
  const used = new Set<string>()
  const get = (...labels: string[]): string => {
    for (const l of labels) {
      const r = rows.find((x) => x.label.toLowerCase() === l.toLowerCase())
      if (r) { used.add(r.label.toLowerCase()); return r.value }
    }
    return ''
  }
  const specs: Record<string, string> = {}
  const set = (k: string, v: string) => { if (v && !/^(n|no|n\/a|-)$/i.test(v)) specs[k] = v }
  let name = clean($('h1').first().text())
  let image = ''

  if (source === 'mega') {
    name = name.replace(/\s*price in pakistan.*$/i, '')
    set('Processor', get('Processor'))
    set('CPU Cores', get('No of Cores'))
    const dedicated = /yes/i.test(get('Dedicated graphics'))
    set(dedicated ? 'GPU' : 'Integrated GPU', get('Graphics processor', 'Graphics memory'))
    set('RAM', get('Installed RAM'))
    set('RAM Type', get('Type of memory'))
    set('Max RAM', get('Maximum memory'))
    set('Storage', get('Storage Capacity'))
    set('Display Size', get('Screen Size'))
    set('Resolution', get('Screen resolution'))
    const screen = get('Screen surface')
    set('Refresh Rate', screen.match(/\d{2,3}\s*Hz/i)?.[0] || '')
    set('Panel Type', screen.match(/\b(OLED|AMOLED|IPS|TN|VA|SVA|Mini-LED)\b/i)?.[0] || '')
    if (/yes/i.test(get('Backlit keyboard'))) specs['Keyboard'] = 'Backlit keyboard'
    set('Webcam', get('No. of effective pixels'))
    set('Battery', get('Battery life'))
    set('HDMI', get('HDMI version') ? `HDMI ${get('HDMI version')}` : '')
    set('USB-A Ports', get('USB Ports (Total)'))
    set('USB-C / Thunderbolt', get('No. of Type-C'))
    set('OS', get('Operating System'))
    set('Colors', get('Colors'))
    set('Weight', get('Weight'))
    set('Dimensions', get('Dimensions (WxHxD)', 'Dimensions'))
    set('Warranty', get('Warranty'))
    const price = get('Price').match(/[\d,]{5,}/)?.[0] || ''
    if (price) specs['Price in Pakistan'] = `PKR ${price}`
    // the large photo has "_-_" in its name; og:image is only a small thumbnail
    image = $('img[src*="_-_"]').first().attr('src') || $('meta[property="og:image"]').attr('content') || ''
  } else if (source === 'laptophouse') {
    name = name.replace(/[™®]/g, '').replace(/\//g, ' ').replace(/\s+/g, ' ')
    if (/used|refurb/i.test(get('Condition'))) return { name, specs: {}, extra: [], image: '' }
    set('Processor', get('Processor').replace(/[™®]/g, ''))
    set('GPU', get('Dedicated Graphics').replace(/^(none|[–-])$/i, ''))
    set('Integrated GPU', get('Graphics (integrated)'))
    set('RAM', get('Installed RAM'))
    set('RAM Type', get('Type of memory'))
    set('Storage', get('Storage'))
    const screen = get('Display')
    set('Display Size', screen.match(/\d{2}(\.\d)?\s*(″|"|inch)/i)?.[0].replace(/″|"/, ' inch') || '')
    set('Resolution', screen.match(/\d{3,4}\s*[x×]\s*\d{3,4}/)?.[0] || '')
    set('Refresh Rate', screen.match(/\d{2,3}\s*Hz/i)?.[0] || '')
    set('Panel Type', screen.match(/\b(OLED|AMOLED|IPS|TN|VA|SVA|Mini-LED)\b/i)?.[0] || '')
    set('Webcam', get('Camera'))
    set('Keyboard', get('Keyboard Type'))
    set('WLAN', get('Wireless Network'))
    set('Battery', get('Battery'))
    set('Adapter', get('Power Supply'))
    set('OS', get('Operating system'))
    set('Colors', get('Color'))
    set('Weight', get('Weight'))
    set('Warranty', get('Warranty'))
    const price = clean($('.summary .price ins').first().text() || $('.summary .price').first().text()).match(/\d[\d,]{4,}/)?.[0] || ''
    if (price) specs['Price in Pakistan'] = `PKR ${price}`
    image = $('.woocommerce-product-gallery img').first().attr('data-large_image') || $('.woocommerce-product-gallery img').first().attr('src') || ''
  } else {
    name = name.replace(/\s+-\s+/g, ' ')
    const type = get('Product type')
    // desktops and other products on the same website are not laptops
    if (type && !/notebook|laptop|hybrid|chromebook|2-in-1|ultrabook|workstation/i.test(type)) return { name, specs: {}, extra: [], image: '' }
    const family = get('Processor family'), model = get('Processor model')
    set('Processor', [family, model].filter(Boolean).join(' '))
    set('CPU Cores', get('Processor cores'))
    set('GPU', [get('Discrete graphics card model', 'Discrete graphics adapter model'), get('Discrete graphics card memory', 'Discrete graphics adapter memory')].filter((v) => v && !/not available/i.test(v)).join(' '))
    set('Integrated GPU', get('On-board graphics card model', 'On-board graphics adapter model'))
    set('RAM', get('Internal memory'))
    set('RAM Type', get('Internal memory type'))
    set('Max RAM', get('Maximum internal memory'))
    const media = get('Storage media'), total = get('Total storage capacity')
    set('Storage', [total, /ssd|hdd|emmc|ufs/i.test(media) ? media : ''].filter(Boolean).join(' '))
    set('Display Size', get('Display diagonal'))
    set('Resolution', get('Display resolution'))
    set('Panel Type', get('Panel type'))
    set('Refresh Rate', get('Maximum refresh rate', 'Native refresh rate'))
    set('Brightness', get('Display brightness'))
    set('Color Gamut', get('Color gamut'))
    set('Battery', get('Battery capacity (Watt hours)', 'Battery capacity'))
    set('Adapter', get('AC adapter power'))
    set('HDMI', get('HDMI version'))
    set('WLAN', get('Top Wi-Fi standard'))
    set('Bluetooth', get('Bluetooth version'))
    set('OS', get('Operating system installed'))
    set('Colors', get('Product colour'))
    set('Weight', get('Weight'))
    const dim = [get('Width'), get('Depth'), get('Height')].filter(Boolean).join(' x ')
    set('Dimensions', dim)
    const img = $('img[src^="/images/"]').first().attr('src') || ''
    image = img ? new URL(img, 'https://www.laptoparena.net/').href : ''
  }

  const seen = new Set<string>()
  const extra = rows
    .filter((r) => !/product page/i.test(r.label) && !used.has(r.label.toLowerCase()) && !/^(n|no|price|brand)$/i.test(r.value) && !/price|ean|upc|release date/i.test(r.label))
    // "Type" or "Speed" alone says nothing: name the section with it
    .map((r) => ({ label: /^(type|speed)$/i.test(r.label) && r.section ? `${r.section} ${r.label.toLowerCase()}` : r.label, value: r.value === 'Y' ? 'Yes' : r.value }))
    .filter((r) => !/^(usb|hdmi|camera)$/i.test(r.label) && !seen.has(r.label + r.value) && !!seen.add(r.label + r.value))
    .slice(0, 80)
  return { name: name.slice(0, 180), specs, extra, image }
}

export const countLaptopCore = (s: Record<string, string>) =>
  ['Processor', 'RAM', 'Storage', 'Display Size', 'Resolution', 'Battery', 'Weight', 'OS'].filter((k) => s[k]).length
