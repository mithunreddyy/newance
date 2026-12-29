import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { sameOrigin } from './origin.ts';
import { POST } from './bookings/route.ts';

test('origin check uses the public host behind the Next server', () => {
  const check = (host: string, origin: string) => sameOrigin(new Request('http://localhost:3381', { headers: { host, origin } }));
  assert(check('127.0.0.1:3381', 'http://127.0.0.1:3381'));
  assert(check('studio.example', 'https://studio.example'));
  assert(!check('studio.example', 'https://other.example'));
  assert(!check('studio.example', 'http://studio.example'));
  assert(!check('studio.example', 'null'));
});

test('booking counts require a valid signature and acceptance, without logging guests', async t => {
  const old = process.env;
  process.env = { ...old, NEXT_PUBLIC_METRICS: '1', CAL_WEBHOOK_SECRET: 'test' };
  t.after(() => { process.env = old; });
  const info = t.mock.method(console, 'info', () => {});
  async function post(status: string, key: string) {
    const body = JSON.stringify({ triggerEvent: 'BOOKING_CREATED', payload: { status, guest: 'private' } });
    const signature = createHmac('sha256', key).update(body).digest('hex');
    return POST(new Request('https://studio.example/api/bookings', { method: 'POST', body, headers: {
      'content-length': String(body.length), 'x-cal-signature-256': signature,
    } }));
  }
  assert.equal((await post('ACCEPTED', 'invalid')).status, 403);
  assert.equal((await post('PENDING', 'test')).status, 204);
  assert.equal((await post('ACCEPTED', 'test')).status, 204);
  assert.deepEqual(info.mock.calls.map(call => call.arguments), [['studio_event', 'booking_created'], ['studio_event', 'booking_confirmed']]);
});
