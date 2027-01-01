import * as cheerio from 'cheerio'
import { politeGet } from '@/lib/multisource/http'
import { classify } from './categories'

/**
 * Shops whose product lists can be read as data (the public product feed of Shopify and WooCommerce stores).
 * A shop that refuses is left alone: nothing here tries to get around a block.
 */
export interface Shop { host: string; kind: 'shopify' | 'woo'; country: 'Pakistan'; currency: 'PKR' }
const shop = (host: string, kind: Shop['kind']): Shop => ({ host, kind, country: 'Pakistan', currency: 'PKR' })

export const SHOPS: Shop[] = [
  ...['japanelectronics.com.pk', 'surmawala.pk', 'afzalelectronics.com', 'lahorecentre.com', 'friendshome.pk', 'jalalelectronics.com', 'myshop.pk', 'vmart.pk', 'telemart.pk', 'alfatah.pk', 'inverterzone.pk', 'audionic.co', 'ronin.pk', 'zerolifestyle.co'].map((h) => shop(h, 'shopify')),
  ...['eezepc.com', 'rbtechngames.com', 'techmatched.pk', 'techarc.pk', 'solarshop.pk', 'telebrand.pk', 'tajelectronics.pk', 'cameracorner.pk', 'atlashonda.com.pk', 'batterywala.pk', 'simtek.com.pk', 'generators.com.pk', 'maxpower.com.pk'].map((h) => shop(h, 'woo')),
]

export interface Product {
  category: string
  name: string
  brand: string
  url: string
  host: string
  price: number
  image: string
  specs: [string, string][]
}

const clean = (s: string) => s.replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
const decode = (s: string) => clean(cheerio.load(`<p>${s}</p>`)('p').text())

/** "Label: value" lines and two-column tables of a product description */
export function specsOf(html: string): [string, string][] {
  const $ = cheerio.load(html || '')
  const out = new Map<string, string>()
  const add = (label: string, value: string) => {
    const l = clean(label).replace(/[:\-–]+$/, '').trim()
    const v = clean(value).replace(/^[:\-–]+\s*/, '')
    if (l.length < 2 || l.length > 40 || !v || v.length > 300 || /price|warranty claim|delivery|installment|whatsapp|call|http/i.test(l) || /^(n\/a|-|—)$/i.test(v)) return
    if (!out.has(l.toLowerCase())) out.set(l.toLowerCase(), `${l}\u0000${v}`)
  }
  $('tr').each((_, tr) => {
    const cells = $(tr).children('th,td').toArray().map((c) => clean($(c).text()))
    if (cells.length === 2) add(cells[0], cells[1])
  })
  $('br').replaceWith('\n')
  $('li, p').each((_, el) => {
    for (const line of $(el).text().split('\n')) {
      const m = clean(line).match(/^([^:]{2,40}):\s*(.+)$/)
      if (m) add(m[1], m[2])
    }
  })
  return [...out.values()].map((x) => x.split('\u0000') as [string, string]).slice(0, 80)
}

/** one page of a shop's feed */
export async function readShopPage(s: Shop, page: number): Promise<{ products: Product[]; more: boolean }> {
  const per = s.kind === 'shopify' ? 250 : 100
  const url = s.kind === 'shopify' ? `https://${s.host}/products.json?limit=${per}&page=${page}` : `https://${s.host}/wp-json/wc/store/v1/products?per_page=${per}&page=${page}`
  const body = JSON.parse(await politeGet(url, 90000))
  const raw: any[] = s.kind === 'shopify' ? body.products || [] : Array.isArray(body) ? body : []
  const products: Product[] = []
  for (const p of raw) {
    const name = decode(String(p.title || p.name || ''))
    const type = s.kind === 'shopify' ? String(p.product_type || '') : (p.categories || []).map((c: any) => c.name).join(' ')
    // the name decides; the shop's own type only helps when the name says nothing
    const category = classify(name) || classify(`${name} ${decode(type)}`)
    if (!category || !name) continue
    const price = s.kind === 'shopify'
      ? Number(p.variants?.find((v: any) => Number(v.price) > 0)?.price || 0)
      : Number(p.prices?.price || 0) / 10 ** Number(p.prices?.currency_minor_unit || 0)
    const image = s.kind === 'shopify' ? p.images?.[0]?.src || '' : p.images?.[0]?.src || ''
    const specs = specsOf(s.kind === 'shopify' ? p.body_html : `${p.description || ''}${p.short_description || ''}`)
    for (const a of p.attributes || []) {
      const value = (a.terms || []).map((t: any) => t.name).join(', ')
      if (a.name && value && !specs.some(([l]) => l.toLowerCase() === String(a.name).toLowerCase())) specs.push([decode(a.name), decode(value)])
    }
    const vendor = s.kind === 'shopify' ? clean(String(p.vendor || '')) : ''
    const own = !vendor || vendor.toLowerCase().replace(/[^a-z]/g, '') === s.host.split('.')[0].replace(/[^a-z]/g, '')
    products.push({
      category: category.slug,
      name,
      brand: own ? name.split(' ')[0] : vendor,
      url: s.kind === 'shopify' ? `https://${s.host}/products/${p.handle}` : String(p.permalink || ''),
      host: s.host,
      price: Math.round(price),
      image,
      specs,
    })
  }
  return { products, more: raw.length >= per }
}
