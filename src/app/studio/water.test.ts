import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cover, settled, splash, step, still } from './water.ts';

test('a press spreads to letters it never touched, then settles', () => {
  const water = still(24, 12);
  splash(water, 4, 4, -1.5);
  const far = 6 * 24 + 18;
  let most = 0, steps = 0;
  for (; steps < 900 && !settled(water); steps++) { step(water); most = Math.max(most, Math.abs(water.height[far])); }
  assert.ok(most > 0.05);
  assert.ok(steps > 60 && steps < 600, `${steps} steps`);
});

test('water goes round the stone, never through it', () => {
  const water = still(20, 10);
  cover(water, (x, y) => Math.hypot(x - 10, y - 5) < 1.5);
  splash(water, 7, 5, 1.5);
  assert.ok(water.stone.some(Boolean));
  for (let i = 0; i < 200; i++) { step(water); water.stone.forEach((s, k) => { if (s) assert.equal(water.height[k], 0); }); }
});

test('hard pushes stay in range', () => {
  const water = still(12, 12);
  for (let i = 0; i < 60; i++) { splash(water, 6, 6, 1.5); step(water); }
  assert.ok(water.height.every((h) => Number.isFinite(h) && Math.abs(h) < 4));
});

test('no letters, and nothing pushed, is already settled', () => {
  const none = still(0, 0);
  splash(none, 1, 1, 1); step(none); cover(none, () => true);
  assert.ok(settled(none));
  assert.ok(settled(still(5, 5)));
});
