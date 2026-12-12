import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

/** Routes that require authentication */
const ADMIN_ROUTES = /^\/admin(\/|$)/
/** Routes that are public even under /admin */
const AUTH_ROUTES = /^\/admin\/(login|forgot-password|reset-password)/
/** API routes that are public */
const PUBLIC_API_ROUTES = /^\/api\/(auth|public|sitemap|robots)/

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip public API routes
  if (PUBLIC_API_ROUTES.test(pathname)) {
    return NextResponse.next()
  }

  // For admin routes (excluding login pages)
  if (ADMIN_ROUTES.test(pathname) && !AUTH_ROUTES.test(pathname)) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token) {
      const loginUrl = new URL('/admin/login', request.url)
      loginUrl.searchParams.set('callbackUrl', encodeURIComponent(pathname))
      return NextResponse.redirect(loginUrl)
    }

    // Check role permissions for sensitive operations
    const role = token.role as string
    const allowedRoles = ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'AUTHOR']

    if (!allowedRoles.includes(role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    // SUPER_ADMIN-only routes
    const superAdminRoutes = /^\/admin\/(users|settings\/security|audit-logs)/
    if (superAdminRoutes.test(pathname) && role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'This area requires administrator access' },
        { status: 403 }
      )
    }

    // Add user info headers for downstream use
    const response = NextResponse.next()
    response.headers.set('x-user-id', token.id as string)
    response.headers.set('x-user-role', role)
    return response
  }

  // Redirect /admin/login to /admin if already logged in
  if (AUTH_ROUTES.test(pathname)) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (token) {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
  }

  // Country & Localization Detection
  const cookieCountry = request.cookies.get('user_country')?.value
  const geoHeaderCountry = (
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    request.headers.get('x-country-code') ||
    ''
  ).toUpperCase()
  // Cloudflare sends XX (unknown) / T1 (Tor) when it cannot resolve a country
  const validGeo = /^[A-Z]{2}$/.test(geoHeaderCountry) && geoHeaderCountry !== 'XX' && geoHeaderCountry !== 'T1'
  const detectedCountry = (cookieCountry || (validGeo ? geoHeaderCountry : '') || 'PK').toUpperCase()

  // Forward the detected country to pages on the REQUEST (pages read request headers),
  // so the very first visit already renders the visitor's own country.
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-user-country', detectedCountry)
  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('x-user-country', detectedCountry)

  // Only remember a country when it was really detected (never store the PK fallback)
  if (!cookieCountry && validGeo) {
    response.cookies.set('user_country', geoHeaderCountry, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    })
  }

  response.headers.set('X-DNS-Prefetch-Control', 'on')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(self)'
  )
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public files (images etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:jpg|jpeg|gif|png|svg|webp|ico|css|js|woff|woff2)$).*)',
  ],
}
