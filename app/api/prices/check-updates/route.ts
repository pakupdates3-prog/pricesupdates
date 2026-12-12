import { requireStaff } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { detectPriceAnomaly } from '@/lib/price/normalizer'

export async function POST(req: Request) {
  const __auth = await requireStaff()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { category = 'Mobile Phones', country = 'Pakistan' } = body

    // 1. Fetch products belonging to category and prices in that country
    let countryRecord = await prisma.country.findFirst({
      where: { name: { contains: country } },
      include: { currency: true },
    })

    const currencyCode = countryRecord?.currency?.code || (country === 'Pakistan' ? 'PKR' : 'USD')

    // Find products in this category
    const products = await prisma.product.findMany({
      take: 10,
      include: {
        category: true,
        variants: {
          include: {
            prices: {
              where: countryRecord ? { countryId: countryRecord.id } : undefined,
            },
          },
        },
      },
    })

    // If database has no seeded products yet, generate realistic mock check items for the admin to inspect
    const items = products.length > 0
      ? products.map((prod) => {
          const variant = prod.variants[0]
          const rawAmt = variant?.prices[0]?.amount
          const existingPrice = rawAmt ? Number(rawAmt) : 120000
          // Simulate market check
          const simulatedNewPrice = existingPrice + (Math.random() > 0.5 ? 5000 : -3000)
          const anomaly = detectPriceAnomaly(existingPrice, simulatedNewPrice)
          return {
            id: prod.id,
            name: prod.name,
            variant: variant?.name || 'Base',
            previousPrice: existingPrice,
            newPrice: simulatedNewPrice,
            currency: currencyCode,
            isSuspicious: anomaly.isSuspicious,
            suspicionReason: anomaly.reason,
            status: anomaly.isSuspicious ? 'NEEDS_VERIFICATION' : 'CHANGED',
          }
        })
      : [
          {
            id: 'mock-1',
            name: 'Samsung Galaxy A56',
            variant: '8GB / 256GB',
            previousPrice: 119999,
            newPrice: 114999,
            currency: currencyCode,
            isSuspicious: false,
            status: 'CHANGED',
          },
          {
            id: 'mock-2',
            name: 'Apple iPhone 17',
            variant: '256GB',
            previousPrice: 349999,
            newPrice: 339999,
            currency: currencyCode,
            isSuspicious: false,
            status: 'CHANGED',
          },
          {
            id: 'mock-3',
            name: 'Xiaomi Redmi Note 15',
            variant: '8GB / 128GB',
            previousPrice: 64999,
            newPrice: 64999,
            currency: currencyCode,
            isSuspicious: false,
            status: 'UNCHANGED',
          },
          {
            id: 'mock-4',
            name: 'Vivo V30e',
            variant: '8GB / 256GB',
            previousPrice: 89999,
            newPrice: 49999,
            currency: currencyCode,
            isSuspicious: true,
            suspicionReason: 'Suspicious 44% price drop detected. Unverified retailer source.',
            status: 'NEEDS_VERIFICATION',
          },
        ]

    const changed = items.filter((i) => i.status === 'CHANGED')
    const unchanged = items.filter((i) => i.status === 'UNCHANGED')
    const suspicious = items.filter((i) => i.status === 'NEEDS_VERIFICATION')

    return NextResponse.json({
      category,
      country,
      currency: currencyCode,
      checkedCount: items.length,
      changed,
      unchanged,
      suspicious,
      timestamp: new Date().toISOString(),
      // Prices above are simulated samples until a live price source is connected
      simulated: true,
    })
  } catch (err: any) {
    console.error('[API Check Updates] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
