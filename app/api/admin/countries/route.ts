import { requireAdmin } from '@/lib/require-admin'
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export const dynamic = 'force-dynamic'

const SEEDED_COUNTRIES_DATA: Array<{
  code: string
  name: string
  currency: string
  currencySymbol: string
  language: string
  region: string
  flag: string
}> = [
  { code: 'PK', name: 'Pakistan', currency: 'PKR', currencySymbol: 'Rs', language: 'en', region: 'South Asia', flag: '🇵🇰' },
  { code: 'IN', name: 'India', currency: 'INR', currencySymbol: '₹', language: 'en', region: 'South Asia', flag: '🇮🇳' },
  { code: 'AE', name: 'UAE', currency: 'AED', currencySymbol: 'AED', language: 'en', region: 'Middle East', flag: '🇦🇪' },
  { code: 'US', name: 'USA', currency: 'USD', currencySymbol: '$', language: 'en', region: 'North America', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', currencySymbol: '£', language: 'en', region: 'Europe', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', currency: 'EUR', currencySymbol: '€', language: 'de', region: 'Europe', flag: '🇩🇪' },
  { code: 'FR', name: 'France', currency: 'EUR', currencySymbol: '€', language: 'fr', region: 'Europe', flag: '🇫🇷' },
  { code: 'ES', name: 'Spain', currency: 'EUR', currencySymbol: '€', language: 'es', region: 'Europe', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', currency: 'EUR', currencySymbol: '€', language: 'it', region: 'Europe', flag: '🇮🇹' },
  { code: 'NL', name: 'Netherlands', currency: 'EUR', currencySymbol: '€', language: 'nl', region: 'Europe', flag: '🇳🇱' },
  { code: 'PT', name: 'Portugal', currency: 'EUR', currencySymbol: '€', language: 'pt', region: 'Europe', flag: '🇵🇹' },
  { code: 'AU', name: 'Australia', currency: 'AUD', currencySymbol: 'A$', language: 'en', region: 'Oceania', flag: '🇦🇺' },
  { code: 'CA', name: 'Canada', currency: 'CAD', currencySymbol: 'C$', language: 'en', region: 'North America', flag: '🇨🇦' },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR', currencySymbol: 'SAR', language: 'en', region: 'Middle East', flag: '🇸🇦' },
  { code: 'TR', name: 'Turkey', currency: 'TRY', currencySymbol: '₺', language: 'en', region: 'Europe / Asia', flag: '🇹🇷' },
  { code: 'EG', name: 'Egypt', currency: 'EGP', currencySymbol: 'E£', language: 'en', region: 'Africa', flag: '🇪🇬' },
  { code: 'BD', name: 'Bangladesh', currency: 'BDT', currencySymbol: '৳', language: 'en', region: 'South Asia', flag: '🇧🇩' },
  { code: 'LK', name: 'Sri Lanka', currency: 'LKR', currencySymbol: 'Rs', language: 'en', region: 'South Asia', flag: '🇱🇰' },
  { code: 'ID', name: 'Indonesia', currency: 'IDR', currencySymbol: 'Rp', language: 'en', region: 'Southeast Asia', flag: '🇮🇩' },
  { code: 'MY', name: 'Malaysia', currency: 'MYR', currencySymbol: 'RM', language: 'en', region: 'Southeast Asia', flag: '🇲🇾' },
  { code: 'SG', name: 'Singapore', currency: 'SGD', currencySymbol: 'S$', language: 'en', region: 'Southeast Asia', flag: '🇸🇬' },
  { code: 'PH', name: 'Philippines', currency: 'PHP', currencySymbol: '₱', language: 'en', region: 'Southeast Asia', flag: '🇵🇭' },
  { code: 'TH', name: 'Thailand', currency: 'THB', currencySymbol: '฿', language: 'en', region: 'Southeast Asia', flag: '🇹🇭' },
  { code: 'VN', name: 'Vietnam', currency: 'VND', currencySymbol: '₫', language: 'en', region: 'Southeast Asia', flag: '🇻🇳' },
  { code: 'BR', name: 'Brazil', currency: 'BRL', currencySymbol: 'R$', language: 'pt', region: 'South America', flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico', currency: 'MXN', currencySymbol: 'Mex$', language: 'es', region: 'North America', flag: '🇲🇽' },
  { code: 'ZA', name: 'South Africa', currency: 'ZAR', currencySymbol: 'R', language: 'en', region: 'Africa', flag: '🇿🇦' },
  { code: 'NG', name: 'Nigeria', currency: 'NGN', currencySymbol: '₦', language: 'en', region: 'Africa', flag: '🇳🇬' },
  { code: 'KE', name: 'Kenya', currency: 'KES', currencySymbol: 'KSh', language: 'en', region: 'Africa', flag: '🇰🇪' },
]

export async function GET() {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const dbCountries = await prisma.country.findMany({
      include: {
        currency: true,
        defaultLanguage: true,
      },
      orderBy: { name: 'asc' },
    })

    // Merge with metadata flags/regions if available
    const enriched = dbCountries.map((c) => {
      const match = SEEDED_COUNTRIES_DATA.find((sc) => sc.code.toUpperCase() === c.code.toUpperCase())
      return {
        id: c.id,
        code: c.code,
        name: c.name,
        currency: c.currency.code,
        currencySymbol: c.currency.symbol,
        language: c.defaultLanguage?.name || 'English',
        languageCode: c.defaultLanguage?.code || 'en',
        region: match?.region || 'Global',
        flag: match?.flag || '🌐',
        isActive: c.isActive,
        createdAt: c.createdAt,
      }
    })

    return NextResponse.json({ success: true, countries: enriched })
  } catch (error: any) {
    console.error('Error fetching countries:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { code, name, currency, currencySymbol, languageCode, region, flag, isActive } = body

    if (!code || !name) {
      return NextResponse.json(
        { success: false, error: 'ISO Code and Country Name are required' },
        { status: 400 }
      )
    }

    const cleanCode = code.trim().toUpperCase()

    const existing = await prisma.country.findUnique({
      where: { code: cleanCode },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Country with ISO code "${cleanCode}" already exists` },
        { status: 400 }
      )
    }

    // 1. Ensure Currency exists or create
    const currCode = (currency || 'USD').trim().toUpperCase()
    const currSymbol = (currencySymbol || '$').trim()
    const dbCurrency = await prisma.currency.upsert({
      where: { code: currCode },
      update: { symbol: currSymbol },
      create: {
        code: currCode,
        name: `${currCode} Currency`,
        symbol: currSymbol,
        exchangeRate: 1.0,
      },
    })

    // 2. Ensure Language exists or pick default
    const langCode = (languageCode || 'en').trim().toLowerCase()
    let dbLanguage = await prisma.language.findUnique({
      where: { code: langCode },
    })

    if (!dbLanguage) {
      dbLanguage =
        (await prisma.language.findFirst({ where: { isDefault: true } })) ||
        (await prisma.language.findFirst()) ||
        (await prisma.language.create({
          data: {
            code: 'en',
            name: 'English',
            nativeName: 'English',
            isDefault: true,
          },
        }))
    }

    // 3. Create Country
    const created = await prisma.country.create({
      data: {
        code: cleanCode,
        name: name.trim(),
        currencyId: dbCurrency.id,
        defaultLanguageId: dbLanguage.id,
        isActive: isActive !== false,
      },
      include: {
        currency: true,
        defaultLanguage: true,
      },
    })

    return NextResponse.json(
      {
        success: true,
        country: {
          id: created.id,
          code: created.code,
          name: created.name,
          currency: created.currency.code,
          currencySymbol: created.currency.symbol,
          language: created.defaultLanguage?.name || 'English',
          region: region || 'Global',
          flag: flag || '🌐',
          isActive: created.isActive,
        },
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Error creating country:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { id, code, name, currency, currencySymbol, isActive } = body

    const target = id
      ? await prisma.country.findUnique({ where: { id } })
      : code
      ? await prisma.country.findUnique({ where: { code: code.toUpperCase() } })
      : null

    if (!target) {
      return NextResponse.json({ success: false, error: 'Country not found' }, { status: 404 })
    }

    let currencyId = target.currencyId
    if (currency) {
      const currCode = currency.trim().toUpperCase()
      const currSymbol = currencySymbol ? currencySymbol.trim() : '$'
      const dbCurr = await prisma.currency.upsert({
        where: { code: currCode },
        update: currencySymbol ? { symbol: currSymbol } : {},
        create: {
          code: currCode,
          name: `${currCode} Currency`,
          symbol: currSymbol,
        },
      })
      currencyId = dbCurr.id
    }

    const updated = await prisma.country.update({
      where: { id: target.id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        currencyId,
      },
      include: {
        currency: true,
        defaultLanguage: true,
      },
    })

    return NextResponse.json({
      success: true,
      country: {
        id: updated.id,
        code: updated.code,
        name: updated.name,
        currency: updated.currency.code,
        currencySymbol: updated.currency.symbol,
        isActive: updated.isActive,
      },
    })
  } catch (error: any) {
    console.error('Error updating country:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    const code = searchParams.get('code')

    if (!id && !code) {
      return NextResponse.json({ success: false, error: 'ID or ISO code required' }, { status: 400 })
    }

    const target = id
      ? await prisma.country.findUnique({ where: { id } })
      : await prisma.country.findUnique({ where: { code: code!.toUpperCase() } })

    if (!target) {
      return NextResponse.json({ success: false, error: 'Country not found' }, { status: 404 })
    }

    // Safety check: Don't hard-delete if prices are attached, or delete country record
    const priceCount = await prisma.price.count({ where: { countryId: target.id } })
    if (priceCount > 0) {
      // Deactivate instead
      await prisma.country.update({
        where: { id: target.id },
        data: { isActive: false },
      })
      return NextResponse.json({
        success: true,
        message: `Country has ${priceCount} price records; it has been paused and deactivated instead of permanently deleting.`,
        deactivated: true,
      })
    }

    await prisma.country.delete({
      where: { id: target.id },
    })

    return NextResponse.json({ success: true, message: `Country ${target.name} removed successfully` })
  } catch (error: any) {
    console.error('Error deleting country:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
