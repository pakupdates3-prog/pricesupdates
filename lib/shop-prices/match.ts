/** Model-name matching between a shop's product title and one of our posts. Exact model only: "iPhone 17" never matches "iPhone 17 Pro". */
const NOISE = /\b(smartphone|smart ?phone|mobile|mobiles|phone|official|pta|approved|non|with|warranty|sim|dual|single|esim|new|brand|box|pack|unlocked|global|version|international|variant|edition|price|in|pakistan|usa|india|uk|uae|buy|online|only|free|delivery|gb|tb|ram|rom|storage|black|white|blue|green|red|gold|silver|grey|gray|purple|pink|titanium|natural|desert|midnight|starlight)\b/g
const BRANDS = ['apple', 'samsung', 'xiaomi', 'oppo', 'vivo', 'realme', 'infinix', 'tecno', 'itel', 'huawei', 'honor', 'oneplus', 'google', 'motorola', 'nokia', 'sony', 'nothing', 'poco', 'redmi']

export function shopKey(name: string): string {
  let s = name.toLowerCase()
  s = s.replace(/\(.*?\)/g, ' ')
  s = s.replace(/\b\d{1,4}\s?(gb|tb)\s?(\/|\+|-)?\s?\d{0,4}\s?(gb|tb)?\b/g, ' ') // 8GB/256GB, 256 GB
  s = s.replace(/\b(price|prices)\b.*$/, ' ')
  s = s.replace(NOISE, ' ')
  return s.replace(/[^a-z0-9]/g, '')
}

export function stripBrand(key: string): string {
  for (const b of BRANDS) if (key.startsWith(b) && key.length > b.length + 2) return key.slice(b.length)
  return key
}

/** keys of one of our posts: from its title and its slug */
export function postKeys(title: string, slug: string): string[] {
  const a = shopKey(title)
  const b = shopKey(slug.replace(/-/g, ' '))
  return [...new Set([a, b].filter((k) => k.length >= 3))]
}

export function sameModel(shop: string, post: string[]): boolean {
  if (shop.length < 3) return false
  const s2 = stripBrand(shop)
  return post.some((p) => p === shop || stripBrand(p) === s2)
}
