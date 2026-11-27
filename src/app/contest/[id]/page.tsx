import type { Metadata } from 'next'
import { Suspense } from 'react'
import { createClient } from '@supabase/supabase-js'
import ContestPage from './ContestPage'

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
    .select('name, time_start, time_end')
    .eq('id', id)
    .maybeSingle()

  if (!data) {
    return { title: `Contest #${id}` }
  }

  const name = data.name ?? `Contest #${id}`
  const startDate = data.time_start
    ? new Date(data.time_start).toLocaleDateString('vi-VN')
    : ''
  const description = `${name}${startDate ? ` — ${startDate}` : ''} on BQT Online Judge.`

  return {
    title: name,
    description,
    openGraph: {
      title: `${name} | BQTOJ`,
      description,
    },
  }
}

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ContestPage />
    </Suspense>
  )
}
