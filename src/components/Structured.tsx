import { address, schema } from '@/data/site';
import type { Service } from '@/data/services';

export const studio = { '@type': 'Organization', '@id': address + '/#studio', name: 'Newance', url: address || undefined };

export function Structured({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={schema(data)} />;
}

export function offer(s: Service) {
  return {
    '@type': 'Offer', name: s.name, url: address + '/services/' + s.slug,
    priceSpecification: { '@type': 'PriceSpecification', minPrice: Number(s.from.slice(1)), priceCurrency: 'USD' },
  };
}

export function Breadcrumbs({ section, path, name, slug }: { section: string; path: string; name: string; slug: string }) {
  return <Structured data={{ '@type': 'BreadcrumbList', itemListElement: [
    ['Newance', '/'], [section, path], [name, path + '/' + slug],
  ].map(([label, url], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item: address + url })) }} />;
}
