import sharp from 'sharp'
import { persistUpload } from '@/lib/media/storage'
import fs from 'fs'
import path from 'path'
import axios from 'axios'
import prisma from '@/lib/db'
import {
  ProductCategory,
  detectProductCategory,
  normalizeCategorySlug,
} from '@/lib/ai/specs-builder'

export interface ThumbnailOptions {
  title: string
  slug: string
  category?: string
  display?: string
  camera?: string
  processor?: string
  battery?: string
  pkrPrice?: string
  usdPrice?: string
  userId?: string
  deviceImageUrl?: string
}

export interface GeneratedThumbnailResult {
  mediaId: string
  url: string
  filename: string
  width: number
  height: number
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/**
 * Fetches front and back photos for any mobile or laptop model,
 * auto-converts them to modern WebP with Sharp, and saves them to public/uploads/devices.
 */
export async function fetchDevicePhotosAndConvertToWebp(
  title: string,
  slug: string,
  category: ProductCategory = 'mobile-phones',
  customUrl?: string
): Promise<{ frontUrl: string; backUrl: string; hasRealPhotos: boolean }> {
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'devices')
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
  }

  const frontFilename = `${slug}-front.webp`
  const backFilename = `${slug}-back.webp`
  const frontFilePath = path.join(uploadsDir, frontFilename)
  const backFilePath = path.join(uploadsDir, backFilename)

  const frontPublicUrl = `/uploads/devices/${frontFilename}`
  const backPublicUrl = `/uploads/devices/${backFilename}`

  const candidateFronts: string[] = []
  const candidateBacks: string[] = []

  if (customUrl) candidateFronts.push(customUrl)

  const words = title.trim().split(/\s+/)
  const brand = words[0] || 'Phone'
  const cleanSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const titleCompact = title.replace(/\s+/g, '')

  if (category === 'mobile-phones') {
    candidateFronts.push(
      `https://www.whatmobile.com.pk/admin/images/${brand}/${titleCompact}-b.jpg`,
      `https://www.whatmobile.com.pk/admin/images/${brand}/${brand}${titleCompact}-b.jpg`,
      `https://fdn2.gsmarena.com/vv/bigpic/${brand.toLowerCase()}-${cleanSlug}.jpg`,
      `https://fdn2.gsmarena.com/vv/bigpic/${cleanSlug}.jpg`
    )
    candidateBacks.push(
      `https://www.whatmobile.com.pk/admin/images/${brand}/${titleCompact}-back.jpg`,
      `https://fdn2.gsmarena.com/vv/bigpic/${brand.toLowerCase()}-${cleanSlug}-back.jpg`,
      `https://fdn2.gsmarena.com/vv/bigpic/${cleanSlug}-back.jpg`
    )
  } else if (category === 'laptops') {
    candidateFronts.push(
      `https://www.paklap.pk/media/catalog/product/${cleanSlug}.jpg`,
      `https://www.czone.com.pk/images/products/${cleanSlug}.jpg`
    )
  }

  let frontBuffer: Buffer | null = null
  let backBuffer: Buffer | null = null

  for (const url of candidateFronts) {
    try {
      const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 20000, headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' } })
      if (res.status === 200 && res.data.length > 2000) {
        frontBuffer = Buffer.from(res.data)
        break
      }
    } catch {}
  }

  for (const url of candidateBacks) {
    try {
      const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 20000, headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' } })
      if (res.status === 200 && res.data.length > 2000) {
        backBuffer = Buffer.from(res.data)
        break
      }
    } catch {}
  }

  if (frontBuffer) {
    const webpFront = await sharp(frontBuffer).webp({ quality: 90 }).toBuffer()
    await persistUpload(frontFilePath, webpFront)
  }

  if (backBuffer) {
    const webpBack = await sharp(backBuffer).webp({ quality: 90 }).toBuffer()
    await persistUpload(backFilePath, webpBack)
  } else if (frontBuffer) {
    // If back view is not available from seller, generate flipped rear view in WebP
    const flippedBack = await sharp(frontBuffer).flop().webp({ quality: 90 }).toBuffer()
    await persistUpload(backFilePath, flippedBack)
  }

  return {
    frontUrl: frontBuffer ? frontPublicUrl : (category === 'laptops' ? '/assets/laptop.png' : '/assets/phone.png'),
    backUrl: (backBuffer || frontBuffer) ? backPublicUrl : (category === 'laptops' ? '/assets/laptop.png' : '/assets/phone.png'),
    hasRealPhotos: !!frontBuffer
  }
}

