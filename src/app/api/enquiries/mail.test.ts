import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, deliver } from './mail.ts';

function draft() {
  const data = new FormData();
  data.set('name', 'Test');
  data.set('email', 'test@example.org');
  data.set('message', 'Private notes');
  data.set('approved', 'yes');
  return data;
}

test('rejects empty, unapproved, oversize and injected enquiries', async () => {
  assert.equal(await parse(new FormData()), undefined);
  for (const [key, value] of [['approved', ''], ['name', '  '], ['website', 'bot'], ['message', 'x'.repeat(12001)], ['email', 'test@example.org\r\nBcc:x@example.org']]) {
    const data = draft();
    data.set(key, value);
    assert.equal(await parse(data), undefined);
  }
  const data = draft();
  data.set('attachment', new Blob(['text'], { type: 'image/jpeg' }), 'fake.jpg');
  assert.equal(await parse(data), undefined);
});

test('retries use the same key, receipt failure leaves the inbox copy accepted', async t => {
  const data = draft();
  data.set('attachment', new Blob([Uint8Array.of(255,216,255,224)], { type: 'image/jpeg' }), 'personal.jpg');
  const lead = (await parse(data))!;
  assert.equal(lead.key, (await parse(data))!.key);
  const calls: string[] = [];
  t.mock.method(globalThis, 'fetch', async (_: string, init: RequestInit) => {
    calls.push(String(init.body));
    return calls.length === 1 ? Response.json({ id: 'queued' }) : new Response(null, { status: 503 });
  });
  const send = () => deliver(lead, 'from@example.org', 'inbox@example.org');
  assert.equal((await send())?.receipt, false);
  assert.match(calls[0], /Private notes/);
  assert.match(calls[0], /reference.jpg/);
  assert.doesNotMatch(calls[1], /Private notes|attachments/);
  const count = calls.length;
  assert.equal(await send(), undefined);
  assert.equal(calls.length, count + 1);
});

test('multipart line endings keep the same message limit and retry key', async () => {
  const data = draft();
  const message = 'a'.repeat(11998) + '\nb';
  data.set('message', message);
  const original = await parse(data);
  assert.ok(original);
  data.set('message', message.replace('\n', '\r\n'));
  assert.deepEqual(await parse(data), original);
  data.set('message', message + 'x');
  assert.equal(await parse(data), undefined);
});
