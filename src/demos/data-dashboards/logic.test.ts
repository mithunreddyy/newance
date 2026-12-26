import test from 'node:test';
import assert from 'node:assert/strict';
import { sample, sales } from './logic.ts';

test('undated invoices stay visible and enter the total exactly once when assigned', () => {
  const before = sales(sample);
  assert.deepEqual(before.undated, [sample[5]]);
  assert.equal(before.total, 4840);
  const after = sales(sample.map(row => ({ ...row, day: row.day ?? 'Wed' })));
  assert.equal(after.total, 5740);
  assert.equal(after.totals[2], 1540);
  assert.deepEqual(after.undated, []);
  assert.deepEqual(sales([]), { totals: [0, 0, 0, 0, 0], total: 0, undated: [] });
});
