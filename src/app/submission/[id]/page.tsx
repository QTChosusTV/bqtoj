import type { Metadata } from 'next'
import SubmissionContent from './SubmissionContent'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  return {
    title: `Submission #${id}`,
    description: `Submission #${id} on BQT Online Judge — view verdict, runtime, and source code.`,
    robots: { index: false, follow: true },
  }
}

export default function SubmissionPage() {
  return <SubmissionContent />
}
