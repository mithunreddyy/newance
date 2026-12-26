import assert from 'node:assert/strict';
import test from 'node:test';
import { CARD, colours, onLeft, settle } from './notes.ts';

test('three notes on one spot get three places, inside the room', () => {
  for (const y of [0, 0.5, 1]) {
    const at = settle([1, 2, 3].map(() => ({ x: 0.5, y, text: '' })), 50, 560, 640);
    at.forEach((a, i) => { assert.ok(a >= 0 && a + CARD.h <= 640, `${a}`); if (i) assert.ok(a - at[i - 1] >= CARD.h); });
  }
});
test('a card hangs level with its mark, and cards keep the order of their marks', () => {
  assert.deepEqual(settle([{ x: 0.2, y: 0.5, text: '' }], 50, 560, 640), [242]);
  const [a, b] = settle([{ x: 0, y: 0.6, text: '' }, { x: 0, y: 0.5, text: '' }], 50, 560, 640); assert.ok(b < a);
});
test('cards move to the left when the marks are on the right', () => { assert.equal(onLeft([{ x: 0.9, y: 0, text: '' }]), true); assert.equal(onLeft([{ x: 0.5, y: 0, text: '' }]), false); });
test('no notes need no places', () => assert.deepEqual(settle([], 50, 560, 640), []));
test('the most used colour comes first and close ones count once', () => {
  const px = [...Array(6).fill([255, 255, 255, 255]), ...Array(3).fill([250, 250, 250, 255]), ...Array(4).fill([238, 96, 56, 255]), [0, 0, 0, 0]].flat();
  const c = colours(px); assert.equal(c.length, 2); assert.equal(c[1], '#ee6038');
});
test('an empty picture has no colours', () => assert.deepEqual(colours([]), []));
