import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { MARKETS } from '@/lib/localization/country-context'

export async function GET(request: NextRequest) {
  try {
    // 1. Check existing cookie
    const cookieCountry = request.cookies.get('user_country')?.value?.toUpperCase()
    if (cookieCountry && MARKETS[cookieCountry]) {
      return NextResponse.json({
        countryCode: cookieCountry,
        source: 'cookie',
        market: MARKETS[cookieCountry],
      })
    }

    // 2. Check cloud headers (Vercel, Cloudflare, standard proxy headers)
    const headerCountry = (
      request.headers.get('x-vercel-ip-country') ||
      request.headers.get('cf-ipcountry') ||
      request.headers.get('x-country-code') ||
      request.headers.get('geoip-country-code')
    )?.toUpperCase()

    if (headerCountry && MARKETS[headerCountry]) {
      const response = NextResponse.json({
        countryCode: headerCountry,
        source: 'geo-header',
        market: MARKETS[headerCountry],
      })
      // Set cookie automatically for subsequent requests
      response.cookies.set('user_country', headerCountry, {
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
        sameSite: 'lax',
      })
      return response
    }

    // 3. Fallback default
    return NextResponse.json({
      countryCode: 'PK',
      source: 'default',
      market: MARKETS.PK,
    })
  } catch (err: any) {
    return NextResponse.json({ countryCode: 'PK', market: MARKETS.PK })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { countryCode } = body
    const cleanCode = (countryCode || '').toUpperCase()

    const market = MARKETS[cleanCode] || MARKETS.PK
    const response = NextResponse.json({
      success: true,
      countryCode: market.code,
      market,
    })

    response.cookies.set('user_country', market.code, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    })

    return response
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
