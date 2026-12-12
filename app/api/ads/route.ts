import { requireAdmin, requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const placementKey = searchParams.get('placement')

    if (placementKey) {
      const placement = await prisma.adPlacement.findUnique({
        where: { key: placementKey },
        include: {
          configurations: {
            where: { isActive: true },
            orderBy: { priority: 'desc' },
            take: 1,
          },
        },
      })
      return NextResponse.json({
        placement,
        ad: placement?.configurations?.[0] || null,
      })
    }

    // Full list (including inactive configurations) is for CMS staff only
    const __auth = await requireStaff()
    if (!__auth.ok) return __auth.response

    const placements = await prisma.adPlacement.findMany({
      include: {
        configurations: {
          orderBy: { updatedAt: 'desc' },
        },
      },
    })

    return NextResponse.json({ placements })
  } catch (err: any) {
    console.error('[API Ads GET] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const {
      placementKey,
      name,
      adCode,
      isActive = true,
      deviceTarget = 'ALL',
      pageTypeTarget = ['ALL'],
      priority = 0,
      isInterstitial = false,
      interstitialFrequency = 1,
      interstitialDismissible = true,
    } = body

    if (!placementKey || !adCode) {
      return NextResponse.json({ error: 'Placement key and ad code are required.' }, { status: 400 })
    }

    // Ensure placement exists
    let placement = await prisma.adPlacement.findUnique({ where: { key: placementKey } })
    if (!placement) {
      placement = await prisma.adPlacement.create({
        data: {
          key: placementKey,
          name: name || placementKey,
          description: `Placement for ${placementKey}`,
        },
      })
    }

    const adminUser = await prisma.user.findFirst()

    // Upsert or create configuration
    const config = await prisma.adConfiguration.create({
      data: {
        placementId: placement.id,
        createdById: adminUser?.id || '',
        name: name || `${placement.name} Unit`,
        adCode,
        isActive,
        deviceTarget,
        pageTypeTarget,
        priority,
        isInterstitial,
        interstitialFrequency,
        interstitialDismissible,
      },
    })

    return NextResponse.json({ config }, { status: 201 })
  } catch (err: any) {
    console.error('[API Ads POST] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
