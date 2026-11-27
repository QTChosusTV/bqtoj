import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'
import UserContent from './UserContent'

export const dynamic = 'force-dynamic'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}

type Props = { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params
  const decoded = decodeURIComponent(username)
  const sb = getSupabase()

  const { data } = await sb
    .from('leaderboard')
    .select('elo')
    .eq('username', decoded)
    .maybeSingle()

  const elo = data?.elo ?? 0
  const description = `${decoded} — Elo ${elo} on BQT Online Judge. View contest history, solved problems, and rating chart.`

  return {
    title: decoded,
    description,
    openGraph: {
      title: `${decoded} | BQTOJ`,
      description,
    },
  }
}

export default function UserPage() {
  return <UserContent />
}
