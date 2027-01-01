import axios from 'axios'
import { getUsableKeys, recordUse, markExhausted } from '@/lib/research/api-keys'
import { pricesIn, toAmount } from './parse'

/**
 * Google through the Serper key of the admin panel. For one product and one country:
 *  - the normal results: the top shops, with the price Google shows under the link (1 credit)
 *  - Google Shopping: more shops, but for some countries it is often empty (2 credits)
 */
export interface Listing { source: string; title: string; price: string; link: string }
export class OutOfCredits extends Error {}

async function ask(kind: 'search' | 'shopping', body: Record<string, unknown>): Promise<any> {
  for (const k of await getUsableKeys()) {
    const res = await axios.post('https://google.serper.dev/' + kind, body, {
      headers: { 'X-API-KEY': k.key, 'Content-Type': 'application/json' }, timeout: 25000, validateStatus: () => true,
    })
    if (res.status === 200) { await recordUse(k.id); return res.data || {} }
    const msg = JSON.stringify(res.data || '').toLowerCase()
    if (res.status === 401 || res.status === 403) { await markExhausted(k.id, 'Key rejected (invalid)'); continue }
    if (res.status === 402 || (res.status === 400 && /credit|quota/.test(msg))) { await markExhausted(k.id, 'Out of credits'); continue }
    if (res.status === 429) { await new Promise((r) => setTimeout(r, 2000)); continue }
    throw new Error(`Google search failed (HTTP ${res.status}).`)
  }
  throw new OutOfCredits('No search credits left. Add a Serper key in Admin > Search API Keys, then press the button again.')
}

export async function searchShopping(query: string, country: string): Promise<Listing[]> {
  const d = await ask('shopping', { q: query, gl: country.toLowerCase(), num: 40 })
  return (d.shopping || []).map((x: any) => ({ source: String(x.source || ''), title: String(x.title || ''), price: String(x.price || ''), link: String(x.link || '') }))
}

const NOT_SELLING = /(^|\.)(facebook|instagram|youtube|tiktok|reddit|quora|pinterest|twitter|x|wikipedia|linkedin|google)\.|finserv|news|blog|forum/i
const SELLS = /\b(buy|add to cart|in stock|order now|free delivery|free shipping|cash on delivery|official warranty|shop online|best offers?|kaufen|acheter|acquista|comprar|compre|sat[ıi]n al|beli|mua|kopen)\b|\/(products?|p|dp|item|shop|buy)\//i

/** the normal Google results as listings: title, shop address and the price in the text under the link */
export function webListings(organic: any[], currency: string): Listing[] {
  const out: Listing[] = []
  for (const o of organic) {
    let host = ''
    try { host = new URL(o.link).hostname.replace(/^(www|m|shop|store)\./, '') } catch { continue }
    const text = String(o.snippet || '')
    if (NOT_SELLING.test(host) || /\bvs\b|compare|price list|latest price/i.test(o.title || '')) continue
    if (!PRICE_LIST.test(host) && !MAJOR.test(host) && !SELLS.test(`${o.title} ${text} ${o.link}`)) continue
    // an instalment ("₹4,583/month") is not a price; several different prices under one link: not clear which one is meant
    const nums = pricesIn(text.replace(/[^.]{0,25}(\/\s*(month|mo)\b|per month|emi|installments?|down ?payment)[^.]{0,12}/gi, ' ').replace(/[\u00a0\u202f]/g, ' '), currency)
    if (!nums.length || Math.max(...nums) > Math.min(...nums) * 1.35) continue
    out.push({ source: host, title: String(o.title || '').split(/\s[|–—-]\s/)[0], price: `${currency} ${nums[0]}`, link: String(o.link) })
  }
  return out
}

export async function searchWeb(query: string, country: string, currency: string): Promise<{ listings: Listing[]; found: number }> {
  const d = await ask('search', { q: query, gl: country.toLowerCase(), num: 10 })
  return { listings: webListings(d.organic || [], currency), found: (d.organic || []).length }
}

/** credits left on all keys together */
export async function creditsLeft(): Promise<number> {
  let sum = 0
  for (const k of await getUsableKeys()) {
    const r = await axios.get('https://google.serper.dev/account', { headers: { 'X-API-KEY': k.key }, timeout: 15000, validateStatus: () => true }).catch(() => null)
    if (r?.status === 200) sum += Number(r.data?.balance) || 0
  }
  return sum
}