/**
 * Downloads device photo from candidate URLs
 */
async function tryDownloadDevicePhoto(title: string, customUrl?: string): Promise<Buffer | null> {
  const candidateUrls: string[] = []

  if (customUrl) candidateUrls.push(customUrl)

  const words = title.trim().split(/\s+/)
  const brand = words[0] || 'Device'
  const cleanSlug = title
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')

  // Common WhatMobile & GSMArena naming patterns across all phone brands
  const titleCompact = title.replace(/\s+/g, '')
  candidateUrls.push(
    `https://www.whatmobile.com.pk/admin/images/${brand}/${titleCompact}-b.jpg`,
    `https://www.whatmobile.com.pk/admin/images/${brand}/${brand}${titleCompact}-b.jpg`,
    `https://www.whatmobile.com.pk/admin/images/${brand}/${titleCompact}512GB-b.jpg`,
    `https://www.whatmobile.com.pk/admin/images/Samsung/${titleCompact}-b.jpg`,
    `https://fdn2.gsmarena.com/vv/bigpic/${brand.toLowerCase()}-${cleanSlug}.jpg`,
    `https://fdn2.gsmarena.com/vv/bigpic/${cleanSlug}.jpg`,
    `https://fdn2.gsmarena.com/vv/bigpic/samsung-${cleanSlug}.jpg`
  )

  for (const u of candidateUrls) {
    try {
      const res = await axios.get(u, {
        responseType: 'arraybuffer',
        timeout: 8000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      })
      if (res.status === 200 && res.data.length > 2500) {
        return Buffer.from(res.data)
      }
    } catch {}
  }

  return null
}

function getCategoryBrandingLabels(cat: ProductCategory): { badge: string; subtitle: string } {
  switch (cat) {
    case 'celebrities':
      return {
        badge: 'WORLDWIDE WEALTH REPORT',
        subtitle: `Verified ${new Date().getFullYear()} Net Worth, Salary & Career Assets`,
      }
    case 'laptops':
      return {
        badge: 'OFFICIAL LAPTOP SPECIFICATIONS',
        subtitle: 'Verified Retail Price & Benchmark Specs',
      }
    case 'cars':
      return {
        badge: 'PAKISTAN AUTOMOBILE GUIDE',
        subtitle: 'Ex-Factory Price, Filer Tax & Fuel Mileage',
      }
    case 'bikes':
      return {
        badge: 'MOTORCYCLE SPECIFICATIONS & PRICING',
        subtitle: 'Fuel Average, On-Road Rate & Cash Price',
      }
    case 'names':
      return {
        badge: 'ISLAMIC & LINGUISTIC NAME GUIDE',
        subtitle: 'Authentic Meanings, Lucky Elements & Etymology',
      }
    case 'hotels':
      return {
        badge: 'HOSPITALITY & ROOM TARIFFS',
        subtitle: 'Luxury Suites, Nightly Rates & Amenities',
      }
    case 'restaurants':
      return {
        badge: 'DINING & BUFFET RATES',
        subtitle: 'Menu Prices, Signature Dishes & Ambience',
      }
    case 'batteries':
      return {
        badge: 'BATTERY SPECIFICATIONS & BACKUP',
        subtitle: 'Ah Capacity, UPS Backup Hours & Scrap Value',
      }
    case 'solar-power':
      return {
        badge: 'SOLAR POWER & INVERTER INTELLIGENCE',
        subtitle: 'Watt Rating, Per-Watt Price & Daily Unit Output',
      }
    case 'water-pumps':
      return {
        badge: 'WATER PUMP & MOTOR SPECIFICATIONS',
        subtitle: 'Horsepower (HP), Max Head & Discharge Flow',
      }
    default:
      return {
        badge: 'OFFICIAL SPECIFICATIONS',
        subtitle: 'Verified Retail Price & Real Hardware Specs',
      }
  }
}

