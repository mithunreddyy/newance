import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import './globals.css';
import { Footer } from '@/components/Chrome';
import { Header } from '@/components/Header';
import { Stage } from '@/stage/Stage';

const bricolage = localFont({ src: './fonts/bricolage-grotesque-latin.woff2', weight: '200 800', variable: '--bricolage', display: 'swap', declarations: [{ prop: 'font-stretch', value: '75% 100%' }] });

export const metadata: Metadata = {
  title: { default: 'Newance | Design, software and AI agents', template: '%s | Newance' },
  description: 'Software that knows when to ask. A studio for AI agents, automations, websites, product design and brand.',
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