// ── is this listing really the product? ─────────────────────────────────────────────────────────────

const BRANDS = ['apple', 'samsung', 'xiaomi', 'oppo', 'vivo', 'realme', 'infinix', 'tecno', 'itel', 'huawei', 'honor', 'oneplus', 'google', 'motorola', 'nokia', 'sony', 'nothing', 'zte', 'lenovo', 'htc', 'alcatel', 'asus', 'tcl', 'blackberry', 'hmd', 'lg', 'meizu', 'nubia']
/** words that turn a model into another model when they follow its name */
const VARIANT = /^(pro|plus|max|ultra|ultimate|lite|mini|neo|fe|se|play|edge|wind|view|fold|flip|prime|power|zoom|turbo|gt|air|active|premium|youth|racing|explorer|speed|edition|rs|hd|ne|[a-z]|\d{1,2}|20[12]\d|[a-z]\d|\d[a-z])$/
const ACCESSORY = /\b(case|cases|cover|covers|protector|tempered|glass film|charger|cable|adapter|lcd|digitizer|touch screen|screen replacement|replacement|housing|back panel|back glass|sticker|skin|strap|band|holder|flex|sim tray|spare|parts?|dummy|toy|only box|empty box|battery for|screen for|display for|lens for|compatible|combo|folder)\b/i
const USED = /\b(used|refurbished|renewed|pre-?owned|second[- ]hand|open[- ]box|reconditioned|kit|ex-?demo|faulty|damaged|occasion|reconditionn[ée]|gebraucht|generalüberholt|usado|reacondicionado|recondicionado|ricondizionato|bekas|ikinci el|yenilenmiş)\b/i

