// ============================================================
// app/layout.tsx — Root layout
// ============================================================
import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Air Canvas — JARVIS Holographic Drawing Interface',
  description:
    'Draw in mid-air with AI-powered hand tracking. A futuristic holographic canvas powered by MediaPipe, Next.js 15, and WebGL.',
  keywords: ['air canvas', 'hand tracking', 'mediapipe', 'jarvis', 'holographic', 'drawing'],
  authors: [{ name: 'Air Canvas' }],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Air Canvas',
  },
  openGraph: {
    title: 'Air Canvas — JARVIS Holographic Interface',
    description: 'Draw in mid-air with AI hand tracking',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className="bg-[#020817] text-cyan-400 overflow-hidden">
        {children}
      </body>
    </html>
  );
}
