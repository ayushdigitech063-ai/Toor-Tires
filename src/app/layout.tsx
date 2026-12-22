import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers/Providers';
import { AppShell } from '@/components/layout/AppShell';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'TOOR TIRE Canada | Drive With Confidence — Premium Tyres Across Canada',
    template: '%s | TOOR TIRE Canada',
  },
  description:
    'Shop winter, all-weather, all-season, and truck & SUV tyres across Canada. Vehicle tyre finder, expert installation, wheel alignment, and Canada-wide shipping.',
  keywords: [
    'TOOR TIRE',
    'tires Canada',
    'winter tyres Canada',
    'all-weather tyres',
    'all-season tyres',
    'truck and SUV tyres',
    'wheel alignment',
    'tyre installation',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    url: siteUrl,
    siteName: 'TOOR TIRE Canada',
    title: 'TOOR TIRE Canada | Drive With Confidence',
    description:
      'Premium quality tyres for every season, every vehicle, and every journey across Canada.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TOOR TIRE Canada | Drive With Confidence',
    description:
      'Premium quality tyres for every season, every vehicle, and every journey across Canada.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'TOOR TIRE Canada',
    url: siteUrl,
    logo: `${siteUrl}/logos/toor-tire-logo.svg`,
    areaServed: 'CA',
  };

  return (
    <html lang="en-CA" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-[#111111]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <Providers>
          <Suspense fallback={<>{children}</>}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
