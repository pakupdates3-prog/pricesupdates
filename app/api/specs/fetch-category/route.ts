import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import axios from 'axios'
import * as cheerio from 'cheerio'
import { isSafeUrl } from '@/lib/research/extractor'
import { genericExtract, findNextUrl, absUrl } from '@/lib/research/category-scan'

export interface DiscoveredDevice {
  name: string
  url: string
  imageUrl?: string
  brand?: string
  category?: string
}

// Built-in curated catalog presets if scraping is blocked or for instant brand scanning
const CURATED_CATEGORY_PRESETS: Record<string, DiscoveredDevice[]> = {
  cars: [
    { name: 'Toyota Corolla Altis 1.6', url: 'https://www.pakwheels.com/new-cars/toyota/corolla/', brand: 'Toyota', category: 'cars' },
    { name: 'Honda Civic RS Turbo', url: 'https://www.pakwheels.com/new-cars/honda/civic/', brand: 'Honda', category: 'cars' },
    { name: 'Suzuki Alto VXR', url: 'https://www.pakwheels.com/new-cars/suzuki/alto/', brand: 'Suzuki', category: 'cars' },
    { name: 'Kia Sportage FWD', url: 'https://www.pakwheels.com/new-cars/kia/sportage/', brand: 'Kia', category: 'cars' },
    { name: 'Hyundai Tucson GLS', url: 'https://www.pakwheels.com/new-cars/hyundai/tucson/', brand: 'Hyundai', category: 'cars' },
    { name: 'Toyota Yaris ATIV CVT', url: 'https://www.pakwheels.com/new-cars/toyota/yaris/', brand: 'Toyota', category: 'cars' },
    { name: 'Honda City 1.2L CVT', url: 'https://www.pakwheels.com/new-cars/honda/city/', brand: 'Honda', category: 'cars' },
    { name: 'Changan Alsvin 1.5L DCT', url: 'https://www.pakwheels.com/new-cars/changan/alsvin/', brand: 'Changan', category: 'cars' },
    { name: 'Suzuki Swift GLX CVT', url: 'https://www.pakwheels.com/new-cars/suzuki/swift/', brand: 'Suzuki', category: 'cars' },
    { name: 'MG HS 1.5 Turbo', url: 'https://www.pakwheels.com/new-cars/mg/hs/', brand: 'MG', category: 'cars' },
    { name: 'Haval H6 HEV Hybrid', url: 'https://www.pakwheels.com/new-cars/haval/h6/', brand: 'Haval', category: 'cars' },
    { name: 'Toyota Fortuner Legender', url: 'https://www.pakwheels.com/new-cars/toyota/fortuner/', brand: 'Toyota', category: 'cars' },
  ],
  bikes: [
    { name: 'Honda CG 125 Self Start', url: 'https://www.pakwheels.com/new-bikes/honda/cg-125/', brand: 'Honda', category: 'bikes' },
    { name: 'Yamaha YBR 125G', url: 'https://www.pakwheels.com/new-bikes/yamaha/ybr-125g/', brand: 'Yamaha', category: 'bikes' },
    { name: 'Suzuki GS 150', url: 'https://www.pakwheels.com/new-bikes/suzuki/gs-150/', brand: 'Suzuki', category: 'bikes' },
    { name: 'Honda CD 70 Dream', url: 'https://www.pakwheels.com/new-bikes/honda/cd-70-dream/', brand: 'Honda', category: 'bikes' },
    { name: 'Suzuki GD 110S', url: 'https://www.pakwheels.com/new-bikes/suzuki/gd-110s/', brand: 'Suzuki', category: 'bikes' },
    { name: 'Honda CB 150F', url: 'https://www.pakwheels.com/new-bikes/honda/cb-150f/', brand: 'Honda', category: 'bikes' },
    { name: 'Yamaha YB 125Z DX', url: 'https://www.pakwheels.com/new-bikes/yamaha/yb-125z-dx/', brand: 'Yamaha', category: 'bikes' },
    { name: 'Road Prince 70cc Passion', url: 'https://www.pakwheels.com/new-bikes/road-prince/passion-70cc/', brand: 'Road Prince', category: 'bikes' },
  ],
  celebrities: [
    { name: 'Shah Rukh Khan', url: 'https://www.celebritynetworth.com/richest-celebrities/actors/shahrukh-khan-net-worth/', category: 'celebrities' },
    { name: 'Salman Khan', url: 'https://www.celebritynetworth.com/richest-celebrities/actors/salman-khan-net-worth/', category: 'celebrities' },
    { name: 'Tom Cruise', url: 'https://www.celebritynetworth.com/richest-celebrities/actors/tom-cruise-net-worth/', category: 'celebrities' },
    { name: 'Babar Azam', url: 'https://pakistani.pk/celebrities/babar-azam-net-worth/', category: 'celebrities' },
    { name: 'Atif Aslam', url: 'https://pakistani.pk/celebrities/atif-aslam-net-worth/', category: 'celebrities' },
    { name: 'Mahira Khan', url: 'https://pakistani.pk/celebrities/mahira-khan-net-worth/', category: 'celebrities' },
    { name: 'Elon Musk', url: 'https://www.celebritynetworth.com/richest-businessmen/ceos/elon-musk-net-worth/', category: 'celebrities' },
    { name: 'Cristiano Ronaldo', url: 'https://www.celebritynetworth.com/richest-athletes/athletes-net-worth/cristiano-ronaldo-net-worth/', category: 'celebrities' },
    { name: 'Lionel Messi', url: 'https://www.celebritynetworth.com/richest-athletes/athletes-net-worth/lionel-messi-net-worth/', category: 'celebrities' },
    { name: 'Virat Kohli', url: 'https://www.celebritynetworth.com/richest-athletes/cricketers/virat-kohli-net-worth/', category: 'celebrities' },
  ],
  names: [
    { name: 'Muhammad', url: 'https://www.hamariweb.com/names/muslim/arabic/boy/muhammad-meaning_3012', category: 'names' },
    { name: 'Ayan', url: 'https://www.hamariweb.com/names/muslim/arabic/boy/ayan-meaning_1522', category: 'names' },
    { name: 'Zoya', url: 'https://www.hamariweb.com/names/muslim/persian/girl/zoya-meaning_5829', category: 'names' },
    { name: 'Fatima', url: 'https://www.hamariweb.com/names/muslim/arabic/girl/fatima-meaning_2102', category: 'names' },
    { name: 'Zayd', url: 'https://www.hamariweb.com/names/muslim/arabic/boy/zayd-meaning_4901', category: 'names' },
    { name: 'Aaira', url: 'https://www.hamariweb.com/names/muslim/arabic/girl/aaira-meaning_1029', category: 'names' },
    { name: 'Hamza', url: 'https://www.hamariweb.com/names/muslim/arabic/boy/hamza-meaning_2415', category: 'names' },
    { name: 'Meerab', url: 'https://www.hamariweb.com/names/muslim/persian/girl/meerab-meaning_3108', category: 'names' },
  ],
  laptops: [
    { name: 'Apple MacBook Pro M3 Max 16-inch', url: 'https://www.paklap.pk/apple-macbook-pro-16-m3-max.html', brand: 'Apple', category: 'laptops' },
    { name: 'Apple MacBook Air M3 13-inch', url: 'https://www.paklap.pk/apple-macbook-air-13-m3.html', brand: 'Apple', category: 'laptops' },
    { name: 'Dell XPS 15 9530 Core i7', url: 'https://www.paklap.pk/dell-xps-15-9530.html', brand: 'Dell', category: 'laptops' },
    { name: 'Lenovo Legion Pro 7i RTX 4080', url: 'https://www.paklap.pk/lenovo-legion-pro-7i.html', brand: 'Lenovo', category: 'laptops' },
    { name: 'HP Pavilion 15 Core i5 13th Gen', url: 'https://www.paklap.pk/hp-pavilion-15.html', brand: 'HP', category: 'laptops' },
    { name: 'Asus ROG Zephyrus G16 OLED', url: 'https://www.paklap.pk/asus-rog-zephyrus-g16.html', brand: 'Asus', category: 'laptops' },
    { name: 'Acer Nitro 5 RTX 4060 Gaming', url: 'https://www.paklap.pk/acer-nitro-5.html', brand: 'Acer', category: 'laptops' },
  ],
  batteries: [
    { name: 'Phoenix TX 1800 Tall Tubular', url: 'https://www.phoenixbattery.com.pk/products/tx-1800/', brand: 'Phoenix', category: 'batteries' },
    { name: 'Osaka Platinum 200Ah Tubular', url: 'https://www.osakabattery.com/tubular/platinum-200/', brand: 'Osaka', category: 'batteries' },
    { name: 'Daewoo DLS-240 Deep Cycle Tubular', url: 'https://daewoobattery.com/products/dls-240/', brand: 'Daewoo', category: 'batteries' },
    { name: 'Exide Solar Max 180Ah', url: 'https://www.exide.com.pk/solar-max-180/', brand: 'Exide', category: 'batteries' },
    { name: 'AGS SP 200 Heavy Duty', url: 'https://agsbattery.com/products/sp-200/', brand: 'AGS', category: 'batteries' },
  ],
  'solar-power': [
    { name: 'Longi Hi-MO 6 585W Mono PERC', url: 'https://www.longi.com/en/products/modules/hi-mo-6/', brand: 'Longi', category: 'solar-power' },
    { name: 'Jinko Tiger Neo 575W N-Type Bifacial', url: 'https://www.jinkosolar.com/en/site/tigerneo575', brand: 'Jinko', category: 'solar-power' },
    { name: 'Canadian Solar HiKu7 665W Mono', url: 'https://www.canadiansolar.com/hiku7/', brand: 'Canadian Solar', category: 'solar-power' },
    { name: 'Inverex Nitrox 6kW On-Grid Inverter', url: 'https://inverex.com.pk/nitrox-6kw/', brand: 'Inverex', category: 'solar-power' },
    { name: 'Growatt 10kW 3-Phase Hybrid Inverter', url: 'https://www.growatt.com/hybrid-10kw', brand: 'Growatt', category: 'solar-power' },
  ],
  hotels: [
    { name: 'Serena Hotel Islamabad', url: 'https://www.serenahotels.com/islamabad', category: 'hotels' },
    { name: 'Pearl Continental Hotel Lahore', url: 'https://www.pchotels.com/hotel/pearl-continental-lahore', category: 'hotels' },
    { name: 'Islamabad Marriott Hotel', url: 'https://www.marriott.com/isbpk', category: 'hotels' },
    { name: 'Movenpick Hotel Karachi', url: 'https://movenpick.accor.com/karachi', category: 'hotels' },
    { name: 'Burj Al Arab Dubai', url: 'https://www.jumeirah.com/burj-al-arab', category: 'hotels' },
  ],
  restaurants: [
    { name: 'Monal Restaurant Islamabad', url: 'https://www.monal.pk/', category: 'restaurants' },
    { name: 'Kolachi Restaurant Karachi Do Darya', url: 'https://kolachi.pk/', category: 'restaurants' },
    { name: 'Haveli Restaurant Lahore Badshahi', url: 'https://haveli.com.pk/', category: 'restaurants' },
    { name: 'Bundu Khan Restaurant Lahore', url: 'https://bundukhan.pk/', category: 'restaurants' },
    { name: 'LalQila Restaurant Karachi', url: 'https://lalqila.com/', category: 'restaurants' },
  ],
  'restaurants-united-states': [
    { name: "Katz's Delicatessen NYC", url: 'https://www.restaurantji.com/ny/new-york/katzs-delicatessen-/', category: 'restaurants' },
    { name: "Joe's Pizza Broadway", url: 'https://www.restaurantji.com/ny/new-york/joes-pizza-3/', category: 'restaurants' },
    { name: "Peter Luger Steak House", url: 'https://www.restaurantji.com/ny/brooklyn/peter-luger-steak-house-/', category: 'restaurants' },
    { name: "Le Bernardin NYC", url: 'https://www.restaurantji.com/ny/new-york/le-bernardin-/', category: 'restaurants' },
    { name: "Ellen's Stardust Diner", url: 'https://www.restaurantji.com/ny/new-york/ellen-s-stardust-diner-/', category: 'restaurants' },
    { name: "Tony's Di Napoli Times Square", url: 'https://www.restaurantji.com/ny/new-york/tonys-di-napoli-2/', category: 'restaurants' },
    { name: "Gallagher's Steakhouse NYC", url: 'https://www.restaurantji.com/ny/new-york/gallaghers-steakhouse-/', category: 'restaurants' },
    { name: "La Grande Boucherie NYC", url: 'https://www.restaurantji.com/ny/new-york/la-grande-boucherie-/', category: 'restaurants' },
    { name: "Ivan Ramen NYC", url: 'https://www.restaurantji.com/ny/new-york/ivan-ramen-2/', category: 'restaurants' },
    { name: "Hard Rock Cafe Times Square", url: 'https://www.restaurantji.com/ny/new-york/hard-rock-cafe-/', category: 'restaurants' },
    { name: "Tavern On The Green", url: 'https://www.restaurantji.com/ny/new-york/tavern-on-the-green-/', category: 'restaurants' },
    { name: "Eleven Madison Park", url: 'https://www.restaurantji.com/ny/new-york/eleven-madison-park-/', category: 'restaurants' },
  ],
  'water-pumps': [
    { name: 'Pedrollo 1.0 HP Peripheral Pump PKm 60', url: 'https://www.pedrollo.com/pkm60', brand: 'Pedrollo', category: 'water-pumps' },
    { name: 'Golden Monoblock 1.5 HP Water Pump', url: 'https://goldenpumps.com/1-5hp-monoblock', brand: 'Golden', category: 'water-pumps' },
    { name: 'Deep Well Submersible 2.0 HP Pump', url: 'https://www.pumpsandsystems.com/deep-well-submersible', brand: 'Submersible', category: 'water-pumps' },
  ],
}

