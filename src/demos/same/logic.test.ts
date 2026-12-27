import test from 'node:test';
import assert from 'node:assert/strict';
import { follow, kinds, made, settle } from './logic.ts';

const asked = (list: typeof made) => list.filter((b) => b.state === 'ask').map((b) => b.label);

test('no two buttons start the same', () => assert.equal(kinds(made), made.length));
test('any dark button pulls the others into line, and only the red one is asked about', () => {
  for (let i = 0; i < 7; i++) {
    const now = follow(made, i);
    assert.deepEqual(asked(now), ['Delete account']);
    assert.equal(kinds(now), 2);
  }
});
test('left alone, it keeps its colour and takes the shape. Matched, it takes both', () => {
  const now = follow(made, 0), left = settle(now, 0, true), same = settle(now, 0, false);
  assert.deepEqual([left[7].bg, left[7].h, left[7].r], [made[7].bg, made[0].h, made[0].r]);
  assert.deepEqual([kinds(left), kinds(same)], [2, 1]);
});
test('choosing the red one asks about all the others, and changes none of them first', () => {
  const now = follow(made, 7);
  assert.equal(asked(now).length, 7);
  assert.equal(kinds(now), made.length);
});
test('nothing is dropped, and an empty list stays empty', () => {
  assert.deepEqual(settle(follow(made, 3), 3, false).map((b) => b.label), made.map((b) => b.label));
  assert.deepEqual(settle([], 0, true), []);
  assert.equal(kinds([]), 0);
});
