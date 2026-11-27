import type { Metadata } from 'next'
import ProblemsetList from './ProblemsetClient'

export const metadata: Metadata = {
  title: 'Problemset',
  description:
    'Danh sách bài tập lập trình trên BQT Online Judge — lọc theo tag, độ khó, và trạng thái giải.',
  openGraph: {
    title: 'Problemset | BQTOJ',
    description:
      'Danh sách bài tập lập trình trên BQT Online Judge — lọc theo tag, độ khó, và trạng thái giải.',
  },
}

export default function Page() {
  return <ProblemsetList />
}
