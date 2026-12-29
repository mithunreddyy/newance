import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrange, blocks, initial, pattern, rotation } from './poster.ts';

test('all blocks return to their original orientation at the loop seam', () => {
  for (const motion of ['Wave','Counterturn','Cascade']) initial.turns.forEach((_, i) => {
    assert.equal(Math.abs(rotation(i,motion,0)),0);
    assert.equal(Math.abs(rotation(i,motion,1)),360);
  });
});
test('a wave crosses diagonals, a cascade runs in order and neighbours counterturn', () => {
  assert.equal(rotation(1,'Wave',.4),rotation(4,'Wave',.4));
  assert.equal(rotation(15,'Cascade',.2),0);
  assert.equal(rotation(0,'Counterturn',.5),-rotation(1,'Counterturn',.5));
});

test('a blank stamp stays empty and each corner prints inside the block', () => {
  const p = {...initial, block:blocks.length, stamp:initial.stamp.map(() => false)};
  assert.equal(pattern(p),'');
  p.stamp[24] = true;
  assert.equal(pattern(p),'M128 128h32v32h-32Z');
});

test('layout carries each painted block through a full turn', () => {
  let p = {...initial, colours:initial.colours.map((_,i) => i)};
  const start = p;
  for (let i = 0; i < 4; i++) p = {...p, ...arrange(p,'Rotate')};
  assert.deepEqual(p,start);
  assert.deepEqual(arrange(p,'Repeat').colours,[0,1,0,1,4,5,4,5,0,1,0,1,4,5,4,5]);
  const wheel = arrange(p,'Pinwheel');
  assert.deepEqual(wheel.colours,[0,1,4,0,4,5,5,1,1,5,5,4,0,4,1,0]);
  assert.deepEqual([0,3,15,12].map(i => wheel.turns[i]),[0,1,2,3]);
});
