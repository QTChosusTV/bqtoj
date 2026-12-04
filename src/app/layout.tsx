import "./globals.css";
import type { Metadata } from 'next';
import Sidebar from '@/components/SideBar';
import ContestBanner from '@/components/ContestBanner';
import { AuthProvider } from '@/context/AuthContext'

// ── Change this if you add a custom domain ──
// const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bqtoj.vercel.app'
const SITE_URL = 'https://localhost:3000'
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'BQT Online Judge',
    template: '%s | BQTOJ',
  },
  description:
    'Luyện tập lập trình thi đấu, giải bài tập thuật toán, và tham gia các kỳ thi rated trên BanhQuyTeam Online Judge.',
  keywords: [
    'online judge', 'competitive programming', 'lập trình thi đấu',
    'thuật toán', 'BQT', 'BQTOJ', 'BanhQuyTeam',
    'C++', 'Python', 'Elo rating', 'contest',
  ],
  authors: [{ name: 'BanhQuyTeam' }],
  creator: 'BanhQuyTeam',
  icons: { icon: '/assets/web-icon.png' },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: SITE_URL,
    siteName: 'BQT Online Judge',
    title: 'BQT Online Judge',
    description:
      'Luyện tập lập trình thi đấu, giải bài tập thuật toán, và tham gia các kỳ thi rated trên BanhQuyTeam Online Judge.',
    images: [
      {
        url: '/assets/web-icon.png',
        width: 512,
        height: 512,
        alt: 'BQT Online Judge logo',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'BQT Online Judge',
    description:
      'Competitive programming training & rated contests — BanhQuyTeam Online Judge.',
    images: ['/assets/web-icon.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  alternates: {
    canonical: SITE_URL,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
        />
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,300;0,400;0,500;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased overflow-x-hidden">
        <AuthProvider>
          {/* Mobile top bar lives inside Sidebar component */}
          <div style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar />
            <div style={{ marginLeft: '10px', flex: 1, minHeight: '100vh', minWidth: 0, overflowX: 'hidden' }}>
              <ContestBanner />
              {children}
            </div>
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}