import test from 'node:test';
import assert from 'node:assert/strict';
import { contrast } from './logic.ts';
test('contrast has the same value in either direction', () => {
  assert.equal(contrast('#000000','#ffffff'),21);
  assert.equal(contrast('#aaaaaa','#aaaaaa'),1);
  assert.equal(contrast('#123456','#abcdef'),contrast('#abcdef','#123456'));
});
