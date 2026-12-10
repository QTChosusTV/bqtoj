import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'
import { getDisplayedElo } from '@/utils/eloAccumulation'
import LeaderboardPage from './LeaderboardClient'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Leaderboard',
  description:
    'Bảng xếp hạng Elo trên BQT Online Judge — xem thứ hạng và tiến bộ của tất cả thí sinh.',
  alternates: {
    canonical: 'https://vercel.app',
  },
  openGraph: {
    title: 'Leaderboard | BQTOJ',
    description:
      'Bảng xếp hạng Elo trên BQT Online Judge — xem thứ hạng và tiến bộ của tất cả thí sinh.',
  },
}

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}

export default async function Page() {
  const sb = getSupabase()

  const [lbRes, usersRes] = await Promise.all([
    sb.from('leaderboard').select('username, elo, history'),
    sb.from('public_users').select('username, avatar_url'),
  ])

  const avatarMap = new Map<string, string>()
  usersRes.data?.forEach((u: any) => {
    if (u.username && u.avatar_url) {
      avatarMap.set(u.username, u.avatar_url)
    }
  })

  const sorted = (lbRes.data ?? [])
    .map((u: any) => {
      const history = (u.history ?? []) as { contest?: string; name?: string; elo: number }[]
      const cnt = history.length
      const displayedElo = getDisplayedElo(u.elo, cnt)

      return {
        username: u.username as string,
        rawElo: u.elo as number,
        elo: displayedElo,
        history,
        cnt,
        avatarUrl: avatarMap.get(u.username) ?? '',
      }
    })
    .sort((a, b) => b.elo - a.elo || b.cnt - a.cnt)
    .map((u, idx) => ({ ...u, rank: idx + 1 }))

  return <LeaderboardPage initialUsers={sorted} />
}
