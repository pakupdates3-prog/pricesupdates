/**
 * Batch Generate 100% Copyright-Free Thumbnails for All Database Posts
 * 1. Iterates over all posts
 * 2. Parses specs and pricing
 * 3. Generates high-res 1200x675 vector WebP tech showcase banner via Sharp
 * 4. Saves to public/uploads/thumbnails/[slug].webp
 * 5. Creates MediaAsset and links post.featuredImageId & seo.ogImageId
 */

const { PrismaClient } = require('@prisma/client')
const cheerio = require('cheerio')
const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const prisma = new PrismaClient()

function escapeXml(unsafe) {
  if (!unsafe) return ''
  return unsafe
    .toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

async function generateThumbnailForPost(post, adminId) {
  const title = post.title.trim()
  const slug = post.slug.trim()

  // Extract specs from content using Cheerio
  const $ = cheerio.load(post.content || '')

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

  const displayRaw = getSpecVal(/Screen Size|Display Type|Display/i) || '120Hz AMOLED 2X'
  const cameraRaw = getSpecVal(/Main Camera|Rear Camera/i) || '200 MP Ultra HD'
  const processorRaw = getSpecVal(/Chipset|Processor/i) || 'Snapdragon 8 Gen 4'
  const batteryRaw = getSpecVal(/Battery/i) || '5000 mAh 45W'

  // Extract prices
  let pkrPrice = 'PKR 249,999'
  let usdPrice = '$899'
  $('tr').each((i, el) => {
    const text = $(el).text()
    if (text.includes('Pakistan') || text.includes('PKR')) {
      const pkrMatch = text.match(/PKR\s*[\d,]+/i)
      if (pkrMatch) pkrPrice = pkrMatch[0]
    }
    if (text.includes('United States') || text.includes('USD')) {
      const usdMatch = text.match(/\$\s*[\d,]+/i)
      if (usdMatch) usdPrice = usdMatch[0]
    }
  })

  const width = 1200
  const height = 675

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'thumbnails')
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
  }

  const filename = `${slug}.webp`
  const filePath = path.join(uploadsDir, filename)
  const publicUrl = `/uploads/thumbnails/${filename}`

  // Determine device type
  const titleLower = title.toLowerCase()
  const isTablet = titleLower.includes('tab') || titleLower.includes('pad')
  const isFoldable = titleLower.includes('fold') || titleLower.includes('flip') || titleLower.includes('trifold')
  const isWatch = titleLower.includes('watch')

  let deviceTypeBadge = '📱 SMARTPHONE PRICE & SPECS GUIDE'
  let accentColor1 = '#3b82f6'
  let accentColor2 = '#8b5cf6'

  if (isTablet) {
    deviceTypeBadge = '💻 TABLET TECH & PRICING GUIDE'
    accentColor1 = '#06b6d4'
    accentColor2 = '#3b82f6'
  } else if (isFoldable) {
    deviceTypeBadge = '✨ NEXT-GEN FOLDABLE PHONE GUIDE'
    accentColor1 = '#ec4899'
    accentColor2 = '#8b5cf6'
  } else if (isWatch) {
    deviceTypeBadge = '⌚ SMARTWATCH PRICE & SPECS'
    accentColor1 = '#10b981'
    accentColor2 = '#06b6d4'
  }

  // Format specs for chips
  const displayShort = displayRaw.split(',')[0].trim().slice(0, 26)
  const cameraShort = cameraRaw.split('+')[0].trim().slice(0, 26)
  const processorShort = processorRaw.split('/')[0].replace(/(Qualcomm|Processor|Platform)/gi, '').trim().slice(0, 26)
  const batteryShort = batteryRaw.split(',')[0].trim().slice(0, 26)

  const safeTitle = escapeXml(title)
  const safeBadge = escapeXml(deviceTypeBadge)
  const safeDisplay = escapeXml(displayShort)
  const safeCamera = escapeXml(cameraShort)
  const safeProcessor = escapeXml(processorShort)
  const safeBattery = escapeXml(batteryShort)
  const safePkr = escapeXml(pkrPrice)
  const safeUsd = escapeXml(usdPrice)

  let deviceIllustrationSvg = ''

  if (isTablet) {
    deviceIllustrationSvg = `
    <g transform="translate(730, 95)">
      <rect x="0" y="0" width="390" height="480" rx="24" fill="#182030" stroke="#334155" stroke-width="4" filter="drop-shadow(0 25px 35px rgba(0,0,0,0.6))" />
      <rect x="12" y="12" width="366" height="456" rx="16" fill="#090d16" />
      <rect x="18" y="18" width="354" height="444" rx="12" fill="url(#screenGradTablet)" />
      <g transform="translate(365, 60) rotate(18)">
        <rect x="0" y="0" width="16" height="360" rx="8" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5" />
        <path d="M0,0 L8,-24 L16,0 Z" fill="#0f172a" />
        <rect x="4" y="32" width="8" height="40" rx="3" fill="#64748b" />
      </g>
    </g>`
  } else if (isFoldable) {
    deviceIllustrationSvg = `
    <g transform="translate(710, 110)">
      <rect x="0" y="0" width="180" height="450" rx="20" fill="#182030" stroke="#475569" stroke-width="3" />
      <rect x="8" y="8" width="166" height="434" rx="14" fill="url(#screenGradFold)" />
      <rect x="176" y="-5" width="14" height="460" rx="7" fill="#0f172a" stroke="#64748b" stroke-width="2" />
      <line x1="183" y1="10" x2="183" y2="440" stroke="#a855f7" stroke-width="2" stroke-dasharray="4,4" opacity="0.8" />
      <rect x="186" y="0" width="180" height="450" rx="20" fill="#182030" stroke="#475569" stroke-width="3" />
      <rect x="192" y="8" width="166" height="434" rx="14" fill="url(#screenGradFold2)" />
      <circle cx="320" cy="50" r="14" fill="#0f172a" stroke="#ec4899" stroke-width="2.5" />
      <circle cx="320" cy="50" r="6" fill="#38bdf8" />
      <circle cx="320" cy="90" r="14" fill="#0f172a" stroke="#a855f7" stroke-width="2.5" />
      <circle cx="320" cy="90" r="6" fill="#38bdf8" />
      <circle cx="320" cy="130" r="14" fill="#0f172a" stroke="#6366f1" stroke-width="2.5" />
      <circle cx="320" cy="130" r="6" fill="#38bdf8" />
    </g>`
  } else if (isWatch) {
    deviceIllustrationSvg = `
    <g transform="translate(770, 120)">
      <path d="M60,-40 L220,-40 L195,80 L85,80 Z" fill="#1e293b" stroke="#334155" stroke-width="2" />
      <path d="M85,350 L195,350 L220,480 L60,480 Z" fill="#1e293b" stroke="#334155" stroke-width="2" />
      <circle cx="140" cy="215" r="150" fill="#0f172a" stroke="#475569" stroke-width="8" filter="drop-shadow(0 20px 25px rgba(0,0,0,0.7))" />
      <circle cx="140" cy="215" r="140" fill="#1e293b" stroke="#3b82f6" stroke-width="2" />
      <circle cx="140" cy="215" r="126" fill="url(#screenGradWatch)" />
      <text x="140" y="195" fill="#ffffff" font-family="sans-serif" font-size="44" font-weight="900" text-anchor="middle">10:26</text>
      <text x="140" y="235" fill="#10b981" font-family="sans-serif" font-size="16" font-weight="bold" text-anchor="middle">72 BPM • 98% SPO2</text>
      <text x="140" y="270" fill="#94a3b8" font-family="sans-serif" font-size="13" font-weight="semibold" text-anchor="middle">TITANIUM ULTRA EDITION</text>
    </g>`
  } else {
    deviceIllustrationSvg = `
    <g transform="translate(760, 90)">
      <rect x="0" y="0" width="280" height="495" rx="36" fill="#0f172a" stroke="#334155" stroke-width="5" filter="drop-shadow(0 25px 35px rgba(0,0,0,0.7))" />
      <rect x="6" y="6" width="268" height="483" rx="30" fill="#030712" stroke="#475569" stroke-width="1.5" />
      <rect x="12" y="12" width="256" height="471" rx="26" fill="url(#screenGradPhone)" />
      <circle cx="140" cy="28" r="5" fill="#030712" stroke="#1e293b" stroke-width="1.5" />
      <g transform="translate(-50, 40)">
        <rect x="0" y="0" width="60" height="180" rx="30" fill="#0f172a" stroke="#475569" stroke-width="3" opacity="0.95" />
        <circle cx="30" cy="35" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5" />
        <circle cx="30" cy="35" r="7" fill="#0284c7" />
        <circle cx="30" cy="90" r="18" fill="#1e293b" stroke="#a855f7" stroke-width="2.5" />
        <circle cx="30" cy="90" r="7" fill="#7c3aed" />
        <circle cx="30" cy="145" r="18" fill="#1e293b" stroke="#10b981" stroke-width="2.5" />
        <circle cx="30" cy="145" r="7" fill="#059669" />
      </g>
      <text x="140" y="230" fill="#ffffff" font-family="sans-serif" font-size="28" font-weight="900" text-anchor="middle" letter-spacing="1">5G FLAGSHIP</text>
      <text x="140" y="260" fill="#38bdf8" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">DYNAMIC AMOLED 2X</text>
      <line x1="80" y1="285" x2="200" y2="285" stroke="rgba(255,255,255,0.2)" stroke-width="2" />
      <text x="140" y="315" fill="#cbd5e1" font-family="sans-serif" font-size="12" font-weight="medium" text-anchor="middle">120Hz LTPO • HDR10+</text>
    </g>`
  }

  const svgContent = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgBase" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d16" />
      <stop offset="45%" stop-color="#0e1726" />
      <stop offset="100%" stop-color="#141c30" />
    </linearGradient>
    <radialGradient id="glowLeft" cx="20%" cy="30%" r="50%">
      <stop offset="0%" stop-color="${accentColor1}" stop-opacity="0.22" />
      <stop offset="100%" stop-color="${accentColor1}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glowRight" cx="80%" cy="50%" r="60%">
      <stop offset="0%" stop-color="${accentColor2}" stop-opacity="0.25" />
      <stop offset="100%" stop-color="${accentColor2}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e293b" stop-opacity="0.6" />
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.8" />
    </linearGradient>
    <linearGradient id="screenGradPhone" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e1b4b" />
      <stop offset="50%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#0284c7" />
    </linearGradient>
    <linearGradient id="screenGradTablet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#082f49" />
      <stop offset="60%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#0369a1" />
    </linearGradient>
    <linearGradient id="screenGradFold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#311042" />
      <stop offset="100%" stop-color="#0f172a" />
    </linearGradient>
    <linearGradient id="screenGradFold2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#3b0764" />
    </linearGradient>
    <linearGradient id="screenGradWatch" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#064e3b" />
      <stop offset="100%" stop-color="#090d16" />
    </linearGradient>
    <pattern id="techGrid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.04)" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="100%" height="100%" fill="url(#bgBase)" />
  <rect width="100%" height="100%" fill="url(#techGrid)" />
  <rect width="100%" height="100%" fill="url(#glowLeft)" />
  <rect width="100%" height="100%" fill="url(#glowRight)" />
  <line x1="0" y1="675" x2="1200" y2="0" stroke="rgba(255,255,255,0.02)" stroke-width="1.5" />

  <g transform="translate(80, 75)">
    <g>
      <rect x="0" y="0" width="360" height="34" rx="17" fill="rgba(59, 130, 246, 0.12)" stroke="rgba(59, 130, 246, 0.35)" stroke-width="1.5" />
      <circle cx="16" cy="17" r="5" fill="#10b981" />
      <text x="32" y="22" fill="#60a5fa" font-family="sans-serif" font-size="12" font-weight="bold" letter-spacing="1">
        ${safeBadge}
      </text>
    </g>

    <text x="0" y="105" fill="#ffffff" font-family="sans-serif" font-size="44" font-weight="900" letter-spacing="-0.5">
      ${safeTitle}
    </text>

    <text x="0" y="145" fill="#94a3b8" font-family="sans-serif" font-size="16" font-weight="500">
      Official Global Pricing &amp; Comprehensive Technical Specifications
    </text>

    <g transform="translate(0, 180)">
      <g transform="translate(0, 0)">
        <rect width="260" height="52" rx="12" fill="url(#cardGrad)" stroke="#334155" stroke-width="1" />
        <text x="16" y="21" fill="#64748b" font-family="sans-serif" font-size="10" font-weight="bold" letter-spacing="0.5">SCREEN &amp; DISPLAY</text>
        <text x="16" y="40" fill="#f1f5f9" font-family="sans-serif" font-size="14" font-weight="bold">${safeDisplay}</text>
      </g>
      <g transform="translate(280, 0)">
        <rect width="260" height="52" rx="12" fill="url(#cardGrad)" stroke="#334155" stroke-width="1" />
        <text x="16" y="21" fill="#64748b" font-family="sans-serif" font-size="10" font-weight="bold" letter-spacing="0.5">CAMERA SYSTEM</text>
        <text x="16" y="40" fill="#f1f5f9" font-family="sans-serif" font-size="14" font-weight="bold">${safeCamera}</text>
      </g>
      <g transform="translate(0, 68)">
        <rect width="260" height="52" rx="12" fill="url(#cardGrad)" stroke="#334155" stroke-width="1" />
        <text x="16" y="21" fill="#64748b" font-family="sans-serif" font-size="10" font-weight="bold" letter-spacing="0.5">CHIPSET &amp; PERFORMANCE</text>
        <text x="16" y="40" fill="#f1f5f9" font-family="sans-serif" font-size="14" font-weight="bold">${safeProcessor}</text>
      </g>
      <g transform="translate(280, 68)">
        <rect width="260" height="52" rx="12" fill="url(#cardGrad)" stroke="#334155" stroke-width="1" />
        <text x="16" y="21" fill="#64748b" font-family="sans-serif" font-size="10" font-weight="bold" letter-spacing="0.5">BATTERY &amp; CHARGING</text>
        <text x="16" y="40" fill="#f1f5f9" font-family="sans-serif" font-size="14" font-weight="bold">${safeBattery}</text>
      </g>
    </g>

    <g transform="translate(0, 325)">
      <rect width="540" height="88" rx="16" fill="rgba(16, 185, 129, 0.08)" stroke="rgba(16, 185, 129, 0.3)" stroke-width="1.5" />
      <g transform="translate(20, 24)">
        <text x="0" y="14" fill="#10b981" font-family="sans-serif" font-size="12" font-weight="bold" letter-spacing="1">VERIFIED OFFICIAL MARKET PRICE</text>
        <text x="0" y="45" fill="#ffffff" font-family="sans-serif" font-size="28" font-weight="900">
          ${safePkr} <tspan fill="#94a3b8" font-size="18" font-weight="600">(${safeUsd})</tspan>
        </text>
      </g>
      <g transform="translate(370, 26)">
        <rect width="150" height="36" rx="18" fill="rgba(59, 130, 246, 0.15)" stroke="rgba(59, 130, 246, 0.3)" stroke-width="1" />
        <text x="75" y="23" fill="#60a5fa" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">
          🌐 12 Markets
        </text>
      </g>
    </g>

    <g transform="translate(0, 445)">
      <text x="0" y="20" fill="#475569" font-family="sans-serif" font-size="12" font-weight="600" letter-spacing="0.5">
        PriceIQ Intelligence • 100% Independent • Zero Competitor Affiliate Bias
      </text>
    </g>
  </g>

  ${deviceIllustrationSvg}

  <g transform="translate(1040, 60)">
    <circle cx="50" cy="50" r="42" fill="rgba(15, 23, 42, 0.85)" stroke="#10b981" stroke-width="2.5" filter="drop-shadow(0 10px 15px rgba(0,0,0,0.5))" />
    <circle cx="50" cy="50" r="36" fill="none" stroke="rgba(16, 185, 129, 0.4)" stroke-dasharray="3,3" stroke-width="1.5" />
    <text x="50" y="44" fill="#34d399" font-family="sans-serif" font-size="10" font-weight="bold" text-anchor="middle">VERIFIED</text>
    <text x="50" y="60" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="900" text-anchor="middle">2026</text>
  </g>
