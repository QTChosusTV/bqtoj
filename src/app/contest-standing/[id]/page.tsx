import type { Metadata } from 'next'
import { Suspense } from 'react'
import { createClient } from '@supabase/supabase-js'
import ContestStandingPage from './ContestStandingPage'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const sb = getSupabase()
  const { data } = await sb
    .from('contests')
    .select('name')
    .eq('id', id)
    .maybeSingle()

  const name = data?.name ?? `Contest #${id}`

  return {
    title: `Standings — ${name}`,
    description: `Live standings and results for ${name} on BQT Online Judge.`,
    openGraph: {
      title: `Standings — ${name} | BQTOJ`,
      description: `Live standings and results for ${name} on BQT Online Judge.`,
    },
  }
}

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ContestStandingPage />
    </Suspense>
  )
}
