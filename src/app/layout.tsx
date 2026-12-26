import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import './globals.css';
import { Footer } from '@/components/Chrome';
import { Header } from '@/components/Header';
import { address, preview } from '@/data/site';
import { Stage } from '@/stage/Stage';

const bricolage = localFont({ src: './fonts/bricolage-grotesque-latin.woff2', weight: '200 800', variable: '--bricolage', display: 'swap', declarations: [{ prop: 'font-stretch', value: '75% 100%' }] });

export const metadata: Metadata = {
  ...(address && { metadataBase: new URL(address) }),
  ...preview('home', 'Newance. A little different changes everything.'),
  title: { default: 'Newance | Independent design and technology studio', template: '%s | Newance' },
  description: 'A little different changes everything. Newance is an independent design and technology studio.',
};
export const viewport: Viewport = { themeColor: '#e6e4dc' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={bricolage.variable} suppressHydrationWarning>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Stage />
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
