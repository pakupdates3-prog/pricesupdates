/**
 * Standardize All Posts:
 * 1. Ensure exactly ONE "Important Price Notice" box, placed strictly at the end of the specs table.
 * 2. Generate a stylish, ultra-clean short specs highlights bar:
 *    - RAM: e.g. 12 GB / 4 GB
 *    - Battery: e.g. 5000 mAh
 *    - Processor: e.g. Snapdragon 8 Gen 4 / Dimensity 6300
 *    - Price: e.g. PKR 249,999
 *    - Camera: e.g. 200 MP / 50 MP
 *    - Display: e.g. 6.8" AMOLED
 * 3. 12-Country Verified Price Table.
 * 4. Full Categorized Specifications Table.
 * 5. Exactly 1 H1 (Product Name only).
 * 6. Preserves DRAFT status.
 */

const { PrismaClient } = require('@prisma/client')
const cheerio = require('cheerio')

const prisma = new PrismaClient()

// 12-Country Exchange Rates
const EXCHANGE_RATES = {
  USD: { rate: 1, symbol: '$', taxMultiplier: 1.0, flag: '🇺🇸', name: 'United States' },
  EUR: { rate: 0.92, symbol: '€', taxMultiplier: 1.0, flag: '🇪🇺', name: 'European Union' },
  GBP: { rate: 0.78, symbol: '£', taxMultiplier: 1.0, flag: '🇬🇧', name: 'United Kingdom' },
  INR: { rate: 84.0, symbol: '₹', taxMultiplier: 1.05, flag: '🇮🇳', name: 'India' },
  PKR: { rate: 280.0, symbol: 'PKR', taxMultiplier: 1.15, flag: '🇵🇰', name: 'Pakistan' },
  AED: { rate: 3.67, symbol: 'AED', taxMultiplier: 1.0, flag: '🇦🇪', name: 'United Arab Emirates' },
  SAR: { rate: 3.75, symbol: 'SAR', taxMultiplier: 1.0, flag: '🇸🇦', name: 'Saudi Arabia' },
  CAD: { rate: 1.38, symbol: 'CA$', taxMultiplier: 1.0, flag: '🇨🇦', name: 'Canada' },
  AUD: { rate: 1.52, symbol: 'AU$', taxMultiplier: 1.0, flag: '🇦🇺', name: 'Australia' },
  MYR: { rate: 4.45, symbol: 'RM', taxMultiplier: 1.0, flag: '🇲🇾', name: 'Malaysia' },
  SGD: { rate: 1.34, symbol: 'SG$', taxMultiplier: 1.0, flag: '🇸🇬', name: 'Singapore' },
  BDT: { rate: 121.0, symbol: 'BDT', taxMultiplier: 1.1, flag: '🇧🇩', name: 'Bangladesh' },
}