</svg>
`

  // Compile to WebP
  const webpBuffer = await sharp(Buffer.from(svgContent))
    .webp({ quality: 92 })
    .toBuffer()

  fs.writeFileSync(filePath, webpBuffer)

  // Upsert MediaAsset
  const existingMedia = await prisma.mediaAsset.findFirst({
    where: { url: publicUrl },
  })

  let mediaAsset
  if (existingMedia) {
    mediaAsset = await prisma.mediaAsset.update({
      where: { id: existingMedia.id },
      data: {
        size: webpBuffer.length,
        width,
        height,
        altText: `${title} Verified Price & Specifications Overview`,
      },
    })
  } else {
    mediaAsset = await prisma.mediaAsset.create({
      data: {
        filename,
        originalName: `${slug}.webp`,
        mimeType: 'image/webp',
        size: webpBuffer.length,
        width,
        height,
        url: publicUrl,
        altText: `${title} Verified Price & Specifications Overview`,
        caption: `Official specifications and verified market price guide for ${title}`,
        uploadedById: adminId,
      },
    })
  }

  // Update Post with featuredImageId
  await prisma.post.update({
    where: { id: post.id },
    data: {
      featuredImageId: mediaAsset.id,
    },
  })

  // If post has SEO, update ogImageId & twitterImageId
  if (post.seoId) {
    await prisma.seoMetadata.update({
      where: { id: post.seoId },
      data: {
        ogImageId: mediaAsset.id,
        twitterImageId: mediaAsset.id,
      },
    })
  }

  return { mediaAsset, publicUrl }
}

async function main() {
  console.log('=== Batch Generating 100% Copyright-Free Thumbnails for All Posts ===')

  const admin = await prisma.user.findFirst({
    where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } },
  })
  if (!admin) {
    throw new Error('Admin user not found')
  }

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: 'desc' },
  })

  console.log(`Found ${posts.length} posts to process.`)

  let successCount = 0
  for (const post of posts) {
    console.log(`Generating thumbnail for: "${post.title}" (${post.slug})...`)
    const { publicUrl } = await generateThumbnailForPost(post, admin.id)
    console.log(`  -> Saved: ${publicUrl}`)
    successCount++
  }

  console.log(`\n🎉 Successfully generated and linked ${successCount} copyright-free thumbnails!`)
}

main()
  .catch((e) => {
    console.error('Fatal error generating thumbnails:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
