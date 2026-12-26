import assert from 'node:assert/strict';
import { test } from 'node:test';
import { curve, finish, ours, travelled, type Point } from './line.ts';

test('a line ends up in the corner, with its own size', () => {
  const l = finish([[100, 50], [200, 50], [300, 150]]);
  assert.match(l.d, /^M0\.0 0\.0Q/);
  assert.equal(l.w, 200); assert.equal(l.h, 100);
});
test('a straight line and a dot still give a path without NaN', () => {
  for (const p of [[[5, 5], [90, 5]], [[5, 5]]] as Point[][]) assert.doesNotMatch(finish(p).d, /NaN|Infinity/);
});
test('no points give no path and no distance', () => { assert.equal(curve([]), ''); assert.equal(travelled([]), 0); });
test('our own line stays on the sheet', () => {
  for (const [x, y] of ours(420)) assert.ok(x > 0 && x < 1000 && y > 0 && y < 420);
});