function getCategoryGraphicSvg(cat: ProductCategory, title: string): string {
  const cleanTitle = escapeXml(title)

  if (cat === 'celebrities') {
    return `
    <svg width="420" height="420" viewBox="0 0 420 420" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="goldShine" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fbbf24"/>
          <stop offset="50%" stop-color="#d97706"/>
          <stop offset="100%" stop-color="#78350f"/>
        </radialGradient>
        <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#020617"/>
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="400" height="400" rx="28" fill="url(#cardGrad)" stroke="#d97706" stroke-width="4"/>
      <rect x="20" y="20" width="380" height="380" rx="20" fill="none" stroke="rgba(251, 191, 36, 0.3)" stroke-width="2" stroke-dasharray="6,4"/>
      <path d="M 160 110 L 180 80 L 210 100 L 240 80 L 260 110 Z" fill="url(#goldShine)"/>
      <circle cx="210" cy="150" r="32" fill="url(#goldShine)"/>
      <text x="210" y="162" font-family="-apple-system, sans-serif" font-size="28" font-weight="900" fill="#020617" text-anchor="middle">★</text>
      <text x="210" y="220" font-family="-apple-system, sans-serif" font-size="12" font-weight="700" fill="#fbbf24" letter-spacing="2" text-anchor="middle">OFFICIAL WEALTH DOSSIER</text>
      <text x="210" y="255" font-family="-apple-system, sans-serif" font-size="20" font-weight="800" fill="#f8fafc" text-anchor="middle">${cleanTitle.slice(0, 22)}</text>
      <text x="210" y="285" font-family="-apple-system, sans-serif" font-size="13" font-weight="600" fill="#94a3b8" text-anchor="middle">Verified ${new Date().getFullYear()} Net Worth &amp; Assets</text>
      <rect x="90" y="315" width="240" height="42" rx="21" fill="url(#goldShine)"/>
      <text x="210" y="342" font-family="-apple-system, sans-serif" font-size="13" font-weight="800" fill="#020617" text-anchor="middle">👑 VIP WEALTH INTELLIGENCE</text>
    </svg>`
  }

  if (cat === 'laptops') {
    return `
    <svg width="480" height="360" viewBox="0 0 480 360" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="laptopScreen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0284c7"/>
          <stop offset="50%" stop-color="#3b82f6"/>
          <stop offset="100%" stop-color="#1d4ed8"/>
        </linearGradient>
        <linearGradient id="metalBody" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#cbd5e1"/>
          <stop offset="100%" stop-color="#64748b"/>
        </linearGradient>
      </defs>
      <rect x="60" y="30" width="360" height="230" rx="14" fill="#0f172a" stroke="#94a3b8" stroke-width="4"/>
      <rect x="74" y="44" width="332" height="202" rx="8" fill="url(#laptopScreen)"/>
      <circle cx="240" cy="38" r="3" fill="#38bdf8"/>
      <text x="240" y="150" font-family="-apple-system, sans-serif" font-size="18" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing="1">ULTRA PERFORMANCE</text>
      <text x="240" y="175" font-family="-apple-system, sans-serif" font-size="12" font-weight="600" fill="#93c5fd" text-anchor="middle">PRO HARDWARE &amp; BENCHMARKS</text>
      <path d="M 20 270 L 460 270 L 430 320 L 50 320 Z" fill="url(#metalBody)" stroke="#475569" stroke-width="3"/>
      <rect x="200" y="280" width="80" height="32" rx="4" fill="#94a3b8" stroke="#64748b" stroke-width="1"/>
    </svg>`
  }

  if (cat === 'cars') {
    return `
    <svg width="460" height="320" viewBox="0 0 460 320" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="carPaint" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0284c7"/>
          <stop offset="50%" stop-color="#0369a1"/>
          <stop offset="100%" stop-color="#0c4a6e"/>
        </linearGradient>
      </defs>
      <path d="M 40 220 Q 90 190 140 185 L 200 130 Q 230 115 310 115 L 370 170 Q 420 185 440 210 Q 450 230 430 240 L 40 240 Z" fill="url(#carPaint)" stroke="#38bdf8" stroke-width="3"/>
      <path d="M 195 138 L 155 180 L 290 180 L 305 130 Z" fill="#0f172a" stroke="#7dd3fc" stroke-width="2"/>
      <path d="M 315 132 L 300 180 L 360 180 L 350 145 Z" fill="#0f172a" stroke="#7dd3fc" stroke-width="2"/>
      <polygon points="440,210 458,214 445,224" fill="#fef08a"/>
      <circle cx="120" cy="240" r="34" fill="#020617" stroke="#94a3b8" stroke-width="6"/>
      <circle cx="120" cy="240" r="14" fill="#64748b"/>
      <circle cx="360" cy="240" r="34" fill="#020617" stroke="#94a3b8" stroke-width="6"/>
      <circle cx="360" cy="240" r="14" fill="#64748b"/>
      <rect x="20" y="274" width="420" height="6" rx="3" fill="rgba(15, 23, 42, 0.4)"/>
    </svg>`
  }

  if (cat === 'bikes') {
    return `
    <svg width="440" height="320" viewBox="0 0 440 320" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bikeRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ef4444"/>
          <stop offset="100%" stop-color="#991b1b"/>
        </linearGradient>
      </defs>
      <circle cx="90" cy="220" r="44" fill="none" stroke="#0f172a" stroke-width="12"/>
      <circle cx="90" cy="220" r="34" fill="none" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="90" cy="220" r="12" fill="#475569"/>
      <circle cx="350" cy="220" r="44" fill="none" stroke="#0f172a" stroke-width="12"/>
      <circle cx="350" cy="220" r="34" fill="none" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="350" cy="220" r="12" fill="#475569"/>
      <path d="M 90 220 L 190 190 L 260 140 Q 290 130 310 150 L 350 220" fill="none" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
      <path d="M 210 140 Q 240 120 270 140 L 250 170 Z" fill="url(#bikeRed)" stroke="#b91c1c" stroke-width="3"/>
      <line x1="300" y1="140" x2="320" y2="100" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
      <circle cx="335" cy="115" r="10" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
      <path d="M 170 175 Q 210 165 240 170" fill="none" stroke="#020617" stroke-width="12" stroke-linecap="round"/>
    </svg>`
  }

  if (cat === 'names') {
    return `
    <svg width="400" height="400" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="emeraldGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#047857"/>
          <stop offset="70%" stop-color="#064e3b"/>
          <stop offset="100%" stop-color="#022c22"/>
        </radialGradient>
      </defs>
      <rect x="15" y="15" width="370" height="370" rx="36" fill="url(#emeraldGrad)" stroke="#fbbf24" stroke-width="4"/>
      <rect x="28" y="28" width="344" height="344" rx="26" fill="none" stroke="rgba(251, 191, 36, 0.4)" stroke-width="2" stroke-dasharray="8,5"/>
      <text x="200" y="110" font-family="-apple-system, sans-serif" font-size="28" fill="#fbbf24" text-anchor="middle">﷽</text>
      <text x="200" y="180" font-family="Georgia, serif" font-size="30" font-weight="900" fill="#ffffff" text-anchor="middle">${cleanTitle.slice(0, 18)}</text>
      <text x="200" y="220" font-family="-apple-system, sans-serif" font-size="13" font-weight="700" fill="#fde68a" text-anchor="middle">ISLAMIC &amp; LINGUISTIC NAME GUIDE</text>
      <text x="200" y="250" font-family="-apple-system, sans-serif" font-size="11" font-weight="500" fill="#a7f3d0" text-anchor="middle">Authentic Urdu &amp; Arabic Meaning &bull; Lucky Elements</text>
      <rect x="100" y="285" width="200" height="36" rx="18" fill="rgba(251, 191, 36, 0.15)" stroke="#fbbf24" stroke-width="1.5"/>
      <text x="200" y="308" font-family="-apple-system, sans-serif" font-size="11" font-weight="800" fill="#fbbf24" letter-spacing="1" text-anchor="middle">VERIFIED ETYMOLOGY</text>
    </svg>`
  }

  if (cat === 'batteries') {
    return `
    <svg width="400" height="360" viewBox="0 0 400 360" xmlns="http://www.w3.org/2000/svg">
      <rect x="70" y="70" width="260" height="250" rx="16" fill="#1e293b" stroke="#475569" stroke-width="4"/>
      <rect x="100" y="45" width="36" height="25" rx="6" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
      <text x="118" y="62" font-family="-apple-system, sans-serif" font-size="18" font-weight="900" fill="#ffffff" text-anchor="middle">+</text>
      <rect x="264" y="45" width="36" height="25" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <text x="282" y="62" font-family="-apple-system, sans-serif" font-size="18" font-weight="900" fill="#ffffff" text-anchor="middle">−</text>
      <circle cx="160" cy="58" r="8" fill="#eab308"/>
      <circle cx="200" cy="58" r="8" fill="#eab308"/>
      <circle cx="240" cy="58" r="8" fill="#eab308"/>
      <rect x="95" y="120" width="210" height="150" rx="12" fill="#0f172a" stroke="#3b82f6" stroke-width="2"/>
      <text x="200" y="165" font-family="-apple-system, sans-serif" font-size="16" font-weight="900" fill="#38bdf8" text-anchor="middle">TALL TUBULAR</text>
      <text x="200" y="195" font-family="-apple-system, sans-serif" font-size="26" font-weight="900" fill="#ffffff" text-anchor="middle">12V &bull; DEEP CYCLE</text>
      <text x="200" y="235" font-family="-apple-system, sans-serif" font-size="12" font-weight="700" fill="#94a3b8" text-anchor="middle">UPS &amp; SOLAR BACKUP BATTERY</text>
    </svg>`
  }

  if (cat === 'solar-power') {
    return `
    <svg width="420" height="360" viewBox="0 0 420 360" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="solarBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0284c7"/>
          <stop offset="100%" stop-color="#075985"/>
        </linearGradient>
      </defs>
      <rect x="60" y="40" width="300" height="280" rx="10" fill="#0f172a" stroke="#94a3b8" stroke-width="4"/>
      <rect x="75" y="55" width="125" height="75" fill="url(#solarBlue)" stroke="#38bdf8" stroke-width="1.5"/>
      <rect x="220" y="55" width="125" height="75" fill="url(#solarBlue)" stroke="#38bdf8" stroke-width="1.5"/>
      <rect x="75" y="145" width="125" height="75" fill="url(#solarBlue)" stroke="#38bdf8" stroke-width="1.5"/>
      <rect x="220" y="145" width="125" height="75" fill="url(#solarBlue)" stroke="#38bdf8" stroke-width="1.5"/>
      <rect x="75" y="235" width="125" height="70" fill="url(#solarBlue)" stroke="#38bdf8" stroke-width="1.5"/>
      <rect x="220" y="235" width="125" height="70" fill="url(#solarBlue)" stroke="#38bdf8" stroke-width="1.5"/>
      <circle cx="340" cy="45" r="24" fill="#fbbf24" opacity="0.9"/>
    </svg>`
  }

  if (cat === 'water-pumps') {
    return `
    <svg width="400" height="340" viewBox="0 0 400 340" xmlns="http://www.w3.org/2000/svg">
      <rect x="80" y="110" width="180" height="140" rx="14" fill="#1e293b" stroke="#64748b" stroke-width="4"/>
      <line x1="105" y1="120" x2="105" y2="240" stroke="#475569" stroke-width="4"/>
      <line x1="130" y1="120" x2="130" y2="240" stroke="#475569" stroke-width="4"/>
      <line x1="155" y1="120" x2="155" y2="240" stroke="#475569" stroke-width="4"/>
      <line x1="180" y1="120" x2="180" y2="240" stroke="#475569" stroke-width="4"/>
      <line x1="205" y1="120" x2="205" y2="240" stroke="#475569" stroke-width="4"/>
      <path d="M 260 130 Q 340 120 340 180 Q 340 240 260 230 Z" fill="#0369a1" stroke="#38bdf8" stroke-width="3"/>
      <rect x="300" y="75" width="30" height="45" fill="#0284c7" stroke="#38bdf8" stroke-width="2"/>
      <rect x="70" y="250" width="220" height="18" rx="4" fill="#475569"/>
    </svg>`
  }

  if (cat === 'hotels') {
    return `
    <svg width="420" height="340" viewBox="0 0 420 340" xmlns="http://www.w3.org/2000/svg">
      <rect x="110" y="80" width="200" height="220" rx="8" fill="#1e293b" stroke="#64748b" stroke-width="4"/>
      <g fill="#fef08a" opacity="0.8">
        <rect x="135" y="110" width="22" height="26" rx="3"/><rect x="175" y="110" width="22" height="26" rx="3"/><rect x="225" y="110" width="22" height="26" rx="3"/><rect x="265" y="110" width="22" height="26" rx="3"/>
        <rect x="135" y="155" width="22" height="26" rx="3"/><rect x="175" y="155" width="22" height="26" rx="3"/><rect x="225" y="155" width="22" height="26" rx="3"/><rect x="265" y="155" width="22" height="26" rx="3"/>
        <rect x="135" y="200" width="22" height="26" rx="3"/><rect x="175" y="200" width="22" height="26" rx="3"/><rect x="225" y="200" width="22" height="26" rx="3"/><rect x="265" y="200" width="22" height="26" rx="3"/>
      </g>
      <polygon points="170,250 250,250 260,300 160,300" fill="#b45309" stroke="#fbbf24" stroke-width="2"/>
      <text x="210" y="60" font-family="-apple-system, sans-serif" font-size="22" font-weight="900" fill="#fbbf24" text-anchor="middle">★★★★★</text>
    </svg>`
  }

  if (cat === 'restaurants') {
    return `
    <svg width="400" height="340" viewBox="0 0 400 340" xmlns="http://www.w3.org/2000/svg">
      <path d="M 100 220 Q 200 90 300 220 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="4"/>
      <circle cx="200" cy="110" r="14" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/>
      <rect x="70" y="220" width="260" height="20" rx="10" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>
      <text x="200" y="190" font-family="-apple-system, sans-serif" font-size="28" fill="#d97706" text-anchor="middle">🍽</text>
    </svg>`
  }

  // Default: Phone chassis
  return `
  <svg width="260" height="510" viewBox="0 0 260 510" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="frameGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="50%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#334155"/>
      </linearGradient>
      <linearGradient id="screenWallpaper" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#6366f1"/>
        <stop offset="50%" stop-color="#a855f7"/>
        <stop offset="100%" stop-color="#ec4899"/>
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="256" height="506" rx="36" fill="url(#frameGrad)" stroke="#64748b" stroke-width="3"/>
    <rect x="8" y="8" width="244" height="494" rx="30" fill="#020617"/>
    <rect x="12" y="12" width="236" height="486" rx="26" fill="url(#screenWallpaper)"/>
    <circle cx="130" cy="28" r="5" fill="#000000"/>
    <circle cx="130" cy="28" r="2" fill="#1e293b"/>
    <rect x="95" y="484" width="70" height="4" rx="2" fill="rgba(255,255,255,0.7)"/>
  </svg>`
}

