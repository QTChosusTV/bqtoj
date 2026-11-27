import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'
import ProblemViewPage from './ProblemViewPage'

export const dynamic = 'force-dynamic'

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
    .from('problems')
    .select('title, difficulty, tags')
    .eq('id', id)
    .maybeSingle()

  if (!data) {
    return { title: `Problem #${id}` }
  }

  const tagNames = (data.tags as { tagName: string }[] | null)
    ?.map((t) => t.tagName)
    .join(', ')

  const description = `${data.title} — Difficulty ${data.difficulty}${tagNames ? ` · ${tagNames}` : ''}. Solve on BQT Online Judge.`

  return {
    title: data.title,
    description,
    openGraph: {
      title: `${data.title} | BQTOJ`,
      description,
    },
  }
}

export default function Page() {
  return <ProblemViewPage />
}