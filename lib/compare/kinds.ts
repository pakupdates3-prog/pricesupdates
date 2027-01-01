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
  { key: 'graphics-card', label: 'Graphics Card', categorySlug: 'graphics-card-comparison', sources: ['graphics-cards', 'gpus', 'gpu'], noun: 'graphics card' },
  { key: 'processor', label: 'Processor', categorySlug: 'processor-comparison', sources: ['processors', 'cpus', 'cpu'], noun: 'processor' },
  { key: 'tablet', label: 'Tablet', categorySlug: 'tablet-comparison', sources: ['tablets'], noun: 'tablet' },
  { key: 'smartwatch', label: 'Smartwatch', categorySlug: 'smartwatch-comparison', sources: ['smartwatches', 'smart-watches'], noun: 'smartwatch' },
  { key: 'tv', label: 'TV', categorySlug: 'tv-comparison', sources: ['tvs', 'televisions', 'led-tvs'], noun: 'TV' },
  { key: 'car', label: 'Car', categorySlug: 'car-comparison', sources: ['cars'], noun: 'car' },
  { key: 'bike', label: 'Bike', categorySlug: 'bike-comparison', sources: ['bikes'], noun: 'bike' },
  { key: 'battery', label: 'Battery', categorySlug: 'battery-comparison', sources: ['batteries', 'battery'], noun: 'battery' },
  { key: 'solar', label: 'Solar', categorySlug: 'solar-comparison', sources: ['solar-power', 'solar-panels'], noun: 'solar product' },
  { key: 'air-conditioner', label: 'Air Conditioner', categorySlug: 'air-conditioner-comparison', sources: ['air-conditioner'], noun: 'air conditioner' },
  { key: 'refrigerator', label: 'Refrigerator', categorySlug: 'refrigerator-comparison', sources: ['refrigerator'], noun: 'refrigerator' },
  { key: 'washing-machine', label: 'Washing Machine', categorySlug: 'washing-machine-comparison', sources: ['washing-machine'], noun: 'washing machine' },
  { key: 'microwave', label: 'Microwave', categorySlug: 'microwave-comparison', sources: ['microwave'], noun: 'microwave oven' },
  { key: 'air-cooler', label: 'Air Cooler', categorySlug: 'air-cooler-comparison', sources: ['air-cooler'], noun: 'air cooler' },
  { key: 'water-dispenser', label: 'Water Dispenser', categorySlug: 'water-dispenser-comparison', sources: ['water-dispenser'], noun: 'water dispenser' },
  { key: 'generator', label: 'Generator', categorySlug: 'generator-comparison', sources: ['generator'], noun: 'generator' },
  { key: 'inverter', label: 'Inverter', categorySlug: 'inverter-comparison', sources: ['inverter'], noun: 'inverter' },
  { key: 'ups', label: 'UPS', categorySlug: 'ups-comparison', sources: ['ups'], noun: 'UPS' },
  { key: 'solar-panel', label: 'Solar Panel', categorySlug: 'solar-panel-comparison', sources: ['solar-panel'], noun: 'solar panel' },
  { key: 'monitors', label: 'Monitor', categorySlug: 'monitors-comparison', sources: ['monitors'], noun: 'monitor' },
  { key: 'earbuds', label: 'Earbuds', categorySlug: 'earbuds-comparison', sources: ['earbuds'], noun: 'earbuds' },
  { key: 'headphones', label: 'Headphones', categorySlug: 'headphones-comparison', sources: ['headphones'], noun: 'headphones' },
  { key: 'cameras', label: 'Camera', categorySlug: 'cameras-comparison', sources: ['cameras'], noun: 'camera' },
  { key: 'ssd', label: 'SSD', categorySlug: 'ssd-comparison', sources: ['ssd'], noun: 'SSD' },
  { key: 'motherboard', label: 'Motherboard', categorySlug: 'motherboard-comparison', sources: ['motherboard'], noun: 'motherboard' },
  { key: 'motorcycles', label: 'Motorcycle', categorySlug: 'motorcycles-comparison', sources: ['motorcycles'], noun: 'motorcycle' },
]

export const PARENT_CATEGORY = { slug: 'comparison', name: 'Comparison' }

export const kindByKey = (key: string) => KINDS.find((k) => k.key === key)

export const brandOf = (title: string) => title.trim().split(/\s+/)[0]?.toLowerCase() || ''

/** "vivo-v7" + "vivo-x-play-7" -> a stable slug independent of order */
export function pairSlug(a: { slug: string }, b: { slug: string }) {
  const [x, y] = [a.slug, b.slug].sort()
  return `${x}-vs-${y}`
}
