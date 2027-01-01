import path from 'path'
import fs from 'fs'
import sharp from 'sharp'
import * as cheerio from 'cheerio'
import prisma from '@/lib/db'
import { persistUpload } from '@/lib/media/storage'

/**
 * Real device photos only. A visitor wants to see how the phone or laptop actually looks,
 * so nothing is drawn or generated here: the source photo is placed on a plain white canvas.
 */

/** the product photo of a specification page ('' when there is none) */
export function pickDevicePhoto(html: string, pageUrl: string): string {
  const $ = cheerio.load(html)
  const host = (() => { try { return new URL(pageUrl).hostname } catch { return '' } })()
  const h1 = $('h1').first().text().toLowerCase().replace(/[^a-z0-9]/g, '')
  const named = () =>
    $('img')
      .toArray()
      .find((i) => {
        const alt = ($(i).attr('alt') || '').toLowerCase().replace(/[^a-z0-9]/g, '')
        return alt.length > 4 && h1.startsWith(alt)
      })
  const srcOf = (el: any) => (el ? $(el).attr('data-src') || $(el).attr('data-lazy-src') || $(el).attr('src') || '' : '')
  let src = ''
  if (host.includes('gsmarena')) src = srcOf($('.specs-photo-main img')[0])
  else if (host.includes('mygsm')) src = srcOf($('img[src*="/uploads/devices/"]')[0])
  else if (host.includes('phoneworld')) src = srcOf($('img[src*="product-featured-images"]')[0])
  else if (host.includes('propakistani') || host.includes('whatmobile')) src = $('meta[property="og:image"]').attr('content') || ''
  else src = srcOf(named())
  if (!src || /logo|default|placeholder|no-?image|banner|\.svg/i.test(src)) return ''
  try { return new URL(src, pageUrl).href } catch { return '' }
}

/** turns the downloaded photo (already stored as <slug>-front.webp) into the post's featured image */
export async function saveRealPhoto(frontUrl: string, slug: string, title: string, userId?: string): Promise<{ mediaId: string; url: string } | null> {
  const source = path.join(process.cwd(), 'public', frontUrl)
  if (!fs.existsSync(source)) return null
  const photo = await sharp(source).resize({ width: 1100, height: 640, fit: 'inside' }).toBuffer()
  const buffer = await sharp({ create: { width: 1200, height: 675, channels: 3, background: '#ffffff' } })
    .composite([{ input: photo, gravity: 'centre' }])
    .webp({ quality: 90 })
    .toBuffer()
  const filename = `${slug}-photo.webp`
  await persistUpload(path.join(process.cwd(), 'public', 'uploads', 'devices', filename), buffer)
  const owner = userId || (await prisma.user.findFirst({ orderBy: { createdAt: 'asc' }, select: { id: true } }))?.id || ''
  const url = `/uploads/devices/${filename}`
  const asset = await prisma.mediaAsset.create({
    data: { filename, originalName: `${title} photo`, mimeType: 'image/webp', size: buffer.length, width: 1200, height: 675, url, altText: title, uploadedById: owner },
  })
  return { mediaId: asset.id, url }
}
