import type { MetadataRoute } from 'next';
import { address } from '@/data/site';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: address ? address + '/sitemap.xml' : undefined };
}