/**
 * Generates an official competitor-style 1200x675 studio thumbnail.
 * Adapts visual layout and insignia according to the category.
 */
export async function generateProductThumbnail(
  options: ThumbnailOptions
): Promise<GeneratedThumbnailResult> {
  const {
    title,
    slug,
    userId,
    deviceImageUrl,
    category,
  } = options

  const cat: ProductCategory =
    normalizeCategorySlug(category) ||
    detectProductCategory(title, category)

  const width = 1200
  const height = 675

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'devices')
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
  }

  const filename = `${slug}-official.webp`
  const filePath = path.join(uploadsDir, filename)
  const publicUrl = `/uploads/devices/${filename}`

  // 1. For mobile phones, try to download real photo if available
  let deviceBuf: Buffer | null = null
  if (cat === 'mobile-phones') {
    deviceBuf = await tryDownloadDevicePhoto(title, deviceImageUrl)
  }

  // 2. If photo not found or non-mobile, render the category-tailored vector graphic
  if (!deviceBuf) {
    const categorySvg = getCategoryGraphicSvg(cat, title)
    deviceBuf = await sharp(Buffer.from(categorySvg)).png().toBuffer()
  }

  // 3. Scale visual to fit nicely inside the studio canvas
  const scaledDevice = await sharp(deviceBuf)
    .resize({ height: 480, fit: 'inside' })
    .toBuffer()

  const scaledMeta = await sharp(scaledDevice).metadata()
  const deviceWidth = scaledMeta.width || 320
  const deviceHeight = scaledMeta.height || 480

  const deviceX = Math.round((width - deviceWidth) / 2)
  const deviceY = Math.round((height - deviceHeight) / 2) + 20

  // 4. Studio Background with Soft Contact Floor Shadow & Category Branding
  const cleanTitle = escapeXml(title.replace(/complete:\s*/i, '').replace(/price & real specs/i, '').trim())
  const branding = getCategoryBrandingLabels(cat)

  const svgBackground = `
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bgGrad" cx="50%" cy="46%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="65%" stop-color="#f8fafc"/>
        <stop offset="100%" stop-color="#e2e8f0"/>
      </radialGradient>
      <radialGradient id="shadowGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="rgba(15, 23, 42, 0.22)"/>
        <stop offset="45%" stop-color="rgba(15, 23, 42, 0.08)"/>
        <stop offset="100%" stop-color="rgba(15, 23, 42, 0)"/>
      </radialGradient>
    </defs>
    
    <!-- Seamless White Studio Backdrop -->
    <rect width="${width}" height="${height}" fill="url(#bgGrad)"/>
    
    <!-- Contact Floor Shadow under device -->
    <ellipse cx="${width / 2}" cy="${deviceY + deviceHeight - 8}" rx="${Math.max(deviceWidth * 0.55, 90)}" ry="20" fill="url(#shadowGrad)"/>

    <!-- Category Branding Badge -->
    <rect x="50" y="45" width="280" height="34" rx="17" fill="rgba(15, 23, 42, 0.05)" stroke="rgba(15, 23, 42, 0.08)" stroke-width="1"/>
    <text x="66" y="67" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="#0f172a" letter-spacing="1">${escapeXml(branding.badge)}</text>
    
    <!-- Title & Subtitle -->
    <text x="50" y="122" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="30" font-weight="800" fill="#0f172a" letter-spacing="-0.5">${cleanTitle}</text>
    <text x="50" y="148" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="500" fill="#64748b">${escapeXml(branding.subtitle)}</text>
  </svg>`

  const finalWebpBuffer = await sharp(Buffer.from(svgBackground))
    .composite([
      {
        input: scaledDevice,
        top: deviceY,
        left: deviceX,
      },
    ])
    .webp({ quality: 92 })
    .toBuffer()

  await persistUpload(filePath, finalWebpBuffer)

  // 5. Create or find database user
  let targetUserId = userId
  if (!targetUserId) {
    const defaultUser = await prisma.user.findFirst({ orderBy: { createdAt: 'asc' } })
    targetUserId = defaultUser?.id || ''
  }

  // 6. Save MediaAsset to database
  const asset = await prisma.mediaAsset.create({
    data: {
      filename,
      originalName: `${title} Official ${branding.badge}`,
      mimeType: 'image/webp',
      size: finalWebpBuffer.length,
      width,
      height,
      url: publicUrl,
      altText: `${title} - ${branding.badge}`,
      uploadedById: targetUserId,
    },
  })

  return {
    mediaId: asset.id,
    url: publicUrl,
    filename,
    width,
    height,
  }
}

export const generateStudioThumbnail = generateProductThumbnail
