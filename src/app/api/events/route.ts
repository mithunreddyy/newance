import { sameOrigin } from '../origin';
import { events } from '@/data/events';

export async function POST(request: Request) {
  if (process.env.NEXT_PUBLIC_METRICS !== '1') return new Response(null, { status: 404 });
  if (!sameOrigin(request) || Number(request.headers.get('content-length') || Infinity) > 40) return new Response(null, { status: 403 });
  const name = await request.text();
  if (!events.some(event => event === name)) return new Response(null, { status: 400 });
  console.info('studio_event', name);
  return new Response(null, { status: 204 });
}
