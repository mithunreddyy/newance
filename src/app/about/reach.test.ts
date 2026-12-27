import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keep, lamp, reach, sees } from './reach.ts';

test('the glass finds the lamp only when it is over it', () => {
  assert.equal(sees(lamp.x, lamp.y, 0.66), true);
  assert.equal(sees(lamp.x + 0.05, lamp.y + 0.05, 0.66), true);
  assert.equal(sees(0.8, 0.7, 0.66), false);
  assert.equal(sees(lamp.x, 0.6, 0.66), false);
});
test('a sheet stays on the table, even one wider than its space', () => {
  assert.equal(keep(5, -10, 10), 5);
  assert.equal(keep(-50, -10, 10), -10);
  assert.equal(keep(50, 4, -6), 4);
});
test('the table moves only for something out of sight', () => {
  assert.equal(reach(100, 300, 1000), 0);
  assert.equal(reach(1400, 1600, 1000), 1000);
  assert.equal(reach(-300, -100, 1000), -700);
});
