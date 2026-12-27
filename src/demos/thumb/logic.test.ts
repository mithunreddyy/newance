import test from 'node:test';
import assert from 'node:assert/strict';
import { KEY, actions, heights, lengths, phone, place, start, type Grip } from './logic.ts';

const grips: Grip[] = (['left', 'right'] as const).flatMap((side) => lengths.flatMap(([, length]) => Array.from({ length: heights.max - heights.min + 1 }, (_, i) => ({ side, length, y: heights.min + i }))));

test('in every grip, keys are on the screen, apart, and exactly in reach', () => {
  for (const g of grips) for (let n = 1; n <= actions.length; n++) {
    const { spots, top } = place(actions.slice(0, n), [], g);
    assert.equal(spots.length + top.length, n);
    spots.forEach((a, i) => {
      assert.ok(a.x >= KEY / 2 && a.x <= phone.w - KEY / 2 && a.y >= 38 && a.y <= phone.h - KEY / 2, JSON.stringify([g, a]));
      assert.ok(Math.abs(Math.hypot(a.x - (g.side === 'right' ? phone.w : 0), a.y - g.y) - g.length) < 0.001);
      spots.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= KEY));
    });
  }
});
test('the four at the start always fit', () => { for (const g of grips) assert.equal(place(start.on, [], g).ask, 0); });
test('one key too many asks a person, and what waits is still there', () => {
  assert.equal(place(actions, [], start.grip).ask, 1);
  const { spots, top, ask } = place(actions, ['Late'], start.grip);
  assert.equal(ask, 0);
  assert.deepEqual(top, ['Late']);
  assert.equal(spots.length, 5);
});
test('no keys at all is fine', () => assert.deepEqual(place([], [], start.grip), { spots: [], top: [], ask: 0 }));
