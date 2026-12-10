import type { MetadataRoute } from 'next'

// ── Change this if you add a custom domain ──
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bqtoj.vercel.app'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',        // internal API routes
          '/hidden/',     // admin / dev pages
          '/admin/',
          '/login',
          '/register',
          '/post-register',
          '/settings',
          '/ide',         // code editor – no indexable content
          '/chat',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
