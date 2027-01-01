import localFont from 'next/font/local';

// Each app has its own voice. None of these load until an app that uses them is on the page.
export const figtree = localFont({ src: './fonts/figtree.woff2', weight: '300 900', display: 'swap', preload: false });
export const nunito = localFont({ src: './fonts/nunito.woff2', weight: '200 1000', display: 'swap', preload: false });
export const newsreader = localFont({ src: './fonts/newsreader.woff2', weight: '200 800', display: 'swap', preload: false, variable: '--news' });
export const grotesk = localFont({ src: './fonts/space-grotesk.woff2', weight: '300 700', display: 'swap', preload: false });
export const instrument = localFont({ src: './fonts/instrument-sans.woff2', weight: '400 700', display: 'swap', preload: false });
export const archivo = localFont({ src: './fonts/archivo.woff2', weight: '100 900', display: 'swap', preload: false, variable: '--archivo', declarations: [{ prop: 'font-stretch', value: '62% 125%' }] });
export const young = localFont({ src: './fonts/young-serif.woff2', display: 'swap', preload: false, variable: '--young' });
export const dela = localFont({ src: './fonts/dela-gothic-one.woff2', display: 'swap', preload: false, variable: '--dela' });
export const gloock = localFont({ src: './fonts/gloock.woff2', display: 'swap', preload: false, variable: '--gloock' });
