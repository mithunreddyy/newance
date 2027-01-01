import { articles } from '@/data/journal';
import type { MetadataRoute } from 'next';
import { address } from '@/data/site';
import { services } from '@/data/services';
import { studies } from '@/data/work';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', 'about', 'studio', 'studio/table', 'studio/lab', 'pricing', 'your-page', 'poster', 'start', 'services', 'contact', 'book', 'work', 'faq', 'journal', 'privacy', 'terms',
    ...articles.map(a => 'journal/' + a.slug), ...services.map(s => 'services/' + s.slug), ...studies.map(s => 'work/' + s.slug)];
  return address ? paths.map(path => ({ url: address + '/' + path })) : [];
}