const words = (t: string) =>
  t.toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/\b\d{1,4}\s*(gb|tb)?\s*[/+|x-]\s*\d{1,4}\s*(gb|tb)\b/g, ' ') // 8/256GB
    .replace(/\b\d{1,4}\s*(gb|tb|mb|mp|mah|hz|w|nm|inch(es)?|mm|cm)\b|\b\d+(\.\d+)?\s*("|''|″|”)/g, ' ')
    .replace(/\b(dual|single|nano|e)[\s-]?sim\b|\b(ram|rom|storage|smartphone|phone|mobile|cell|unlocked|official|pta approved)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)

/** plainOnly: the site also has this phone's 5G model as its own post, so a 5G listing belongs there */
export function isSamePhone(postTitle: string, listing: string, plainOnly = false): boolean {
  if (ACCESSORY.test(listing) || USED.test(listing)) return false
  const post = words(postTitle)
  const brand = BRANDS.includes(post[0]) ? post[0] : ''
  const want5g = post.includes('5g')
  const want4g = post.includes('4g')
  const model = post.slice(brand ? 1 : 0).filter((w) => w !== '4g' && w !== '5g')
  const key = model.join('')
  if (key.length < 2) return false
  const all = words(listing)
  const has5g = all.includes('5g')
  if ((want5g && !has5g) || ((want4g || (plainOnly && !want5g)) && has5g)) return false
  const list = all.filter((w) => w !== '4g' && w !== '5g')
  // the brand must be named, unless the model name itself is a clear word (nova, spark, pura ...)
  if (brand && !list.includes(brand) && !/[a-z]{4,}/.test(key)) return false
  if (brand && BRANDS.some((b) => b !== brand && list.includes(b))) return false
  for (let i = 0; i < list.length; i++) {
    let joined = ''
    for (let j = i; j < list.length && joined.length < key.length; j++) {
      joined += list[j]
      if (joined !== key) continue
      return !list.slice(j + 1, j + 2).some((w) => VARIANT.test(w)) && !list.slice(j + 1, j + 4).some((w) => /^(pro|plus|max|ultra|lite|mini)$/.test(w))
    }
  }
  return false
}

/** other products: the brand and every model number of the title (e.g. "GS-18PITH14") must be in the listing */
export function isSameItem(postTitle: string, listing: string): boolean {
  if (ACCESSORY.test(listing) || USED.test(listing)) return false
  const squash = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '')
  const codes = postTitle.split(/[\s,|()]+/).filter((w) => /[a-z]/i.test(w) && /\d/.test(w) && squash(w).length >= 6)
  const brand = squash(postTitle.trim().split(/\s+/)[0])
  const hay = squash(listing)
  return codes.length > 0 && hay.includes(brand) && codes.every((c) => hay.includes(squash(c)))
}

// ── is this price a real local price? ───────────────────────────────────────────────────────────────

/** marketplaces that ship from another country and convert their price */
const CROSS_BORDER = /ubuy|desertcart|etoren|aliexpress|alibaba|temu|banggood|gearbest|ebay|microless|bulk mobiles|wish|dhgate|giztop|tradingshenzhen|kibotek|trading shenzhen|joom|shein|fruugo|u-buy|geekbuying|wondamobile|hekka|worten marketplace/i
const HOME: Record<string, RegExp> = { AE: /microless/i }
/** currencies whose shops use whole amounts: "Rs 93,280.63" is a converted foreign price */
const WHOLE = ['PKR', 'INR', 'BDT', 'LKR', 'NGN', 'KES', 'IDR', 'VND', 'PHP', 'THB', 'JPY', 'KRW', 'EGP', 'ARS', 'NPR']

/** "₹1,31,999" · "R 5 328,42" · "1.299,00 €" · "Rp 4.999.000" -> the amount, 0 when it is not in this currency */
export function amountOf(price: string, currency: string): number {
  const text = price.replace(/[\u00a0\u202f]/g, ' ')
  if (/now|month|\/\s*m|mo\b|deposit|down/i.test(text) || !pricesIn(text, currency).length) return 0
  return toAmount(text.match(/\d[\d.,' ]*/)?.[0] || '')
}

export function localPrice(l: Listing, country: string, currency: string): number {
  const cc = country.toUpperCase()
  if (CROSS_BORDER.test(l.source) && !HOME[cc]?.test(l.source)) return 0
  // a shop address of another country (olla.gr in India)
  const tld = l.source.toLowerCase().match(/\.([a-z]{2})$/)?.[1]
  if (tld && !['co', 'io', 'me', 'tv', 'ai', 'eu', 'cc'].includes(tld) && tld !== (cc === 'GB' ? 'uk' : cc.toLowerCase())) return 0
  if (/used|refurb|buy\s*&?\s*sell/i.test(l.price + l.source)) return 0
  const n = amountOf(l.price, currency)
  if (WHOLE.includes(currency) && Math.abs(n - Math.round(n)) > 0.001 && !/[.,](99|95|90|50)$/.test(l.price.trim())) return 0
  return n
}

export interface ShopPrice { host: string; name: string; amount: number; url: string }

/** shops of used/refurbished phones, price-list sites that sell nothing, test shops */
const NOT_A_SHOP = /^test\b|ovantica|93\s?mobiles|cashify|back\s?market|gameloot|refurb|renew|swappa|swappie|rezoni|flipshope|budli|controlz|2gud|music\s?magpie|\bcex\b|grest|xtracover|mobilegoo|yaantra|reebelo|rebuy|asgoodasnew|\bolx\b|carousell|gumtree|second|used|clevertronic|cash converters|cash crusaders|phonetradr|bob\s?shop|cash generator|cash savvy|\bcgx\b|phoneswap|nexthand|cartlow|fixhub|wowcher|inpexopcion|kimovil|gizmochina|e-catalog|tradeindia|indiamart|shopfox|buywisely|papita|crossrem|dealmonday|overseas electronics|welectronics|mobile marvel|techbros|skyphone kuwait|bludiode|wonda\s?mobile|geekwills|seentat|pda\s?plaza|evenshop|swiftronics|techcart|aduk|lydarz|waysdrop|banjoo|smartdevicedeals|bahrain goods|\bgea\b|backflip|avanext|gsmarena/i
/** sites that only list prices: never shown as a shop, but they can confirm the price of one single shop */
const PRICE_LIST = /smartprix|whatmobile|mobilesprice|mobileprice|priceindia|pricebaba|91mobiles|mobile57|mobiledokan|phoneprice|propakistani|price\s?in|pricena|mobileinto|pricehistory|qeemat|mymobile|hamariweb|gadgets|idealo|geizhals|pricespy|kakaku|priceprice|iprice|mobilekishop|techbazaar|phonebolee/i
/** large known stores and brand stores: one of them is enough */
const MAJOR = /\b(priceoye|daraz|mega\.pk|telemart|mistore|xcite|eureka|sharaf\s?dg|carrefour|lulu|luluhypermarket|jumbo|emax|jarir|extra|flipkart|croma|reliance\s?digital|vijay\s?sales|poorvika|sangeetha|tata\s?cliq|jiomart|currys|argos|john\s?lewis|very|best\s?buy|walmart|target|costco|b&h|media\s?markt|saturn|fnac|darty|boulanger|unieuro|mediaworld|euronics|el\s?corte|pccomponentes|coolblue|bol\.com|jb\s?hi-?fi|harvey\s?norman|officeworks|courts|challenger|senheng|erafone|blibli|power\s?buy|banana\s?it|the\s?gioi\s?di\s?dong|thegioididong|cellphones|fpt\s?shop|magazine\s?luiza|magalu|casas\s?bahia|liverpool|coppel|fr[aá]vega|musimundo|takealot|incredible|game|hepsiburada|vatan|mediamarkt|slot|abans|singer|ryans|star\s?tech|pickaboo|b\.?tech|2b|raya|worten|noon)\b/i
const brandStore = (source: string, title: string) => {
  const brand = title.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, '')
  return brand.length > 2 && new RegExp(`^(mi|${brand})([ .-]|$)`, 'i').test(source) && /^(mi|[a-z]+)[ .-]*(official|store|shop|[a-z]{2,11}|\.[a-z.]+)?$/i.test(source)
}

/** the real shops of a list that agree with each other; [] when the price cannot be trusted */
export function trustedShops(list: ShopPrice[], postTitle: string, middle = 0, count = 0): ShopPrice[] {
  const witness = list.filter((s) => PRICE_LIST.test(s.host) && !NOT_A_SHOP.test(s.host)).map((s) => s.amount)
  let shops = list.filter((s) => !NOT_A_SHOP.test(s.host) && !PRICE_LIST.test(s.host)).sort((a, b) => a.amount - b.amount)
  if (count >= 4 && middle) shops = shops.filter((s) => s.amount >= middle * 0.6 && s.amount <= middle * 1.9)
  if (shops.length >= 3) {
    const mid = shops[Math.floor((shops.length - 1) / 2)].amount
    shops = shops.filter((s) => s.amount >= mid * 0.65 && s.amount <= mid * 1.6)
  }
  if (shops.length === 2 && shops[1].amount > shops[0].amount * 1.5) shops = shops.filter((s) => MAJOR.test(s.host))
  const confirmed = shops.length === 1 && witness.some((w) => Math.abs(w - shops[0].amount) <= shops[0].amount * 0.15)
  if (shops.length === 1 && !confirmed && !MAJOR.test(shops[0].host) && !brandStore(shops[0].host.split('/')[0], postTitle)) return []
  return shops.slice(0, 8)
}

/** the shops of this country that sell exactly this product at a believable price */
export function pickPrices(listings: Listing[], postTitle: string, same: (title: string) => boolean, country: string, currency: string, minAmount: number): ShopPrice[] {
  const byShop = new Map<string, ShopPrice>()
  const seen = new Map<string, number>()
  const key = (l: Listing) => l.source.split(' - ')[0].trim().slice(0, 60)
  for (const l of listings) {
    if (!same(l.title)) continue
    const host = key(l)
    if (!host) continue
    const raw = amountOf(l.price, currency)
    if (raw >= minAmount && (!seen.has(host) || raw < seen.get(host)!)) seen.set(host, raw)
    const amount = localPrice(l, country, currency)
    if (!(amount >= minAmount)) continue
    const id = host.toLowerCase().replace(/\.(com?|pk|in|ae|sa|ng|bd|za|uk|de|lk|my|id|ph|sg|au|ca|eg|ke|tr|fr|it|es|nl|pt|th|vn|br|mx|ar|net|online)\b.*$/, '').replace(/[^\p{L}\d]/gu, '') || host
    const cur = byShop.get(id)
    if (!cur || amount < cur.amount) byShop.set(id, { host, name: l.title.slice(0, 140), amount, url: l.link })
  }
  const all = [...seen.values()].sort((a, b) => a - b)
  return trustedShops([...byShop.values()], postTitle, all[Math.floor((all.length - 1) / 2)] || 0, all.length)
}
