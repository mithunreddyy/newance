import assert from 'node:assert/strict';
import { test } from 'node:test';
import { choices, headline, orders, said, sort } from './odd.ts';

test('the usual rule clears eleven and leaves the one that matters', () => {
  const { cleared, waiting } = sort(orders, 5);
  assert.equal(headline(cleared.length, waiting.length), 'Eleven cleared. One needs you.');
  assert.deepEqual(waiting.map((o) => [o.id, said(o)]), [[1047, '$12 short']]);
});

test('a strict rule asks more often, a loose one never asks, and no order is lost', () => {
  assert.deepEqual(sort(orders, 0).waiting.map((o) => o.id), [1043, 1047, 1050]);
  assert.equal(sort(orders, 12).waiting.length, 0);
  for (let allow = 0; allow <= 20; allow++) { const s = sort(orders, allow); assert.deepEqual([...s.cleared, ...s.waiting].map((o) => o.id).sort(), orders.map((o) => o.id)); }
  assert.equal(headline(12, 0), 'All twelve cleared. Nobody was asked.');
});

test('money owed and money overpaid are different questions', () => {
  assert.deepEqual(choices({ id: 1, due: 90, paid: 78 }).map(([b]) => b), ['Accept $78', 'Ask for $12']);
  assert.deepEqual(choices({ id: 2, due: 56, paid: 60 }).map(([b]) => b), ['Return $4', 'Keep $4 as credit']);
});

test('no payments', () => {
  assert.deepEqual(sort([], 5), { cleared: [], waiting: [] });
  assert.equal(headline(0, 0), 'Nothing came in.');
});
