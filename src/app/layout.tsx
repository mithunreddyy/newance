import { Metrics } from './Metrics';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import './globals.css';
import { Footer } from '@/components/Chrome';
import { Header } from '@/components/Header';
import { email, socials } from '@/data/studio';
import { introduction } from '@/data/answers';
import { Structured, studio } from '@/components/Structured';
import { address, preview } from '@/data/site';
import { Stage } from '@/stage/Stage';

const bricolage = localFont({ src: './fonts/bricolage-grotesque-latin.woff2', weight: '200 800', variable: '--bricolage', display: 'swap', declarations: [{ prop: 'font-stretch', value: '75% 100%' }] });

export const metadata: Metadata = {
  ...(address && { metadataBase: new URL(address) }),
  ...preview('home', 'Newance. A little different changes everything.'),
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : undefined },
  title: { default: 'Newance | Independent design and technology studio', template: '%s | Newance' },
  description: introduction,
};
export const viewport: Viewport = { themeColor: '#e6e4dc' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={bricolage.variable} suppressHydrationWarning>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Structured data={{ ...studio, description: introduction, logo: address + '/newance.svg', email, sameAs: socials }} />
        <Structured data={{ '@type': 'WebSite', '@id': address + '/#website', name: 'Newance', url: address || undefined, publisher: studio, inLanguage: 'en' }} />
        {process.env.NEXT_PUBLIC_METRICS === '1' && <Metrics />}
        <Stage />
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
