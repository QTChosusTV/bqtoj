import type { Metadata } from 'next'

export const dynamic = "force-dynamic";

import SubmissionsContent from "./SubmissionsContent";

export const metadata: Metadata = {
  title: 'Submissions',
  description: 'Danh sách bài nộp gần đây trên BQT Online Judge.',
  robots: { index: false, follow: true },
}

export default function SubmissionsPage() {
  return <SubmissionsContent />;
}