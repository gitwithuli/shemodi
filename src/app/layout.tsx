import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Shemodi - იყიდე და გაყიდე საქართველოში',
    template: '%s | Shemodi',
  },
  description: 'საქართველოს უდიდესი მარკეტფლეისი მანქანების, უძრავი ქონებისა და სხვა საქონლისთვის.',
  keywords: ['marketplace', 'georgia', 'cars', 'real estate', 'classifieds', 'მანქანები', 'უძრავი ქონება', 'shemodi', 'შემოდი'],
  authors: [{ name: 'Shemodi' }],
  creator: 'Shemodi',
  metadataBase: new URL('https://shemodi.ge'),
  openGraph: {
    type: 'website',
    locale: 'ka_GE',
    alternateLocale: ['ru_RU', 'en_US'],
    url: 'https://shemodi.ge',
    siteName: 'Shemodi',
    title: 'Shemodi - იყიდე და გაყიდე საქართველოში',
    description: 'საქართველოს უდიდესი მარკეტფლეისი მანქანების, უძრავი ქონებისა და სხვა საქონლისთვის.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shemodi',
    description: 'საქართველოს უდიდესი მარკეტფლეისი',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#1e3a5f',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
