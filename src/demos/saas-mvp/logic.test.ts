import test from 'node:test';
import assert from 'node:assert/strict';
import { allocate } from './logic.ts';

test('keep requests in arrival order and hold overflow without granting access', () => {
  assert.deepEqual(allocate(['A', 'B'], 1), { active: ['A'], waiting: ['B'] });
  assert.deepEqual(allocate(['A', 'B'], 2), { active: ['A', 'B'], waiting: [] });
  assert.deepEqual(allocate([], 1), { active: [], waiting: [] });
});
