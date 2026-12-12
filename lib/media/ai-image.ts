import sharp from 'sharp'
import prisma from '@/lib/db'
import { persistUpload } from '@/lib/media/storage'
import path from 'path'

const IMAGE_MODELS = ['gemini-2.5-flash-image', 'gemini-3.1-flash-image']

export interface AiImageResult {
  mediaId: string
  url: string
}

/** Builds a prompt for an illustration of THIS model (colour and design hints come from real specs only). */
export function buildDevicePrompt(model: string, opts: { category?: string; colors?: string; display?: string } = {}) {
  const cat = (opts.category || 'mobile-phones').toLowerCase()
  const noun = cat === 'laptops' ? 'laptop' : /tab|pad/i.test(model) ? 'tablet' : 'smartphone'
  const color = opts.colors ? `Finish/colour: ${opts.colors.split(',')[0].trim()}. ` : ''
  return (
    `Photorealistic studio product photo of the ${model} ${noun}, shown at a three-quarter angle, ` +
    `centered on a clean soft light-grey gradient background with a subtle floor shadow. ${color}` +
    `Modern realistic design as this exact model would look. No text, no brand logos overlays, no watermark, ` +
    `no people, no hands, no extra devices. Square 1:1 composition.`
  )
}

async function callGemini(model: string, prompt: string, apiKey: string): Promise<Buffer | null> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
    }),
  })
  if (!res.ok) {
    const t = await res.text().catch(() => '')
    throw new Error(`${model}: HTTP ${res.status} ${t.slice(0, 160).replace(apiKey, '***')}`)
  }
  const j: any = await res.json()
  const parts = j?.candidates?.[0]?.content?.parts || []
  const img = parts.find((p: any) => p.inlineData?.data || p.inline_data?.data)
  const b64 = img?.inlineData?.data || img?.inline_data?.data
  return b64 ? Buffer.from(b64, 'base64') : null
}

/** Raw image bytes from Gemini (tries each image model); throws the last error if none works. */
export async function generateDeviceImageBuffer(model: string, opts: { category?: string; colors?: string; display?: string } = {}): Promise<Buffer> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured')
  const prompt = buildDevicePrompt(model, opts)
  let lastErr: any
  for (const m of IMAGE_MODELS) {
    try {
      const buf = await callGemini(m, prompt, apiKey)
      if (buf) return buf
      lastErr = new Error(`${m}: no image in response`)
    } catch (e) {
      lastErr = e
    }
  }
  throw lastErr || new Error('Image generation failed')
}

/** Generates, stores (WebP, in the media library) and returns a featured-image asset for the model. */
export async function generateAndStoreDeviceImage(
  title: string,
  slug: string,
  opts: { category?: string; colors?: string; display?: string; userId?: string } = {}
): Promise<AiImageResult> {
  const raw = await generateDeviceImageBuffer(title, opts)
  const webp = await sharp(raw).resize(1200, 1200, { fit: 'cover' }).webp({ quality: 88 }).toBuffer()
  const filename = `${slug}-ai.webp`
  const publicUrl = `/uploads/devices/${filename}`
  await persistUpload(path.join(process.cwd(), 'public', 'uploads', 'devices', filename), webp)

  let userId = opts.userId
  if (!userId) userId = (await prisma.user.findFirst({ orderBy: { createdAt: 'asc' } }))?.id || ''
  const asset = await prisma.mediaAsset.create({
    data: {
      filename,
      originalName: `${title} (AI illustration)`,
      mimeType: 'image/webp',
      size: webp.length,
      width: 1200,
      height: 1200,
      url: publicUrl,
      altText: `${title} price and specifications`,
      uploadedById: userId,
    },
  })
  return { mediaId: asset.id, url: publicUrl }
}
