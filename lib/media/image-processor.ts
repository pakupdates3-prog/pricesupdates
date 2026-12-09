import sharp from 'sharp'
import path from 'path'
import { nanoid } from 'nanoid'

export interface ImageOptimizationOptions {
  isFavicon?: boolean
  isLogo?: boolean
  quality?: number
  maxWidth?: number
  maxHeight?: number
}

export interface OptimizedImageResult {
  buffer: Buffer
  filename: string
  mimeType: string
  size: number
  width: number
  height: number
  format: string
}

/**
 * Universal Image Optimizer:
 * Automatically compresses ANY image format (PNG, JPG, JPEG, GIF, TIFF, BMP, AVIF, etc.)
 * and converts it into high-quality modern WebP format.
 */
export async function optimizeAndConvertToWebp(
  inputBuffer: Buffer,
  originalFilename: string = 'image.jpg',
  options: ImageOptimizationOptions = {}
): Promise<OptimizedImageResult> {
  const {
    isFavicon = false,
    isLogo = false,
    quality = 85,
    maxWidth = 1920,
    maxHeight,
  } = options

  // Check if it's an SVG file
  const isSvg =
    originalFilename.toLowerCase().endsWith('.svg') ||
    inputBuffer.slice(0, 100).toString('utf-8').includes('<svg')

  if (isSvg && !isFavicon) {
    // Keep pure SVGs for vector icons/logos
    const cleanBaseName = path.basename(originalFilename, path.extname(originalFilename))
    const filename = `${cleanBaseName}-${nanoid(6)}.svg`
    return {
      buffer: inputBuffer,
      filename,
      mimeType: 'image/svg+xml',
      size: inputBuffer.length,
      width: 500,
      height: 500,
      format: 'svg',
    }
  }

  let pipeline = sharp(inputBuffer, { failOnError: false }).rotate() // Auto-orient based on EXIF

  const meta = await pipeline.metadata()
  let width = meta.width || 800
  let height = meta.height || 600

  if (isFavicon) {
    // Favicon icon standard: 128x128 square WebP
    pipeline = pipeline.resize(128, 128, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    }).webp({
      quality: 95,
      lossless: true,
    })
    width = 128
    height = 128
  } else if (isLogo) {
    // Logo: preserve alpha channel, max height 140px, high quality
    pipeline = pipeline.resize({
      height: maxHeight || 140,
      fit: 'inside',
      withoutEnlargement: true,
    }).webp({
      quality: 92,
      alphaQuality: 100,
      effort: 5,
    })
  } else {
    // Standard Content / Featured Image: max width 1920px, WebP quality 85
    if (width > maxWidth) {
      pipeline = pipeline.resize({
        width: maxWidth,
        fit: 'inside',
        withoutEnlargement: true,
      })
    }
    pipeline = pipeline.webp({
      quality: Math.min(100, Math.max(60, quality)),
      effort: 4,
    })
  }

  const optimizedBuffer = await pipeline.toBuffer()
  const outMeta = await sharp(optimizedBuffer).metadata()

  const cleanBase = path
    .basename(originalFilename, path.extname(originalFilename))
    .replace(/[^a-zA-Z0-9-_]/g, '_')
    .slice(0, 40)

  const prefix = isFavicon ? 'favicon' : isLogo ? 'logo' : 'img'
  const filename = `${prefix}-${cleanBase || 'asset'}-${Date.now()}-${nanoid(6)}.webp`

  return {
    buffer: optimizedBuffer,
    filename,
    mimeType: 'image/webp',
    size: optimizedBuffer.length,
    width: outMeta.width || width,
    height: outMeta.height || height,
    format: 'webp',
  }
}
