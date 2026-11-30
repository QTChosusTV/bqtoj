import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'
import { getDisplayedElo } from '@/utils/eloAccumulation'
import HomePage from './HomeClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'BQT Online Judge',
  description:
    'Luyện tập lập trình thi đấu, giải bài tập thuật toán, và tham gia các kỳ thi rated trên BanhQuyTeam Online Judge.',
}

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}

type Contest = {
  id: number
  name: string | null
  time_start: string | null
  time_end: string | null
  elo_min: number | null
  elo_max: number | null
  link: string | null
}

export default async function Page() {
  const sb = getSupabase()
  const now = new Date()
  const nowMs = now.getTime()
  const nowIso = now.toISOString()

  // ── Fetch contests + leaderboard + recent posts in parallel ──
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString()
  const monthLabel = now.toLocaleString('en-US', { month: 'long' })

  const [contestRes, rankRes, subsRes, postsRes] = await Promise.all([
    sb
      .from('contests')
      .select('*')
      .order('time_start', { ascending: true })
      .limit(20),
    sb
      .from('leaderboard')
      .select('username, elo, history')
      .order('elo', { ascending: false })
      .limit(50),
    sb
      .from('public_submissions')
      .select('username, problem_id')
      .eq('overall', 'Accepted')
      .lt('problem_id', 1_000_000_000)
      .gte('created_at', monthStart)
      .lt('created_at', monthEnd),
    sb
      .from('posts')
      .select('id, title, slug, summary, tags, username, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  // ── Classify contests ──
  const upcoming: Contest[] = []
  const ongoing: Contest[] = []
  const pastAll: Contest[] = []

  for (const c of (contestRes.data ?? []) as Contest[]) {
    if (c.time_start && c.time_start > nowIso) upcoming.push(c)
    else if (c.time_end && c.time_end >= nowIso) ongoing.push(c)
    else pastAll.push(c)
  }

  const past = pastAll
    .sort(
      (a, b) =>
        new Date(b.time_end ?? 0).getTime() -
        new Date(a.time_end ?? 0).getTime(),
    )
    .slice(0, 6)

  // ── Top ranking (5+ contests) ──
  const trustedTop = (rankRes.data ?? [])
    .filter((u: any) => (u.history?.length ?? 0) >= 5)
    .slice(0, 7)

  // ── Top AC this month ──
  const solvedMap: Record<string, Set<number>> = {}
  for (const row of subsRes.data ?? []) {
    if (!solvedMap[row.username]) solvedMap[row.username] = new Set()
    solvedMap[row.username].add(row.problem_id)
  }
  const acSorted = Object.entries(solvedMap)
    .map(([u, set]) => ({ username: u, count: set.size }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 7)

  // ── Fetch avatars for all users shown in rankings ──
  const allUsernames = Array.from(
    new Set([
      ...trustedTop.map((u: any) => u.username),
      ...acSorted.map((u) => u.username),
    ]),
  )
  const acNames = acSorted.map((u) => u.username)

  const [avatarsRes, acLbRes] = await Promise.all([
    allUsernames.length > 0
      ? sb.from('public_users').select('username, avatar_url').in('username', allUsernames)
      : Promise.resolve({ data: null }),
    acNames.length > 0
      ? sb.from('leaderboard').select('username, elo, history').in('username', acNames)
      : Promise.resolve({ data: null }),
  ])

  const avatarLookup: Record<string, string> = {}
  avatarsRes.data?.forEach((u: any) => {
    if (u.username) avatarLookup[u.username] = u.avatar_url ?? ''
  })

  const acEloLookup: Record<string, number> = {}
  acLbRes.data?.forEach((u: any) => {
    acEloLookup[u.username] = getDisplayedElo(u.elo, u.history?.length ?? 0)
  })

  const initialTopRanking = trustedTop.map((u: any) => ({
    username: u.username as string,
    elo: u.elo as number,
    displayElo: u.elo as number,
    avatarUrl: avatarLookup[u.username] ?? '',
  }))

  const initialTopAC = acSorted.map((s) => ({
    username: s.username,
    count: s.count,
    elo: acEloLookup[s.username] ?? 0,
    avatarUrl: avatarLookup[s.username] ?? '',
  }))

  const initialRecentPosts = (postsRes.data ?? []).map((p: any) => ({
    slug: (p.slug ?? String(p.id)) as string,
    title: p.title as string,
    summary: (p.summary ?? null) as string | null,
    username: p.username as string,
    created_at: p.created_at as string,
    tags: (p.tags ?? null) as string[] | null,
  }))

  return (
    <HomePage
      initialUpcoming={upcoming}
      initialOngoing={ongoing}
      initialPast={past}
      initialTopRanking={initialTopRanking}
      initialTopAC={initialTopAC}
      initialMonthLabel={monthLabel}
      initialNowMs={nowMs}
      initialRecentPosts={initialRecentPosts}
    />
  )
}
