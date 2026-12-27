import { preview } from '@/data/site';
import Brief from './Brief';
import { groups, services } from '@/data/services';

export const metadata = { title: 'Start a project', ...preview('start', 'Start a project with Newance. Three questions for your brief.') };

export default async function Start({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const known = services.some((s) => s.slug === service) || groups.some((g) => g.id === service);
  return <Brief first={known ? service! : ''} />;
}