/** GET that waits and retries when the site says "too many requests" (429) or is briefly unavailable */
async function getWithRetry(url: string, headers: Record<string, string>) {
  let lastErr: any
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await axios.get(url, { headers, timeout: 12000 })
    } catch (e: any) {
      lastErr = e
      const status = e?.response?.status
      if (status !== 429 && status !== 503 && status !== 502) throw e
      await new Promise((r) => setTimeout(r, 2500 * (attempt + 1)))
    }
  }
  throw lastErr
}

export async function POST(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { categoryUrl, category = 'mobile-phones' } = body
    const maxPages = Math.max(1, Math.min(10, Number(body.maxPages) || 1))

    if (!categoryUrl || typeof categoryUrl !== 'string') {
      return NextResponse.json({ error: 'categoryUrl is required' }, { status: 400 })
    }

    let resumeUrl: string | null = null // where the next chunk of a long listing continues
    const devices: DiscoveredDevice[] = []
    const seenNames = new Set<string>()

    // Check if the URL is a safe URL
    if (isSafeUrl(categoryUrl)) {
      try {
        const headers = {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
        }

        const response = await getWithRetry(categoryUrl, headers)
        const $ = cheerio.load(response.data)
        const baseUrl = new URL(categoryUrl)

        // 1. GSMArena Style: .makers ul li a
        $('.makers ul li a').each((_, el) => {
          let rawName = $(el).find('strong').text().replace(/\s+/g, ' ').trim()
          if (!rawName) rawName = $(el).text().replace(/\s+/g, ' ').trim()
          const href = $(el).attr('href')
          const img = $(el).find('img').attr('src') || $(el).find('img').attr('data-src')

          if (rawName && href) {
            const fullUrl = href.startsWith('http') ? href : new URL(href, baseUrl.origin + '/').href
            const cleanName = rawName.replace(/^samsung\s+samsung/i, 'Samsung').trim()
            if (!seenNames.has(cleanName.toLowerCase())) {
              seenNames.add(cleanName.toLowerCase())
              devices.push({
                name: cleanName,
                url: fullUrl,
                imageUrl: img,
                category: 'mobile-phones',
              })
            }
          }
        })

        // 2. PakWheels Style: new cars and bikes cards
        if (devices.length === 0) {
          $('a[href*="/new-cars/"], a[href*="/new-bikes/"], .cards-list a, .nomination-card a').each((_, el) => {
            const text = $(el).find('h3, h4, .title').text().replace(/\s+/g, ' ').trim() || $(el).text().replace(/\s+/g, ' ').trim()
            const href = $(el).attr('href')
            const img = $(el).find('img').attr('src') || $(el).find('img').attr('data-src')

            const isNavNoise = /(?:new cars|find new cars|car comparison|compare cars|on road|used cars|car prices|new bikes|view all|more details|dealers|certified|inspection|featured|sell your)/i.test(text)

            if (text && href && !isNavNoise && text.length > 5 && text.length < 80 && !text.includes('Reviews') && !text.includes('Price in Pakistan')) {
              const fullUrl = href.startsWith('http') ? href : new URL(href, baseUrl.origin).href
              const clean = text.replace(/(?:Prices?|Specs?|Overview).*/gi, '').trim()
              if (clean.length > 3 && !clean.toLowerCase().includes('new car') && !seenNames.has(clean.toLowerCase())) {
                seenNames.add(clean.toLowerCase())
                devices.push({
                  name: clean,
                  url: fullUrl,
                  imageUrl: img,
                  category: category === 'bikes' ? 'bikes' : 'cars',
                })
              }
            }
          })
        }

        // 3. WhatMobile Style: phone listings in tables or item links
        if (devices.length === 0) {
          $('a[href*="_Prices"], a[href*="Mobiles_Prices"], .item a, td.Item a').each((_, el) => {
            const rawName = $(el).text().replace(/\s+/g, ' ').trim()
            const href = $(el).attr('href')
            const img = $(el).find('img').attr('src')

            if (rawName && href && rawName.length > 3 && !rawName.includes('Prices')) {
              const fullUrl = href.startsWith('http') ? href : new URL(href, baseUrl.origin).href
              if (!seenNames.has(rawName.toLowerCase())) {
                seenNames.add(rawName.toLowerCase())
                devices.push({
                  name: rawName,
                  url: fullUrl,
                  imageUrl: img,
                  category,
                })
              }
            }
          })
        }

        // 4. US / Global Restaurant Catalogues (Restaurantji, FastFoodMenuPrices, Eater, Infatuation)
        if (devices.length === 0 && (category.includes('restaurant') || categoryUrl.includes('restaurant') || categoryUrl.includes('eater.com') || categoryUrl.includes('prices.com'))) {
          // 4a. Restaurantji Style: Directory of restaurants by state & city
          if (categoryUrl.includes('restaurantji.com')) {
            $('a').each((_, el) => {
              const href = $(el).attr('href') || ''
              const text = $(el).text().replace(/\s+/g, ' ').trim()
              if (
                href.includes('/') &&
                !href.endsWith('/new-york/') &&
                !href.endsWith('/los-angeles/') &&
                !href.endsWith('/chicago/') &&
                !href.endsWith('/houston/') &&
                !href.endsWith('/miami/') &&
                !href.endsWith('/san-francisco/') &&
                !href.match(/\/(italian|pizza|chinese|mexican|american|sushi|steakhouses|burgers|cafes)\/?$/i) &&
                text.length > 2 &&
                text.length < 60 &&
                !text.match(/^(menu|directions|website|order|reviews?|photos?|map|view all|more|login|sign up)$/i)
              ) {
                const fullUrl = href.startsWith('http') ? href : new URL(href, baseUrl.origin).href
                if (!seenNames.has(text.toLowerCase())) {
                  seenNames.add(text.toLowerCase())
                  devices.push({
                    name: text,
                    url: fullUrl,
                    category: 'restaurants',
                  })
                }
              }
            })
          }

          // 4b. FastFoodMenuPrices Style: Chain restaurant lists
          if (categoryUrl.includes('fastfoodmenuprices.com') && devices.length === 0) {
            $('a[href*="-prices/"]').each((_, el) => {
              const text = $(el).text().replace(/\s+/g, ' ').trim()
              const href = $(el).attr('href')
              if (text && href && text.length > 2 && text.length < 50 && !text.match(/(privacy|contact|terms|disclaimer|home|about)/i)) {
                const fullUrl = href.startsWith('http') ? href : new URL(href, baseUrl.origin).href
                if (!seenNames.has(text.toLowerCase())) {
                  seenNames.add(text.toLowerCase())
                  devices.push({
                    name: text,
                    url: fullUrl,
                    category: 'restaurants',
                  })
                }
              }
            })
          }

          // 4c. Eater Maps Style: City restaurant maps & curated cards
          if (categoryUrl.includes('eater.com') && devices.length === 0) {
            $('section.c-mapstack__card, .c-mapstack__card, [data-slug]').each((_, el) => {
              const heading = $(el).find('h1, h2, .c-mapstack__card-hed').first().text().replace(/\s+/g, ' ').trim()
              const link = $(el).find('a').first().attr('href')
              if (heading && heading.length > 2 && heading.length < 60 && !heading.includes('Best Restaurants')) {
                const fullUrl = link && link.startsWith('http') ? link : categoryUrl
                if (!seenNames.has(heading.toLowerCase())) {
                  seenNames.add(heading.toLowerCase())
                  devices.push({
                    name: heading,
                    url: fullUrl,
                    category: 'restaurants',
                  })
                }
              }
            })
          }
        }

        // 5. Celebrity Net Worth & Bio lists
        if (devices.length === 0 && (category === 'celebrities' || categoryUrl.includes('celebrit'))) {
          $('a[href*="/net-worth/"], a[href*="/celebrity/"], a[href*="/celebrities/"], h2 a, h3 a').each((_, el) => {
            const rawName = $(el).text().replace(/\s+/g, ' ').trim()
            const href = $(el).attr('href')
            if (rawName && href && rawName.length > 3 && rawName.length < 50 && !rawName.match(/(login|contact|about|home|search|privacy)/i)) {
              const clean = rawName.replace(/Net Worth.*/gi, '').trim()
              const fullUrl = href.startsWith('http') ? href : new URL(href, baseUrl.origin).href
              if (clean.length > 3 && !seenNames.has(clean.toLowerCase())) {
                seenNames.add(clean.toLowerCase())
                devices.push({
                  name: clean,
                  url: fullUrl,
                  category: 'celebrities',
                })
              }
            }
          })
        }

        // 6a. Any other website: find the repeated item links of this listing page
        if (devices.length === 0) {
          for (const it of genericExtract($, baseUrl)) {
            if (!seenNames.has(it.name.toLowerCase())) {
              seenNames.add(it.name.toLowerCase())
              devices.push({ ...it, category })
            }
          }
        }

        // 6. Generic catalog items (H2/H3 card links)
        if (devices.length === 0) {
          $('h2 a, h3 a, .product a, .card a').each((_, el) => {
            const text = $(el).text().replace(/\s+/g, ' ').trim()
            const href = $(el).attr('href')
            if (href && text.length > 4 && text.length < 70 && !text.match(/(menu|footer|sidebar|comment|related|search|subscribe|newsletter|share|login)/i)) {
              const fullUrl = href.startsWith('http') ? href : new URL(href, baseUrl.origin).href
              if (!seenNames.has(text.toLowerCase())) {
                seenNames.add(text.toLowerCase())
                devices.push({
                  name: text,
                  url: fullUrl,
                  category,
                })
              }
            }
          })
        }
        // further pages of the same listing
        let nextUrl = findNextUrl($, baseUrl)
        if (maxPages === 1 && devices.length > 0) resumeUrl = nextUrl
        for (let p = 2; p <= maxPages && nextUrl && devices.length > 0; p++) {
          try {
            await new Promise((r) => setTimeout(r, 1500))
            const pageResp = await getWithRetry(nextUrl, headers)
            const $p = cheerio.load(pageResp.data)
            const pageBase = new URL(nextUrl)
            let items: DiscoveredDevice[] = []
            $p('.makers ul li a').each((_, el) => {
              const name = ($p(el).find('strong').text() || $p(el).text()).replace(/\s+/g, ' ').trim()
              const href = $p(el).attr('href')
              if (name && href) items.push({ name, url: absUrl(href, pageBase), imageUrl: $p(el).find('img').attr('src') })
            })
            if (items.length === 0) items = genericExtract($p, pageBase)
            let added = 0
            for (const it of items) {
              if (!seenNames.has(it.name.toLowerCase())) {
                seenNames.add(it.name.toLowerCase())
                devices.push({ ...it, category: devices[0]?.category || category })
                added++
              }
            }
            if (added === 0) break
            nextUrl = findNextUrl($p, pageBase)
            if (p === maxPages) resumeUrl = nextUrl
          } catch (e: any) {
            console.warn('Pagination stopped:', e.message)
            break
          }
        }
      } catch (err: any) {
        console.warn(`Scraping warning for ${categoryUrl}:`, err.message)
      }
    }

    // If scraping returned 0 items (e.g. site has Cloudflare / bot block),
    // load high-quality curated preset list for this category
    if (devices.length === 0 && body.usePresets === true) {
      const presetList =
        CURATED_CATEGORY_PRESETS[category] ||
        (category.startsWith('restaurants-united-states') ? CURATED_CATEGORY_PRESETS['restaurants-united-states'] : null) ||
        (category.startsWith('restaurants') ? CURATED_CATEGORY_PRESETS['restaurants'] : null) ||
        CURATED_CATEGORY_PRESETS['mobile-phones'] ||
        []
      presetList.forEach((item) => {
        if (!seenNames.has(item.name.toLowerCase())) {
          seenNames.add(item.name.toLowerCase())
          devices.push(item)
        }
      })
    }

    if (devices.length === 0) {
      return NextResponse.json(
        {
          error:
            'No items were found on this link. Open the category/listing page of the site (the page that shows many products) and paste that link. Some sites block automatic reading.',
        },
        { status: 422 }
      )
    }

    return NextResponse.json({
      success: true,
      category,
      categoryUrl,
      total: devices.length,
      nextUrl: resumeUrl,
      devices,
    })
  } catch (err: any) {
    return NextResponse.json({ error: `Failed to fetch category devices: ${err.message}` }, { status: 500 })
  }
}
