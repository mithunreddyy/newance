import assert from 'node:assert/strict';
import test from 'node:test';
import { DRAWINGS, bounce, fastest, glide, phase, shown, strip, swell } from './logic.ts';

test('the print gives every drawing the same share', () => {
  const n = Array<number>(DRAWINGS).fill(0);
  for (let y = 0; y < 240; y += 0.25) for (let x = 0; x < 160; x += 5) n[strip(x, y, 12, 160)]++;
  const mean = n.reduce((a, b) => a + b) / DRAWINGS; for (const c of n) assert.ok(Math.abs(c / mean - 1) < 0.06, n.join());
});

test('sliding the film by one cycle runs every drawing once, in order', () => {
  // A rib moves with the film. What is printed under it changes by one drawing at a time.
  const seen = Array.from({ length: 160 }, (_, x) => strip(x + 0.5, 0.001, 12, 160)), order = seen.filter((d, i) => d !== seen[i - 1]);
  assert.deepEqual(order.slice(0, DRAWINGS), [0, 1, 2, 3, 4, 5, 6, 7]);
  for (let x = 1; x < 160; x += 7) assert.equal(Math.floor(phase(x, 160) * DRAWINGS), strip(x, 0, 12, 160));
});

test('one press of a key is one drawing, both ways, and it is the one printed there', () => {
  for (const cycle of [120, 172.8, 200]) for (let i = -20; i < 20; i++) {
    const x = (i * cycle) / DRAWINGS; assert.equal(shown(x, cycle), ((i % DRAWINGS) + DRAWINGS) % DRAWINGS);
    assert.equal(shown(x + 0.4, cycle), shown(x - 0.4, cycle)); assert.equal(strip(x + cycle / 16, 0, 12, cycle), shown(x, cycle));
  }
});

test('left to slide, it never runs more than sixteen drawings a second', () => {
  let s = { x: 0, v: fastest(173) }, was = shown(0, 173), n = 0;
  for (let ms = 0; ms < 1000; ms += 8) { s = glide(s, 8, -2000, 2000); const d = shown(s.x, 173); if (d !== was) n++; was = d; }
  assert.ok(n > 3 && n <= 16, `${n}`);
});

test('the last drawing leads back into the first', () => {
  for (let i = 0; i < 5; i++) assert.ok(Math.abs(swell(0, i) - swell(0.9999, i)) < 0.001);
  assert.ok(bounce(0) < 1e-9 && bounce(0.9999) < 0.001 && bounce(0.5) > 0.99);
  assert.equal(phase(0, 160), 0); assert.ok(phase(-40, 160) === 0.75);
});

test('a hard push slows down, stays in reach and stops', () => {
  let s = { x: 0, v: 9 }, ms = 0;
  while (s.v && ms < 9000) { s = glide(s, 16, -300, 500); ms += 16; assert.ok(s.x >= -300 && s.x <= 500); }
  assert.ok(ms < 4500, `${ms}`);
});
