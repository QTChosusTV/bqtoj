import type { Metadata } from 'next'
import AboutPage from './AboutClient'

export const metadata: Metadata = {
  title: 'About',
  description:
    'Giới thiệu về BanhQuyTeam Online Judge — nền tảng luyện tập lập trình thi đấu với hệ thống Elo rated.',
  openGraph: {
    title: 'About | BQTOJ',
    description:
      'Giới thiệu về BanhQuyTeam Online Judge — nền tảng luyện tập lập trình thi đấu với hệ thống Elo rated.',
  },
}

export default function Page() {
  return <AboutPage />
}
