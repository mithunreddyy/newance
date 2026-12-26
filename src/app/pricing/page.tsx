import Quote from './Quote';
import { services } from '@/data/services';

export const metadata = { title: 'Pricing' };

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  return <Quote first={services.find((s) => s.slug === service)?.slug ?? 'automations'} />;
}
