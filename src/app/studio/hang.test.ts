import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hang, type Tree } from './hang.ts';

const wide: Tree = [[0, 1], [[2, 3], [4, 5]]], tall: Tree = [0, [[2, [3, [4, 5]]], 1]];
const leaf = (big: number) => (i: number) => { const h = i === big ? 380 : 200; return { w: h * (i === 3 ? 0.3 : 0.75), h, at: 0.45, weight: h * h, wire: 20 + i * 11 }; };

test('whichever letter is biggest, every beam is level and no two letters touch', () => {
  for (const [tree, under] of [[wide, false], [tall, true]] as const) for (let big = -1; big < 6; big++) {
    const { letters, beams } = hang(tree, leaf(big), 22, 24, under);
    assert.equal(letters.length, 6); assert.equal(beams.length, 5);
    for (const b of beams) assert.ok(Math.abs(b.off) < 1e-9);
    letters.forEach((a, i) => letters.slice(i + 1).forEach((b) => assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `letter ${i} touches another, with ${big} biggest`)));
  }
});

test('a beam held in the wrong place says which side is heavier', () => {
  const two = (a: number, b: number) => hang([0, 1], (i) => ({ w: 10, h: 10, at: 0.5, weight: i ? b : a, wire: 5 }), 5, 5, false, () => 0.5).beams[0].off;
  assert.ok(two(1, 3) > 0); assert.ok(two(3, 1) < 0); assert.equal(two(2, 2), 0);
});

test('one letter hangs on its own', () => {
  const { letters, beams, down } = hang(0, leaf(0), 5, 5, false);
  assert.equal(letters.length, 1); assert.equal(beams.length, 0); assert.equal(down, 400);
});
