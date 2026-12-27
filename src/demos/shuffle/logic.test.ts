import test from 'node:test';
import assert from 'node:assert/strict';
import { dress, lonely, move, repapered, start } from './logic.ts';

/** Every order the five strips can be in. */
const orders = (list: typeof start): (typeof start)[] => list.length < 2 ? [list] : list.flatMap((s) => orders(list.filter((x) => x !== s)).map((rest) => [s, ...rest]));

test('in every order, no two neighbours share a paper', () => {
  const all = orders(start);
  assert.equal(all.length, 120);
  for (const list of all) dress(list).forEach((p, i, look) => assert.notEqual(p, look[i - 1], list.map((s) => s.kind).join()));
});
test('moving a strip keeps every strip, and names the ones that changed paper', () => {
  const after = move(start, 'price', 0);
  assert.deepEqual(after.map((s) => s.id), ['price', 'open', 'work', 'people', 'visit']);
  assert.deepEqual(repapered(start, after, 'price').map((s) => s.kind), ['People']);
  assert.deepEqual(move(start, 'work', 1), start);
});
test('only the last way to reach you is asked about', () => {
  assert.equal(lonely(start, 'visit'), true);
  assert.equal(lonely(start, 'work'), false);
  assert.equal(lonely([...start, { ...start[4], id: 'call' }], 'visit'), false);
});
test('an empty page is fine', () => {
  assert.deepEqual(dress([]), []);
  assert.deepEqual(move([], 'work', 0), []);
  assert.equal(lonely([], 'visit'), false);
});
