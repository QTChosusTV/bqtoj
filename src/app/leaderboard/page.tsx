import type { Metadata } from 'next'
import LeaderboardPage from './LeaderboardClient'

export const metadata: Metadata = {
  title: 'Leaderboard',
  description:
    'Bảng xếp hạng Elo trên BQT Online Judge — xem thứ hạng và tiến bộ của tất cả thí sinh.',
  openGraph: {
    title: 'Leaderboard | BQTOJ',
    description:
      'Bảng xếp hạng Elo trên BQT Online Judge — xem thứ hạng và tiến bộ của tất cả thí sinh.',
  },
}

export default function Page() {
  return <LeaderboardPage />
}
