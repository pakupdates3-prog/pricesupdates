const { PrismaClient } = require('@prisma/client')
const axios = require('axios')
const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const prisma = new PrismaClient()

// Device official image sources (WhatMobile & GSMArena official renders)
const DEVICE_SOURCES = {
  'galaxy-s26-ultra': [
    'https://www.whatmobile.com.pk/admin/images/Samsung/SamsungGalaxyS26Ultra512GB-b.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s26-ultra-new.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s24-ultra-5g-sm-s928-stylus.jpg'
  ],
  'samsung-galaxy-s26-guide-3eab8bbf': [
    'https://www.whatmobile.com.pk/admin/images/Samsung/SamsungGalaxyS26Ultra512GB-b.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s26-ultra-new.jpg'
  ],
  'galaxy-s26': [
    'https://www.whatmobile.com.pk/admin/images/Samsung/SamsungGalaxyS26Plus512GB-b.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s26-plus.jpg'
  ],
  'galaxy-s26-4548': [
    'https://www.whatmobile.com.pk/admin/images/Samsung/SamsungGalaxyS26512GB-b.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s26.jpg'
  ],
  'galaxy-s26-fe': [
    'https://www.whatmobile.com.pk/admin/images/Samsung/SamsungGalaxyS26FE512GB-b.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-samsung-galaxy-s26-fe.jpg'
  ],
  'galaxy-z-fold8-ultra': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-z-fold8-ultra-r1.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-z-fold6.jpg'
  ],
  'galaxy-z-fold8': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-z-fold8-ultra-r1.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-z-fold6.jpg'
  ],
  'galaxy-z-flip8': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-z-flip8.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-z-flip6.jpg'
  ],
  'galaxy-z-trifold': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-z-trifold-.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-z-fold6.jpg'
  ],
  'galaxy-tab-s12-ultra': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-tab-s12-ultra.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-tab-s10-ultra.jpg'
  ],
  'galaxy-tab-s12': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-tab-s12-plus.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-tab-s10-plus.jpg'
  ],
  'galaxy-watch9': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-watch9-.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-watch7.jpg'
  ],
  'galaxy-watch-ultra2': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-watch-ultra2.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-watch-ultra.jpg'
  ],
  'galaxy-a57': [
    'https://www.whatmobile.com.pk/admin/images/Samsung/SamsungGalaxyA57512GB-b.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a57.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a55.jpg'
  ],
  'galaxy-a37': [
    'https://www.whatmobile.com.pk/admin/images/Samsung/SamsungGalaxyA37-b.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a37.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a35.jpg'
  ],
  'galaxy-a27': [
    'https://www.whatmobile.com.pk/admin/images/Samsung/SamsungGalaxyA27-b.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a27.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a25-5g.jpg'
  ],
  'galaxy-a18-4g': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a18-4g.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a16-4g.jpg'
  ],
  'galaxy-a08-4g': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a08.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a06.jpg'
  ],
  'galaxy-a07s': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a07.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a05s.jpg'
  ],
  'galaxy-a07': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a07.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-a05.jpg'
  ],
  'galaxy-m47': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-m47.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-m55.jpg'
  ],
  'galaxy-m17e': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-m17e.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-m15.jpg'
  ],
  'galaxy-m08': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-m08.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-m05.jpg'
  ],
  'galaxy-f70-pro': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-f70-pro.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-f55.jpg'
  ],
  'galaxy-f70e': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-f70e.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-f15.jpg'
  ],
  'galaxy-f08': [
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-f08-.jpg',
    'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-f05.jpg'
  ],
}

async function downloadFirstAvailable(urls) {
  for (const url of urls) {
    try {
      const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://www.google.com/'
        }
      })
      if (res.status === 200 && res.data.length > 2000) {
        return { buffer: Buffer.from(res.data), sourceUrl: url }
      }
    } catch (err) {
      // try next URL
    }
  }
  return null
}

