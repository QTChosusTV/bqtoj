import type { Metadata } from 'next'
import { Suspense } from 'react'
import { createClient } from '@supabase/supabase-js'
import BlogViewPage from './BlogViewPage'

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
    .from('posts')
    .select('title, username, tags')
    .eq('slug', id)
    .maybeSingle()

  if (!data) {
    return { title: `Blog Post` }
  }

  const tagStr = (data.tags as string[] | null)?.join(', ')
  const description = `${data.title} — by ${data.username}${tagStr ? ` · ${tagStr}` : ''}`

  return {
    title: data.title,
    description,
    openGraph: {
      title: `${data.title} | BQTOJ`,
      description,
      type: 'article',
      authors: [data.username],
    },
  }
}

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BlogViewPage />
    </Suspense>
  )
}
