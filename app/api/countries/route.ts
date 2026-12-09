import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { COUNTRIES_LIST } from '@/lib/localization/country-context'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const dbCountries = await prisma.country.findMany({
      where: { isActive: true },
      include: { currency: true },
      orderBy: { name: 'asc' },
    })

    if (dbCountries.length > 0) {
      const result = dbCountries.map((c) => {
        const found = COUNTRIES_LIST.find((sc) => sc.code.toUpperCase() === c.code.toUpperCase())
        return {
          code: c.code,
          name: c.name,
          currency: c.currency.code,
          flag: found?.flag || '🌐',
        }
      })
      return NextResponse.json({ success: true, countries: result })
    }

    return NextResponse.json({ success: true, countries: COUNTRIES_LIST })
  } catch (error: any) {
    console.error('Error fetching public countries:', error)
    return NextResponse.json({ success: true, countries: COUNTRIES_LIST })
  }
}
