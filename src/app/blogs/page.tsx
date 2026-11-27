import type { Metadata } from 'next'
import { Suspense } from 'react'
import BlogsViewPage from './BlogsViewPage'

export const metadata: Metadata = {
  title: 'Blogs',
  description: 'Bài viết, editorial, và chia sẻ kinh nghiệm lập trình thi đấu từ cộng đồng BQT Online Judge.',
  openGraph: {
    title: 'Blogs | BQTOJ',
    description: 'Bài viết, editorial, và chia sẻ kinh nghiệm lập trình thi đấu từ cộng đồng BQT Online Judge.',
  },
}

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BlogsViewPage />
    </Suspense>
  )
}
