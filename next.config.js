/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // The built-in image optimizer (/_next/image) is switched off on purpose: Next.js 14 has known
    // vulnerabilities in it (including remote code execution) and it was open to any https host.
    // Images are served directly; uploads are already converted to optimised WebP by the CMS.
    unoptimized: true,
    remotePatterns: [{ protocol: 'http', hostname: 'localhost' }],
  },
  // Search-engine verification files (google123.html, BingSiteAuth.xml, ...) are managed
  // from Admin > SEO Settings and served by /api/verification-file/[name].
  async rewrites() {
    const patterns = [
      'google[a-zA-Z0-9]+\\.html',
      'BingSiteAuth\\.xml',
      'yandex_[a-zA-Z0-9]+\\.html',
      'baidu_verify_[a-zA-Z0-9]+\\.html',
      'naver[a-zA-Z0-9]+\\.html',
      'pinterest-[a-zA-Z0-9]+\\.html',
    ]
    return {
      beforeFiles: patterns.map((p) => ({
        source: `/:name(${p})`,
        destination: '/api/verification-file/:name',
      })),
    }
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)',
          },
        ],
      },
    ]
  },
  experimental: {
    instrumentationHook: true,
    serverComponentsExternalPackages: ['sharp', 'ioredis', 'bullmq', 'nodemailer'],
  },
}

module.exports = nextConfig
