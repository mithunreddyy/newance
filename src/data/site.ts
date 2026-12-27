/** The site's own web address, like https://example.com. Link previews need it. While it is empty they only work where the host fills one in. */
export const address: string = process.env.SITE_URL?.trim() || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
if (address && new URL(address).protocol !== 'https:') throw new Error('SITE_URL must be an HTTPS address.');

/** The picture people see when a page is shared. The files are in public/share. */
export const preview = (name: string, alt: string) => ({ openGraph: { images: [{ url: `/share/${name}.jpg`, width: 1200, height: 630, alt }] }, twitter: { card: 'summary_large_image' as const, images: [`/share/${name}.jpg`] } });
