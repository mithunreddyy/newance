import { enabled, record, throttle, withDesk } from '../leads/store';
import { sameOrigin } from '../origin';
import { canSend, inbox, sender } from '@/data/studio';
import { deliver, parse } from './mail';

// Without the shared desk file this fallback only counts attempts on one instance.
const attempts = new Map<string, number>();
let reset = 0;
function limited(key: string) {
  if (enabled()) {
    try { return withDesk(db => throttle(db,key)); } catch { return true; }
  }
  if (Date.now() >= reset) {
    attempts.clear();
    reset = Date.now() + 600000;
  }
  const count = attempts.get(key) ?? 0;
  if (count >= 4 || attempts.size >= 5000) return true;
  attempts.set(key, count + 1);
  return false;
}

function reject(status: number) {
  return new Response(null, { status });
}

export async function POST(request: Request) {
  if (!canSend) return reject(503);
  if (!sameOrigin(request)) return reject(403);
  if (!request.headers.get('content-type')?.startsWith('multipart/form-data;')) return reject(415);
  const size = Number(request.headers.get('content-length'));
  if (!(size > 0 && size <= 2_100_000)) return reject(413);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0];
  if (ip && limited('ip:' + ip)) return reject(429);
  const lead = await request.formData().then(parse).catch(() => null);
  if (!lead) return reject(400);
  if (limited(lead.email.toLowerCase())) return reject(429);
  const result = await deliver(lead, sender!, inbox!).catch(() => null);
  if (enabled()) {
    try { record(lead.key.slice(0,10), result ? result.receipt ? 'Queued' : 'Receipt unconfirmed' : 'Unconfirmed'); }
    catch { console.warn('Studio desk write failed'); }
  }
  if (process.env.NEXT_PUBLIC_METRICS === '1') console.info('studio_event', result ? 'brief_submitted' : 'delivery_error');
  return result ? Response.json(result) : reject(502);
}
