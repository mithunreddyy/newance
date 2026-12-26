import Brief from './Brief';
import { groups, services } from '@/data/services';

export const metadata = { title: 'Start a project' };

export default async function Start({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  return <Brief service={(services.find((s) => s.slug === service) ?? groups.find((g) => g.id === service))?.name} />;
}
