import { requireAdmin, requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const settings = await prisma.setting.findMany({
      where: { group: 'affiliate' },
    })

    const configMap: Record<string, string> = {}
    settings.forEach((s) => {
      configMap[s.key] = s.value
    })

    return NextResponse.json({
      affiliates: {
        amazon: {
          enabled: configMap['affiliate_amazon_enabled'] === 'true',
          tag: configMap['affiliate_amazon_tag'] || '',
          apiKey: configMap['affiliate_amazon_api_key'] || '',
          region: configMap['affiliate_amazon_region'] || 'US',
        },
        daraz: {
          enabled: configMap['affiliate_daraz_enabled'] === 'true',
          affiliateId: configMap['affiliate_daraz_id'] || '',
          apiKey: configMap['affiliate_daraz_api_key'] || '',
        },
        custom: {
          enabled: configMap['affiliate_custom_enabled'] === 'true',
          disclosureText:
            configMap['affiliate_disclosure_text'] ||
            'We may earn an affiliate commission when you purchase through links on our site.',
        },
      },
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { amazon, daraz, custom } = body

    const updates: Array<{ key: string; value: string; description: string }> = []

    if (amazon) {
      updates.push(
        {
          key: 'affiliate_amazon_enabled',
          value: amazon.enabled ? 'true' : 'false',
          description: 'Enable Amazon Associates integration',
        },
        {
          key: 'affiliate_amazon_tag',
          value: amazon.tag || '',
          description: 'Amazon Associate Tracking Tag',
        },
        {
          key: 'affiliate_amazon_api_key',
          value: amazon.apiKey || '',
          description: 'Amazon PA-API Key',
        },
        {
          key: 'affiliate_amazon_region',
          value: amazon.region || 'US',
          description: 'Amazon Marketplace Region',
        }
      )
    }

    if (daraz) {
      updates.push(
        {
          key: 'affiliate_daraz_enabled',
          value: daraz.enabled ? 'true' : 'false',
          description: 'Enable Daraz Affiliate integration',
        },
        {
          key: 'affiliate_daraz_id',
          value: daraz.affiliateId || '',
          description: 'Daraz Affiliate Partner ID',
        },
        {
          key: 'affiliate_daraz_api_key',
          value: daraz.apiKey || '',
          description: 'Daraz Open Platform API Key',
        }
      )
    }

    if (custom) {
      updates.push(
        {
          key: 'affiliate_custom_enabled',
          value: custom.enabled ? 'true' : 'false',
          description: 'Enable Custom Affiliate Links',
        },
        {
          key: 'affiliate_disclosure_text',
          value: custom.disclosureText || '',
          description: 'Affiliate Disclaimer & Disclosure',
        }
      )
    }

    // Upsert all settings in database
    for (const item of updates) {
      await prisma.setting.upsert({
        where: { key: item.key },
        create: {
          key: item.key,
          value: item.value,
          group: 'affiliate',
          description: item.description,
          isPublic: false,
        },
        update: {
          value: item.value,
        },
      })
    }

    return NextResponse.json({ success: true, message: 'Affiliate settings updated' })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
