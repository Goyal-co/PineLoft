import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'Pine Loft Admin',
  description: 'Manage booking requests and calendar holds for The Pine Loft.',
  applicationName: 'Pine Loft Admin',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Loft Admin',
  },
  icons: {
    icon: [{ url: '/images/logo-transparent.png', type: 'image/png' }],
    apple: [{ url: '/images/logo-transparent.png', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#2d503e',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
