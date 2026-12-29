import { createHmac, timingSafeEqual } from 'node:crypto';

export async function POST(request: Request) {
  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret || process.env.NEXT_PUBLIC_METRICS !== '1') return new Response(null, { status: 404 });
  const signature = request.headers.get('x-cal-signature-256') || '';
  if (!/^[a-f0-9]{64}$/i.test(signature)) return new Response(null, { status: 403 });
  if (Number(request.headers.get('content-length') || Infinity) > 262144) return new Response(null, { status: 413 });
  const body = await request.text();
  const digest = createHmac('sha256', secret).update(body).digest();
  if (!timingSafeEqual(digest, Buffer.from(signature, 'hex'))) return new Response(null, { status: 403 });
  try {
    const event = JSON.parse(body);
    if (event?.triggerEvent === 'BOOKING_CANCELLED') console.info('studio_event', 'booking_cancelled');
    if (event?.triggerEvent === 'BOOKING_RESCHEDULED') console.info('studio_event', 'booking_rescheduled');
    if (event?.triggerEvent === 'BOOKING_CREATED') console.info('studio_event', event.payload?.status === 'ACCEPTED' ? 'booking_confirmed' : 'booking_created');
  } catch {
    return new Response(null, { status: 400 });
  }
  return new Response(null, { status: 204 });
}