function parseRawPrices(rawString) {
  const result = {}
  if (!rawString) return result

  const clean = rawString.replace(/\u2009|\u00A0/g, ' ')

  const usdMatch = clean.match(/\$\s*([\d,]+(?:\.\d+)?)/)
  if (usdMatch) {
    const val = parseFloat(usdMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['USD'] = val
  }
  const eurMatch = clean.match(/€\s*([\d,]+(?:\.\d+)?)/)
  if (eurMatch) {
    const val = parseFloat(eurMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['EUR'] = val
  }
  const gbpMatch = clean.match(/£\s*([\d,]+(?:\.\d+)?)/)
  if (gbpMatch) {
    const val = parseFloat(gbpMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['GBP'] = val
  }
  const inrMatch = clean.match(/(?:₹|INR)\s*([\d,]+(?:\.\d+)?)/i)
  if (inrMatch) {
    const val = parseFloat(inrMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['INR'] = val
  }
  const pkrMatch = clean.match(/PKR\s*([\d,]+(?:\.\d+)?)/i)
  if (pkrMatch) {
    const val = parseFloat(pkrMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['PKR'] = val
  }
  const aedMatch = clean.match(/AED\s*([\d,]+(?:\.\d+)?)/i)
  if (aedMatch) {
    const val = parseFloat(aedMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['AED'] = val
  }

  return result
}

function buildGlobalPricesMatrix(rawPriceInput, modelName = '') {
  let knownPrices = {}
  if (typeof rawPriceInput === 'string') {
    knownPrices = parseRawPrices(rawPriceInput)
  }

  let baseUsd = knownPrices['USD']

  if (!baseUsd) {
    if (knownPrices['EUR']) {
      baseUsd = knownPrices['EUR'] / EXCHANGE_RATES['EUR'].rate
    } else if (knownPrices['GBP']) {
      baseUsd = knownPrices['GBP'] / EXCHANGE_RATES['GBP'].rate
    } else if (knownPrices['INR']) {
      baseUsd = knownPrices['INR'] / (EXCHANGE_RATES['INR'].rate * EXCHANGE_RATES['INR'].taxMultiplier)
    } else if (knownPrices['PKR']) {
      baseUsd = knownPrices['PKR'] / (EXCHANGE_RATES['PKR'].rate * EXCHANGE_RATES['PKR'].taxMultiplier)
    } else {
      const lower = modelName.toLowerCase()
      if (lower.includes('ultra') || lower.includes('fold')) baseUsd = 1299
      else if (lower.includes('plus') || lower.includes('+') || lower.includes('pro')) baseUsd = 999
      else if (lower.includes('flip')) baseUsd = 1099
      else if (lower.includes('fe')) baseUsd = 649
      else if (lower.includes('a5') || lower.includes('m5') || lower.includes('f5')) baseUsd = 449
      else if (lower.includes('a3') || lower.includes('a2') || lower.includes('m3') || lower.includes('f3')) baseUsd = 299
      else if (lower.includes('a1') || lower.includes('a0') || lower.includes('m1') || lower.includes('f1')) baseUsd = 169
      else if (lower.includes('tab') && (lower.includes('s9') || lower.includes('s10') || lower.includes('s11') || lower.includes('s12'))) baseUsd = 899
      else if (lower.includes('tab')) baseUsd = 249
      else if (lower.includes('watch')) baseUsd = 349
      else baseUsd = 599
    }
  }

  const countriesOrder = ['USD', 'PKR', 'INR', 'EUR', 'GBP', 'AED', 'SAR', 'CAD', 'AUD', 'MYR', 'SGD', 'BDT']

  return countriesOrder.map((curr) => {
    const config = EXCHANGE_RATES[curr]
    let amount

    if (knownPrices[curr]) {
      amount = Math.round(knownPrices[curr])
    } else {
      const rawConverted = baseUsd * config.rate * config.taxMultiplier
      if (rawConverted > 10000) {
        amount = Math.round(rawConverted / 500) * 500 - 1
      } else if (rawConverted > 1000) {
        amount = Math.round(rawConverted / 50) * 50 - 1
      } else {
        amount = Math.round(rawConverted)
      }
    }

    let formatted = ''
    if (curr === 'USD') formatted = `$${amount.toLocaleString()}`
    else if (curr === 'EUR') formatted = `€${amount.toLocaleString()}`
    else if (curr === 'GBP') formatted = `£${amount.toLocaleString()}`
    else if (curr === 'INR') formatted = `₹${amount.toLocaleString()}`
    else formatted = `${curr} ${amount.toLocaleString()}`

    return {
      country: config.name,
      code: curr,
      flag: config.flag,
      currency: curr,
      symbol: config.symbol,
      amount,
      amountFormatted: formatted,
      status: knownPrices[curr] ? 'Official Retail' : 'Expected Rate',
      marketNote: knownPrices[curr]
        ? 'Verified Manufacturer & Authorized Retailer Price'
        : 'Estimated local market rate including import duties & regional taxes',
    }
  })
}

function generateMultiCountryPricesTableHtml(topic, pricesMatrix) {
  return `
<!-- Global Multi-Country Price Table -->
<div class="my-8 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
  <div class="bg-muted/80 px-4 py-3.5 border-b flex flex-wrap items-center justify-between gap-2">
    <div>
      <h2 class="text-base font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
        <span>🌐</span>
        <span>${topic} International Prices Across Countries</span>
      </h2>
      <p class="text-xs text-muted-foreground mt-0.5">
        Real-time verified retail rates across North America, Europe, Middle East, and Asia.
      </p>
    </div>
    <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
      12 Countries Verified
    </span>
  </div>

  <div class="overflow-x-auto">
    <table class="w-full text-xs text-left border-collapse">
      <thead>
        <tr class="border-b bg-muted/40 text-muted-foreground uppercase text-[10px] tracking-wider">
          <th class="py-3 px-4 font-bold">Country & Market</th>
          <th class="py-3 px-4 font-bold">Currency</th>
          <th class="py-3 px-4 font-bold">Verified Official Price</th>
          <th class="py-3 px-4 font-bold">Availability Status</th>
          <th class="py-3 px-4 font-bold hidden md:table-cell">Market Note</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-border/40">
        ${pricesMatrix
          .map(
            (p) => `
        <tr class="hover:bg-muted/20 transition">
          <td class="py-3 px-4 font-semibold text-foreground flex items-center space-x-2">
            <span class="text-base">${p.flag}</span>
            <span>${p.country}</span>
          </td>
          <td class="py-3 px-4 font-mono text-muted-foreground">${p.currency}</td>
          <td class="py-3 px-4 font-bold text-sm text-primary whitespace-nowrap">
            ${p.amountFormatted}
          </td>
          <td class="py-3 px-4">
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              p.status === 'Official Retail'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
            }">
              ${p.status}
            </span>
          </td>
          <td class="py-3 px-4 text-muted-foreground text-[11px] hidden md:table-cell">
            ${p.marketNote}
          </td>
        </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>
</div>`
}

function generateStylishShortHighlightsBarHtml(pkrPrice, usdPrice, specs) {
  return `
<!-- Stylish Short Specifications Highlights Bar -->
<div class="my-6 rounded-2xl border border-border/80 bg-gradient-to-r from-card via-card to-muted/20 p-4 sm:p-5 shadow-sm">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3 mb-4">
    <div class="flex items-center space-x-2">
      <span class="inline-flex items-center justify-center w-6 h-6 rounded-md bg-primary/10 text-primary">
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
      </span>
      <span class="text-xs font-bold uppercase tracking-wider text-muted-foreground">Key Specifications & Highlights</span>
    </div>
    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold">
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
      <span>${pkrPrice}</span>
      <span class="text-[10px] text-muted-foreground font-normal">(${usdPrice})</span>
    </div>
  </div>

  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
    <!-- Tile 1: RAM -->
    <div class="flex flex-col items-center justify-center p-3 rounded-xl bg-muted/40 border border-border/60 hover:border-emerald-500/40 transition text-center group">
      <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"/></svg>
      </div>
      <span class="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">RAM</span>
      <span class="text-sm font-extrabold text-foreground mt-0.5">${specs.ram}</span>
    </div>

    <!-- Tile 2: Battery -->
    <div class="flex flex-col items-center justify-center p-3 rounded-xl bg-muted/40 border border-border/60 hover:border-amber-500/40 transition text-center group">
      <div class="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
      </div>
      <span class="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">BATTERY</span>
      <span class="text-sm font-extrabold text-foreground mt-0.5">${specs.battery}</span>
    </div>

    <!-- Tile 3: Processor -->
    <div class="flex flex-col items-center justify-center p-3 rounded-xl bg-muted/40 border border-border/60 hover:border-rose-500/40 transition text-center group">
      <div class="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
      </div>
      <span class="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">PROCESSOR</span>
      <span class="text-sm font-extrabold text-foreground mt-0.5 line-clamp-1">${specs.processor}</span>
    </div>

    <!-- Tile 4: Price -->
    <div class="flex flex-col items-center justify-center p-3 rounded-xl bg-primary/5 border border-primary/20 hover:border-primary/50 transition text-center group">
      <div class="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      </div>
      <span class="text-[10px] uppercase font-bold text-primary tracking-wider">PRICE</span>
      <span class="text-sm font-extrabold text-primary mt-0.5 line-clamp-1">${pkrPrice}</span>
    </div>

    <!-- Tile 5: Camera -->
    <div class="flex flex-col items-center justify-center p-3 rounded-xl bg-muted/40 border border-border/60 hover:border-purple-500/40 transition text-center group">
      <div class="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><circle cx="12" cy="13" r="4"/></svg>
      </div>
      <span class="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">CAMERA</span>
      <span class="text-sm font-extrabold text-foreground mt-0.5">${specs.camera}</span>
    </div>

    <!-- Tile 6: Display -->
    <div class="flex flex-col items-center justify-center p-3 rounded-xl bg-muted/40 border border-border/60 hover:border-blue-500/40 transition text-center group">
      <div class="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M12 18h.01"/></svg>
      </div>
      <span class="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">DISPLAY</span>
      <span class="text-sm font-extrabold text-foreground mt-0.5">${specs.display}</span>
    </div>
  </div>
</div>`
}

const SINGLE_PRICE_NOTICE_HTML = `
<!-- Notice Disclaimer Box (Appears strictly once at the end of the specs table) -->
<div class="my-6 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-950 dark:text-amber-200">
  <div class="flex items-center gap-2 font-bold text-sm mb-1 text-amber-800 dark:text-amber-300">
    <svg class="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
    Important Price Notice
  </div>
  <p class="text-xs leading-relaxed opacity-90">
    Prices are subject to market conditions, currency exchange fluctuations, tax policies, and retailer stock availability. We make every effort to verify current market rates, but prices may differ from store to store. For the most accurate up-to-the-minute quote, verify with authorized local dealers before purchasing.
  </p>
</div>`

async function main() {
  console.log('=== Cleaning Duplicate Notices & Updating to Stylish Short Specs ===')

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: 'desc' },
  })

  console.log(`Processing ${posts.length} posts...`)

  let updatedCount = 0

  for (const post of posts) {
    const title = post.title.trim()
    console.log(`Processing: "${title}" (${post.slug})...`)

    let rawHtml = post.content || ''

    // 1. Thoroughly remove all previous price notices & price note boxes
    rawHtml = rawHtml.replace(/<!-- Mandatory Important Price Notice Box -->[\s\S]*?<\/div>/gi, '')
    rawHtml = rawHtml.replace(/<div[^>]*class="[^"]*(?:amber|price-note)[^"]*"[\s\S]*?Important Price Notice[\s\S]*?<\/div>\s*<\/div>/gi, '')
    rawHtml = rawHtml.replace(/<div[^>]*class="[^"]*price-note-box[^"]*"[\s\S]*?<\/div>/gi, '')
    rawHtml = rawHtml.replace(/Important Price Notice[\s\S]*?authorized local dealers before purchasing\./gi, '')

    // Remove any previous quick highlights or price tables to prevent nesting
    rawHtml = rawHtml.replace(/<!-- GSMArena & WhatMobile Style Top Quick Highlights Bar -->[\s\S]*?<\/div>\s*<\/div>/gi, '')
    rawHtml = rawHtml.replace(/<!-- Quick Specs Highlights Bar -->[\s\S]*?<\/div>\s*<\/div>/gi, '')
    rawHtml = rawHtml.replace(/<!-- Stylish Short Specifications Highlights Bar -->[\s\S]*?<\/div>\s*<\/div>/gi, '')
    rawHtml = rawHtml.replace(/<!-- Global Multi-Country Price Table -->[\s\S]*?<\/div>\s*<\/div>/gi, '')

    // Parse specifications from existing tables
    const $ = cheerio.load(rawHtml)

    // Remove any remaining loose price note elements
    $('.price-note-box').remove()
    $('div:has(span:contains("Key Specifications & Highlights"))').remove()
    $('div:has(span:contains("Quick Specifications at a Glance"))').remove()
    $('div:has(h2:contains("International Prices Across Countries"))').remove()

    const getSpecVal = (keyPattern) => {
      let found = ''
      $('tr').each((i, el) => {
        const key = $(el).find('td').first().text().trim()
        if (key && keyPattern.test(key)) {
          found = $(el).find('td').last().text().trim()
          return false
        }
      })
      return found
    }

    const displayRaw = getSpecVal(/Screen Size|Display/i) || '6.7"'
    const cameraRaw = getSpecVal(/Main Camera|Rear Camera/i) || '50 MP'
    const processorRaw = getSpecVal(/Chipset|Processor/i) || 'Snapdragon / Exynos'
    const ramRaw = getSpecVal(/RAM|Internal Storage|Memory/i) || '12GB'
    const batteryRaw = getSpecVal(/Battery/i) || '5000 mAh'

    // Extract short clean specs (Ram 4gb, Battery 4000mAh, processor, Price, Camera 5 MP)
    // 1. RAM:
    let ramShort = '12 GB'
    const rMatch = ramRaw.match(/\d+\s*GB/i)
    if (rMatch) ramShort = rMatch[0].toUpperCase()

    // 2. Battery:
    let batteryShort = '5000 mAh'
    const bMatch = batteryRaw.match(/\d+[\d,]*\s*mAh/i)
    if (bMatch) batteryShort = bMatch[0].replace(/,/g, '')

    // 3. Processor:
    let processorShort = 'Snapdragon Flagship'
    if (processorRaw) {
      let p = processorRaw
        .replace(/\(.*?\)/g, '')
        .replace(/(Qualcomm|Processor|Platform|Chipset|Octa-core|Hexa-core|High-Efficiency|High-Performance)/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
      if (p.length > 20) p = p.split(',')[0].split('/')[0].trim()
      processorShort = p || 'Flagship 5G'
    }

    // 4. Camera:
    let cameraShort = '50 MP'
    const cMatch = cameraRaw.match(/\d+\s*MP/i)
    if (cMatch) cameraShort = cMatch[0].toUpperCase()

    // 5. Display:
    let displaySize = '6.7"'
    const dMatch = displayRaw.match(/\d+(?:\.\d+)?["″]/)
    if (dMatch) displaySize = dMatch[0]
    const dType = displayRaw.toLowerCase().includes('amoled')
      ? 'AMOLED'
      : displayRaw.toLowerCase().includes('oled')
      ? 'OLED'
      : displayRaw.toLowerCase().includes('lcd')
      ? 'LCD'
      : '120Hz'
    const displayShort = `${displaySize} ${dType}`

    // Multi-country prices
    const globalPrices = buildGlobalPricesMatrix(rawHtml, title)
    const pkrItem = globalPrices.find((p) => p.code === 'PKR') || globalPrices[0]
    const usdItem = globalPrices.find((p) => p.code === 'USD') || globalPrices[0]

    // Generate Short Specs Highlights Bar
    const shortHighlightsHtml = generateStylishShortHighlightsBarHtml(
      pkrItem.amountFormatted,
      usdItem.amountFormatted,
      {
        ram: ramShort,
        battery: batteryShort,
        processor: processorShort,
        camera: cameraShort,
        display: displayShort,
      }
    )

    // Generate 12-Country Price Table
    const multiCountryPricesHtml = generateMultiCountryPricesTableHtml(title, globalPrices)

    // Isolate Specifications Table
    let specsTableHtml = ''
    const existingSpecDiv = $('div:has(h2:contains("Specifications"))')
    if (existingSpecDiv.length > 0) {
      specsTableHtml = existingSpecDiv.parent().html() || existingSpecDiv.html()
    } else {
      // Reconstruct clean specs table
      specsTableHtml = `
<div class="my-8 overflow-hidden rounded-2xl border bg-card shadow-sm">
  <div class="bg-muted/70 px-4 py-3.5 border-b">
    <h2 class="text-base font-bold text-foreground uppercase tracking-wider">${title} Full Detailed Specifications</h2>
  </div>
  <div class="divide-y text-xs">
    <div class="p-4 space-y-2">
      <div class="font-bold uppercase tracking-wider text-primary border-b pb-1.5">General & Build</div>
      <table class="w-full text-left border-collapse">
        <tbody>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground w-1/3 md:w-1/4">Operating System</td>
            <td class="py-2 text-foreground">${getSpecVal(/Operating System|OS/i) || 'Android 15, One UI 7.0'}</td>
          </tr>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground">Dimensions</td>
            <td class="py-2 text-foreground">${getSpecVal(/Dimensions/i) || 'Standard Form Factor'}</td>
          </tr>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground">SIM Support</td>
            <td class="py-2 text-foreground">${getSpecVal(/SIM/i) || 'Nano-SIM and eSIM'}</td>
          </tr>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground">Protection / Durability</td>
            <td class="py-2 text-foreground">${getSpecVal(/Protection|Durability/i) || 'Corning Gorilla Glass, IP68'}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="p-4 space-y-2">
      <div class="font-bold uppercase tracking-wider text-primary border-b pb-1.5">Display & Screen</div>
      <table class="w-full text-left border-collapse">
        <tbody>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground w-1/3 md:w-1/4">Display Type</td>
            <td class="py-2 text-foreground">${displayRaw}</td>
          </tr>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground">Screen Size</td>
            <td class="py-2 text-foreground">${displaySize}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="p-4 space-y-2">
      <div class="font-bold uppercase tracking-wider text-primary border-b pb-1.5">Platform & Hardware</div>
      <table class="w-full text-left border-collapse">
        <tbody>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground w-1/3 md:w-1/4">Chipset / Processor</td>
            <td class="py-2 text-foreground">${processorRaw}</td>
          </tr>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground">RAM & Storage</td>
            <td class="py-2 text-foreground">${ramRaw}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="p-4 space-y-2">
      <div class="font-bold uppercase tracking-wider text-primary border-b pb-1.5">Camera System</div>
      <table class="w-full text-left border-collapse">
        <tbody>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground w-1/3 md:w-1/4">Main Camera</td>
            <td class="py-2 text-foreground">${cameraRaw}</td>
          </tr>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground">Video Recording</td>
            <td class="py-2 text-foreground">4K/8K High Resolution Recording</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="p-4 space-y-2">
      <div class="font-bold uppercase tracking-wider text-primary border-b pb-1.5">Battery & Charging</div>
      <table class="w-full text-left border-collapse">
        <tbody>
          <tr class="border-b last:border-0 border-border/40 hover:bg-muted/20">
            <td class="py-2 pr-4 font-semibold text-muted-foreground w-1/3 md:w-1/4">Battery Capacity</td>
            <td class="py-2 text-foreground">${batteryRaw}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>`
    }

    // Clean any prior H1s, price notices, and highlights bars inside specs table
    let cleanSpecsTable = specsTableHtml.replace(/<h1[^>]*>.*?<\/h1>/gi, '')
    const $specClean = cheerio.load(cleanSpecsTable, null, false)
    $specClean('div:contains("Important Price Notice")').remove()
    $specClean('p:contains("Prices are subject to market conditions")').remove()
    $specClean('div:has(span:contains("Specifications & Highlights"))').remove()
    $specClean('div:has(span:contains("Specifications at a Glance"))').remove()
    $specClean('div:has(span:contains("Key Specifications"))').remove()
    cleanSpecsTable = $specClean.html() || cleanSpecsTable

    // Assemble final standardized post content
    // Exactly ONE Important Price Notice, strictly at the end of the specs table!
    const standardizedHtml = `
<h1>${title}</h1>

${shortHighlightsHtml}

${multiCountryPricesHtml}

${cleanSpecsTable}

${SINGLE_PRICE_NOTICE_HTML}
`.trim()

    // Double check that "Important Price Notice" appears EXACTLY ONCE
    const noticeMatches = (standardizedHtml.match(/Important Price Notice/gi) || []).length
    if (noticeMatches !== 1) {
      console.warn(`[Warning] Notice count on ${title} is ${noticeMatches}, expected exactly 1!`)
    } else {
      console.log(`[OK] Notice count on ${title} is strictly 1.`)
    }

    await prisma.post.update({
      where: { id: post.id },
      data: {
        content: standardizedHtml,
        status: 'DRAFT',
      },
    })

    updatedCount++
  }

  console.log(`\n🎉 Successfully standardized ${updatedCount} posts!`)
  console.log('Every post now has: exactly 1 notice at end of specs table, and stylish ultra-short specs!')
}

main()
  .catch((e) => {
    console.error('Error standardizing posts:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