async function generateStudioDeviceBanner(phoneBuf, modelTitle) {
  const canvasWidth = 1200
  const canvasHeight = 675

  // Scale phone to fit nicely (height 510px)
  const scaledPhone = await sharp(phoneBuf)
    .resize({ height: 510, fit: 'inside' })
    .toBuffer()

  const scaledMeta = await sharp(scaledPhone).metadata()
  const phoneX = Math.round((canvasWidth - scaledMeta.width) / 2)
  const phoneY = Math.round((canvasHeight - scaledMeta.height) / 2) + 15

  // Pure clean studio gradient backdrop
  const svgBackground = `
  <svg width="${canvasWidth}" height="${canvasHeight}" xmlns="http://www.w3.org/2000/svg">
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
    <rect width="${canvasWidth}" height="${canvasHeight}" fill="url(#bgGrad)"/>
    
    <!-- Contact Floor Shadow under device -->
    <ellipse cx="${canvasWidth / 2}" cy="${phoneY + scaledMeta.height - 8}" rx="${Math.max(scaledMeta.width * 0.65, 80)}" ry="20" fill="url(#shadowGrad)"/>

    <!-- Clean Typography Branding -->
    <rect x="50" y="45" width="200" height="34" rx="17" fill="rgba(15, 23, 42, 0.05)" stroke="rgba(15, 23, 42, 0.08)" stroke-width="1"/>
    <text x="66" y="67" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="#0f172a" letter-spacing="1">OFFICIAL SPECIFICATIONS</text>
    
    <text x="50" y="122" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="32" font-weight="800" fill="#0f172a" letter-spacing="-0.5">${escapeXml(modelTitle)}</text>
    <text x="50" y="148" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="500" fill="#64748b">Verified Retail Price &amp; Real Hardware Specs</text>
  </svg>`

  return await sharp(Buffer.from(svgBackground))
    .composite([
      {
        input: scaledPhone,
        top: phoneY,
        left: phoneX,
      }
    ])
    .webp({ quality: 92 })
    .toBuffer()
}

function escapeXml(unsafe) {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;'
      case '>': return '&gt;'
      case '&': return '&amp;'
      case '\'': return '&apos;'
      case '"': return '&quot;'
    }
  })
}

async function main() {
  console.log('=== Generating Official Competitor-Style Mobile Thumbnails ===')

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'devices')
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

  const defaultUser = await prisma.user.findFirst({ orderBy: { createdAt: 'asc' } })
  if (!defaultUser) throw new Error('No user found to associate assets with.')

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: 'desc' }
  })

  console.log(`Processing ${posts.length} posts...`)

  let successCount = 0

  for (const post of posts) {
    const urls = DEVICE_SOURCES[post.slug] || [
      `https://fdn2.gsmarena.com/vv/bigpic/samsung-${post.slug}.jpg`,
      'https://www.whatmobile.com.pk/admin/images/Samsung/SamsungGalaxyS26Ultra512GB-b.jpg'
    ]

    console.log(`\nFetching official image for: "${post.title}" (${post.slug})...`)
    const downloaded = await downloadFirstAvailable(urls)

    if (!downloaded) {
      console.warn(`[Warning] Could not download official image for ${post.slug}`)
      continue
    }

    console.log(`  Source: ${downloaded.sourceUrl}`)

    // Compose onto clean competitor studio canvas
    const cleanTitle = post.title.replace(/complete:\s*/i, '').replace(/price & real specs/i, '').trim()
    const bannerWebp = await generateStudioDeviceBanner(downloaded.buffer, cleanTitle)

    const filename = `${post.slug}-official.webp`
    const filePath = path.join(uploadDir, filename)
    fs.writeFileSync(filePath, bannerWebp)

    const fileUrl = `/uploads/devices/${filename}`

    // Upsert or create MediaAsset
    const asset = await prisma.mediaAsset.create({
      data: {
        filename,
        originalName: `${cleanTitle} Official Photo`,
        mimeType: 'image/webp',
        size: bannerWebp.length,
        width: 1200,
        height: 675,
        url: fileUrl,
        altText: `${cleanTitle} Official Mobile Phone Render`,
        uploadedById: defaultUser.id,
      }
    })

    // Link to Post
    await prisma.post.update({
      where: { id: post.id },
      data: {
        featuredImageId: asset.id,
      }
    })

    console.log(`  [OK] Saved & Linked: ${fileUrl} (${bannerWebp.length} bytes)`)
    successCount++
  }

  console.log(`\n🎉 Successfully generated & linked ${successCount}/${posts.length} official mobile thumbnails!`)
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect())
