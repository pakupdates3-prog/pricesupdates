import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import fs from 'fs'
import path from 'path'
import axios from 'axios'
import { optimizeAndConvertToWebp } from '@/lib/media/image-processor'
import { persistUpload } from '@/lib/media/storage'

export async function POST(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const urlObj = new URL(req.url)
    const isFavicon = urlObj.searchParams.get('isFavicon') === 'true'
    const isLogo = urlObj.searchParams.get('isLogo') === 'true'
    const qualityParam = urlObj.searchParams.get('quality')
    const quality = qualityParam ? parseInt(qualityParam, 10) : 85

    const contentType = req.headers.get('content-type') || ''

    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    // Get an admin/default user to associate with uploadedById
    const defaultUser = await prisma.user.findFirst({
      orderBy: { createdAt: 'asc' },
    })

    if (!defaultUser) {
      return NextResponse.json(
        { error: 'No user account found to associate media asset.' },
        { status: 400 }
      )
    }

    let rawBuffer: Buffer
    let originalName = 'image.jpg'
    let altText = ''

    // Mode A: JSON with external Image URL (e.g., from GSMArena, official source, or web)
    if (contentType.includes('application/json')) {
      const body = await req.json()
      const { imageUrl, altText: bodyAltText, isFavicon: jsonFavicon, isLogo: jsonLogo } = body

      if (!imageUrl || typeof imageUrl !== 'string') {
        return NextResponse.json({ error: 'Valid imageUrl is required' }, { status: 400 })
      }

      altText = bodyAltText || ''
      const effectiveFavicon = isFavicon || jsonFavicon === true
      const effectiveLogo = isLogo || jsonLogo === true

      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 15000,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        },
      })

      rawBuffer = Buffer.from(response.data)
      try {
        originalName = path.basename(new URL(imageUrl).pathname) || 'downloaded-image.jpg'
      } catch {
        originalName = 'downloaded-image.jpg'
      }

      // Auto-compress and convert to WebP
      const optimized = await optimizeAndConvertToWebp(rawBuffer, originalName, {
        isFavicon: effectiveFavicon,
        isLogo: effectiveLogo,
        quality,
      })

      const filePath = path.join(uploadDir, optimized.filename)
      await persistUpload(filePath, optimized.buffer)

      const asset = await prisma.mediaAsset.create({
        data: {
          filename: optimized.filename,
          originalName,
          mimeType: optimized.mimeType,
          size: optimized.size,
          width: optimized.width,
          height: optimized.height,
          url: `/uploads/${optimized.filename}`,
          altText: altText || originalName,
          uploadedById: defaultUser.id,
        },
      })

      return NextResponse.json({
        success: true,
        asset: {
          id: asset.id,
          url: asset.url,
          filename: asset.filename,
          size: asset.size,
          width: asset.width,
          height: asset.height,
          mimeType: asset.mimeType,
          originalName: asset.originalName,
        },
      })
    }

    // Mode B: Multipart form data (Direct file upload from browser)
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData()
      const file = formData.get('file') as File | null
      const formAlt = (formData.get('altText') as string) || ''
      const formFavicon = formData.get('isFavicon') === 'true' || isFavicon
      const formLogo = formData.get('isLogo') === 'true' || isLogo

      if (!file) {
        return NextResponse.json({ error: 'No file provided in form data' }, { status: 400 })
      }

      originalName = file.name || 'uploaded-image.jpg'
      altText = formAlt || originalName

      const arrayBuffer = await file.arrayBuffer()
      rawBuffer = Buffer.from(arrayBuffer)

      // Auto-compress and convert to WebP
      const optimized = await optimizeAndConvertToWebp(rawBuffer, originalName, {
        isFavicon: formFavicon,
        isLogo: formLogo,
        quality,
      })

      const filePath = path.join(uploadDir, optimized.filename)
      await persistUpload(filePath, optimized.buffer)

      const asset = await prisma.mediaAsset.create({
        data: {
          filename: optimized.filename,
          originalName,
          mimeType: optimized.mimeType,
          size: optimized.size,
          width: optimized.width,
          height: optimized.height,
          url: `/uploads/${optimized.filename}`,
          altText: altText || originalName,
          uploadedById: defaultUser.id,
        },
      })

      return NextResponse.json({
        success: true,
        asset: {
          id: asset.id,
          url: asset.url,
          filename: asset.filename,
          size: asset.size,
          width: asset.width,
          height: asset.height,
          mimeType: asset.mimeType,
          originalName: asset.originalName,
        },
      })
    }

    return NextResponse.json({ error: 'Unsupported Content-Type' }, { status: 400 })
  } catch (err: any) {
    console.error('[API /api/media/upload] Upload error:', err)
    return NextResponse.json({ error: err.message || 'File upload failed' }, { status: 500 })
  }
}
