/**
 * Categories that are imported from Pakistani shops. A product is filed by what its name and the
 * shop's product type say; the first rule that fits wins. (Mobiles and laptops have their own importers.)
 */
export interface CatalogCategory {
  slug: string
  label: string
  group: string
  match: RegExp
  not?: RegExp
}

/** parts and add-ons are not the product itself */
export const ACCESSORY = /\b(covers?|case for|stand|bracket|remote|cable|filter|spare|parts?|kit|pouch|bag|strap|holder|mount|adapter for|protector|cleaner for|refill|sticker|used|refurbished|pre[- ]?owned|open box)\b/i

export const CATEGORIES: CatalogCategory[] = [
  { slug: 'air-conditioner', label: 'Air Conditioners', group: 'Appliances', match: /\b(air[- ]?conditioners?|inverter ac|split ac|(1|1\.5|2|4) ?ton\b.*\b(ac|inverter|heat|cool))\b/i, not: /\b(cooler|curtain)\b/i },
  { slug: 'air-cooler', label: 'Air Coolers', group: 'Appliances', match: /\b(air|room) coolers?\b/i },
  { slug: 'refrigerator', label: 'Refrigerators', group: 'Appliances', match: /\b(refrigerators?|fridge|deep freezer|bedroom series)\b/i, not: /\b(deodori[sz]er|magnet)\b/i },
  { slug: 'washing-machine', label: 'Washing Machines', group: 'Appliances', match: /\b(washing machines?|washer|spinner dryer|twin tub)\b/i, not: /\b(dish ?washer|pressure washer)\b/i },
  { slug: 'microwave', label: 'Microwave Ovens', group: 'Appliances', match: /\bmicrowave\b/i },
  { slug: 'water-dispenser', label: 'Water Dispensers', group: 'Appliances', match: /\bwater dispensers?\b/i },
  { slug: 'gaming-monitor', label: 'Gaming Monitors', group: 'Gaming', match: /\bgaming\b.*\bmonitor\b|\bmonitor\b.*\b(gaming|1[46]5 ?hz|180 ?hz|240 ?hz)\b|\b(1[46]5|180|240) ?hz\b.*\bmonitor\b/i, not: /\barm\b/i },
  { slug: 'monitors', label: 'Monitors', group: 'Electronics', match: /\bmonitor\b/i, not: /\b(arm|baby|blood|pressure|heart)\b/i },
  { slug: 'tvs', label: 'TVs', group: 'Electronics', match: /\b(led tv|smart tv|qled|oled|uhd tv|android tv|google tv|television)\b|\bled\b.*\b\d{2}\s?("|inch)/i, not: /\b(monitor|light|bulb|lamp|strip|wall)\b/i },
  { slug: 'cameras', label: 'Cameras', group: 'Electronics', match: /\b(dslr|mirrorless|action camera|digital camera|camcorder)\b|\b(canon|nikon|gopro|fujifilm)\b.*\bcamera\b|\b(canon eos|nikon [dz]\d)/i, not: /\b(lens cap|tripod|light|battery|charger)\b/i },
  { slug: 'earbuds', label: 'Earbuds', group: 'Electronics', match: /\b(ear ?buds?|airpods|tws)\b/i, not: /\bneck ?band\b/i },
  { slug: 'headphones', label: 'Headphones', group: 'Electronics', match: /\b(head ?phones?|head ?set)\b/i },
  { slug: 'smartwatches', label: 'Smartwatches', group: 'Electronics', match: /\b(smart ?watch(es)?|apple watch|galaxy watch)\b/i },
  { slug: 'tablets', label: 'Tablets', group: 'Electronics', match: /\b(ipad|galaxy tab|tablet pc|android tablet|matepad|redmi pad|xiaomi pad)\b/i, not: /\b(pencil|keyboard|drawing|medicine)\b/i },
  { slug: 'gaming-chair', label: 'Gaming Chairs', group: 'Gaming', match: /\bgaming chair\b/i },
  { slug: 'controller', label: 'Game Controllers', group: 'Gaming', match: /\b(game ?pad|controller|dualsense|joystick)\b/i, not: /\b(charge|solar|fan|light|temperature|remote)\b/i },
  { slug: 'console', label: 'Gaming Consoles', group: 'Gaming', match: /\b(playstation 5|ps5 (slim|pro|console)|xbox series [xs]|nintendo switch|steam deck|rog ally)\b/i, not: /\b(game|disc|edition game|headset)\b/i },
  { slug: 'gaming-pc', label: 'Gaming PCs', group: 'Gaming', match: /\bgaming (pc|desktop|computer)\b/i, not: /\b(case|casing|chair|mouse|keyboard)\b/i },
  { slug: 'gpu', label: 'Graphics Cards', group: 'Computing', match: /\bgraphics? cards?\b|\b(rtx|gtx) ?\d{3,4}\b|\bradeon rx ?\d{3,4}\b/i, not: /\b(laptop|pc|desktop|bracket|cooler|holder|notebook)\b/i },
  { slug: 'motherboard', label: 'Motherboards', group: 'Computing', match: /\bmother ?boards?\b|\b(b450|b550|b650|b760|b850|z690|z790|z890|x670|x870|h610|a620)[a-z]?\b/i, not: /\b(laptop|bundle|combo)\b/i },
  { slug: 'cpu', label: 'Processors', group: 'Computing', match: /\bprocessors?\b|\b(ryzen [3579] \d{4}[a-z0-9]*|core i[3579][- ]\d{4,5}[a-z]*|core ultra [579] \d{3}[a-z]*)\b.*\b(box|tray)\b/i, not: /\b(laptop|gaming pc|desktop|cooler|food|ram|ssd)\b/i },
  { slug: 'ssd', label: 'SSDs', group: 'Computing', match: /\bssd\b|\bsolid state drive\b/i, not: /\b(laptop|core i[3579]|ryzen|enclosure|casing|heat ?sink)\b/i },
  { slug: 'hdd', label: 'Hard Drives', group: 'Computing', match: /\b(hdd|hard (disk|drive))\b/i, not: /\b(laptop|enclosure|casing|dock)\b/i },
  { slug: 'ram', label: 'RAM', group: 'Computing', match: /\bddr[345]\b|\bdesktop ram\b/i, not: /\b(laptop|core|ryzen|graphics|gpu|phone|motherboard)\b/i },
  { slug: 'psu', label: 'Power Supplies', group: 'Computing', match: /\bpower supply\b|\bpsu\b|\b80 ?\+ ?(bronze|gold|platinum)\b/i, not: /\b(case with|laptop)\b/i },
  { slug: 'pc-cases', label: 'PC Cases', group: 'Computing', match: /\b(pc case|casing|cabinet|mid[- ]tower|full tower|computer case)\b/i, not: /\b(ssd|hdd|kitchen|fan only)\b/i },
  { slug: 'solar-panel', label: 'Solar Panels', group: 'Power', match: /\bsolar (panels?|plates?)\b|\b(mono|bifacial|topcon)\b.*\b\d{3} ?w(att)?\b/i, not: /\b(light|fan|camera|charger|controller)\b/i },
  { slug: 'inverter', label: 'Solar Inverters', group: 'Power', match: /\b(solar|hybrid|on[- ]?grid|off[- ]?grid)\b.*\binverter\b|\binverter\b.*\b\d+(\.\d+)? ?kw\b/i, not: /\b(ac|air condition|dongle|wifi|refrigerator|washing)\b/i },
  { slug: 'ups', label: 'UPS', group: 'Power', match: /\bups\b/i, not: /\b(groups|ssd|router)\b/i },
  { slug: 'car-batteries', label: 'Car Batteries', group: 'Automotive', match: /\bcar batter(y|ies)\b|\b(exide|daewoo|phoenix|osaka|ags|volta)\b.*\bbattery\b/i },
  { slug: 'battery', label: 'Batteries', group: 'Power', match: /\b(tubular|lithium|dry|lifepo4|solar|inverter|ups)\b.*\bbatter(y|ies)\b|\bbatter(y|ies)\b.*\b\d{2,3} ?ah\b/i, not: /\b(laptop|phone|camera|watch|charger)\b/i },
  { slug: 'generator', label: 'Generators', group: 'Power', match: /\bgenerator\b/i, not: /\b(ice|cream|steam|ozone|signal)\b/i },
  { slug: 'motorcycles', label: 'Motorcycles', group: 'Automotive', match: /\b(motorcycle|motorbike|cd ?70|cg ?125|cb ?150f|scooter|e-?bike)\b/i, not: /\b(helmet|cover|oil|battery|tyre|toy|mirror|lights?|indicator|grips?|seat|chain|lock|horn|charger|holder|exhaust|brake|kids)\b/i },
  { slug: 'tyres', label: 'Tyres', group: 'Automotive', match: /\b(tyre|tire)\b/i, not: /\b(inflator|shine|pump|gauge)\b/i },
]

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug)

export function classify(text: string): CatalogCategory | null {
  if (ACCESSORY.test(text)) return null
  return CATEGORIES.find((c) => c.match.test(text) && !c.not?.test(text)) || null
}
