import type { MetadataRoute } from 'next'
import { createClient } from '@supabase/supabase-js'

// ── Change this if you add a custom domain ──
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bqtoj.vercel.app'

/** Server-side Supabase client (runs only at build / revalidation time). */
function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sb = getSupabase()

  // ── Static pages ──
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL,                          changeFrequency: 'daily',   priority: 1.0 },
    { url: `${SITE_URL}/problemset`,          changeFrequency: 'daily',   priority: 0.9 },
    { url: `${SITE_URL}/leaderboard`,         changeFrequency: 'daily',   priority: 0.8 },
    { url: `${SITE_URL}/blogs`,               changeFrequency: 'weekly',  priority: 0.7 },
    { url: `${SITE_URL}/contests/past/1`,     changeFrequency: 'weekly',  priority: 0.6 },
    { url: `${SITE_URL}/about`,               changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/learn`,               changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/submissions`,         changeFrequency: 'daily',   priority: 0.5 },
  ]

  // ── Dynamic: problems ──
  const { data: problems } = await sb
    .from('problems')
    .select('id, created_at')
    .order('id', { ascending: true })
    .limit(5000)

  const problemRoutes: MetadataRoute.Sitemap = (problems ?? []).map((p) => ({
    url: `${SITE_URL}/problems/${p.id}`,
    lastModified: p.created_at ? new Date(p.created_at) : undefined,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  // ── Dynamic: blog posts ──
  const { data: posts } = await sb
    .from('posts')
    .select('id, slug, created_at')
    .order('created_at', { ascending: false })
    .limit(2000)

  const blogRoutes: MetadataRoute.Sitemap = (posts ?? []).map((b) => ({
    url: `${SITE_URL}/blog/${encodeURIComponent(b.slug ?? String(b.id))}`,
    lastModified: b.created_at ? new Date(b.created_at) : undefined,
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }))

  // ── Dynamic: contests ──
  const { data: contests } = await sb
    .from('contests')
    .select('id, time_end')
    .order('id', { ascending: true })
    .limit(1000)

  const contestRoutes: MetadataRoute.Sitemap = (contests ?? []).map((c) => ({
    url: `${SITE_URL}/contest/${c.id}`,
    lastModified: c.time_end ? new Date(c.time_end) : undefined,
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }))

  // ── Dynamic: user profiles ──
  const { data: users } = await sb
    .from('public_users')
    .select('username')
    .order('username', { ascending: true })
    .limit(5000)

  const userRoutes: MetadataRoute.Sitemap = (users ?? []).map((u) => ({
    url: `${SITE_URL}/user/${encodeURIComponent(u.username)}`,
    changeFrequency: 'weekly' as const,
    priority: 0.5,
  }))

  return [
    ...staticRoutes,
    ...problemRoutes,
    ...blogRoutes,
    ...contestRoutes,
    ...userRoutes,
  ]
}
