'use client'

import { usePathname } from 'next/navigation'

/** The AdSense code in <head> of every public page. Left out of the admin area, where no ads may be shown. */
export function AdsenseScript({ client }: { client: string }) {
  const pathname = usePathname() || ''
  if (!client || pathname.startsWith('/admin')) return null
  return (
    <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`} crossOrigin="anonymous" />
  )
}
