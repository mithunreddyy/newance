import test from 'node:test';
import assert from 'node:assert/strict';
import { crisp, decide, holes, N, sharpest } from './logic.ts';

const blank = () => new Array<number>(N * N).fill(0);
/** A ring from 4 to 11, with `inside` filling its middle. */
const ring = (inside: number) => blank().map((_, i) => { const x = i % N, y = Math.floor(i / N), d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); return d > 4 ? 0 : d > 2 ? 1 : inside; });

test('a clear letter is drawn without asking', () => {
  const p = decide(ring(0));
  assert.equal(p.ask, false);
  assert.equal(holes(p.grid), 1);
  assert.ok(p.grid.every((t) => t === 0 || t === 1));
});
test('when the gap and the weight can’t both survive, both versions are offered', () => {
  const p = decide(ring(0.5));
  assert.equal(p.ask, true);
  assert.deepEqual([holes(p.gap), holes(p.weight)], [1, 0]);
  assert.ok(p.weight.filter(Boolean).length > p.gap.filter(Boolean).length);
});
test('an opening to the edge is not a hole, on any side', () => {
  for (const edge of [7, 7 * N, 7 * N + 15, 15 * N + 7]) { const g = new Array<number>(N * N).fill(1); g[edge] = 0; assert.equal(holes(g), 0); }
});
test('the sharpest placement wins, and the bigger one between equals', () => {
  const soft = { size: 14, cover: ring(0.5) }, small = { size: 12, cover: ring(0) }, big = { size: 13, cover: ring(0) };
  assert.ok(crisp(small.cover) > crisp(soft.cover));
  assert.equal(sharpest([soft, small, big]), big.cover);
});
test('no letter gives no tiles', () => {
  assert.equal(sharpest([]), undefined);
  assert.deepEqual(decide(blank()).grid, blank());
  assert.equal(decide(blank()).ask, false);
});
