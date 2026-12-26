import Quote from './Quote';
import { preview } from '@/data/site';
import { services } from '@/data/services';

export const metadata = { title: 'Pricing', ...preview('pricing', 'Newance pricing: one sheet cut into twelve pieces, each as big as its price') };

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  return <Quote first={services.find((s) => s.slug === service)?.slug} />;
}
