/**
 * Comparison kinds. Each kind says which articles can be compared with each other and where the
 * finished comparison is filed. A kind only becomes active once its category has at least two articles.
 */
export interface Kind {
  key: string
  label: string
  /** category slug of the finished comparisons, e.g. "mobile-comparison" */
  categorySlug: string
  /** device categories (slugs) whose articles are side A */
  sources: string[]
  /** optional second group: comparisons are then only made BETWEEN the two groups (laptop vs PC) */
  sourcesB?: string[]
  /** title filter for side A (and B when sourcesB is empty) */
  titleTest?: (title: string) => boolean
  titleTestB?: (title: string) => boolean
  /** what the compared items are called in text */
  noun: string
}

const GAMING = /\b(gaming|rog|legion|nitro|tuf|omen|predator|alienware|victus|loq|katana|stealth|raider|blade|helios|strix|scar|zephyrus)\b/i

export const KINDS: Kind[] = [
  { key: 'mobile', label: 'Mobile', categorySlug: 'mobile-comparison', sources: ['mobile-phones'], noun: 'phone' },
  { key: 'laptop', label: 'Laptop', categorySlug: 'laptop-comparison', sources: ['laptops'], titleTest: (t) => !GAMING.test(t), noun: 'laptop' },
  { key: 'gaming-laptop', label: 'Gaming Laptop', categorySlug: 'gaming-laptop-comparison', sources: ['laptops', 'gaming-laptops'], titleTest: (t) => GAMING.test(t), noun: 'gaming laptop' },
  {
    key: 'gaming-laptop-vs-pc',
    label: 'Gaming Laptop vs Gaming PC',
    categorySlug: 'gaming-laptop-vs-gaming-pc',
    sources: ['laptops', 'gaming-laptops'],
    titleTest: (t) => GAMING.test(t),
    sourcesB: ['gaming-pcs', 'desktop-computers', 'pcs'],
    noun: 'gaming machine',
  },
  { key: 'graphics-card', label: 'Graphics Card', categorySlug: 'graphics-card-comparison', sources: ['graphics-cards', 'gpus'], noun: 'graphics card' },
  { key: 'processor', label: 'Processor', categorySlug: 'processor-comparison', sources: ['processors', 'cpus'], noun: 'processor' },
  { key: 'tablet', label: 'Tablet', categorySlug: 'tablet-comparison', sources: ['tablets'], noun: 'tablet' },
  { key: 'smartwatch', label: 'Smartwatch', categorySlug: 'smartwatch-comparison', sources: ['smartwatches', 'smart-watches'], noun: 'smartwatch' },
  { key: 'tv', label: 'TV', categorySlug: 'tv-comparison', sources: ['tvs', 'televisions', 'led-tvs'], noun: 'TV' },
  { key: 'car', label: 'Car', categorySlug: 'car-comparison', sources: ['cars'], noun: 'car' },
  { key: 'bike', label: 'Bike', categorySlug: 'bike-comparison', sources: ['bikes'], noun: 'bike' },
  { key: 'battery', label: 'Battery', categorySlug: 'battery-comparison', sources: ['batteries'], noun: 'battery' },
  { key: 'solar', label: 'Solar', categorySlug: 'solar-comparison', sources: ['solar-power', 'solar-panels'], noun: 'solar product' },
]

export const PARENT_CATEGORY = { slug: 'comparison', name: 'Comparison' }

export const kindByKey = (key: string) => KINDS.find((k) => k.key === key)

export const brandOf = (title: string) => title.trim().split(/\s+/)[0]?.toLowerCase() || ''

/** "vivo-v7" + "vivo-x-play-7" -> a stable slug independent of order */
export function pairSlug(a: { slug: string }, b: { slug: string }) {
  const [x, y] = [a.slug, b.slug].sort()
  return `${x}-vs-${y}`
}
