/** The site's own web address, like https://example.com. Link previews need it. While it is empty they only work where the host fills one in. */
export const address: string = process.env.SITE_URL?.trim().replace(/\/$/, '') || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
if (address && (new URL(address).protocol !== 'https:' || new URL(address).origin !== address)) throw new Error('SITE_URL must be an HTTPS address.');

/** The picture people see when a page is shared. The files are in public/share. */
export function preview(name: string, alt: string, path = name === 'home' ? '/' : name === 'worktable' ? '/studio/table' : '/' + name) {
  if (!address) return {};
  const url = address + path;
  const image = address + '/share/' + name + '.jpg';
  return {
    alternates: { canonical: url },
    openGraph: { url, siteName: 'Newance', images: [{ url: image, width: 1200, height: 630, alt }] },
    twitter: { card: 'summary_large_image' as const, images: [image] },
  };
}

export function schema(data: object) {
  return { __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c') };
}
