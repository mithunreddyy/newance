import test from 'node:test';
import assert from 'node:assert/strict';
import { dollars, parsePayout, reconcile, samplePayout, orders } from './logic.ts';

test('payouts accept dollar amounts and preserve unsupported currencies for review', () => {
  assert.equal(dollars(2352), '$2,352');
  assert.deepEqual(parsePayout('1041,$2352\n1047,€980'), [{ order: '1041', amount: 2352 }, { bad: '1047,€980' }]);
});

test('the sample surfaces each kind of exception once', () => {
  const { matched, nuances } = reconcile(parsePayout(samplePayout));
  assert.deepEqual(matched.map((m) => m.id), ['1042', '1041', '1043', '1044', '1045', '1046']);
  assert.deepEqual(nuances.map((n) => n.kind), ['duplicate', 'amount', 'orphan', 'missing']);
});
test('unreadable lines are surfaced, never dropped', () => {
  assert.equal(reconcile(parsePayout('order,amount\nhello')).nuances[0].kind, 'unreadable');
});
test('an empty file reports every order as unpaid', () => {
  assert.equal(reconcile(parsePayout('')).nuances.length, orders.length);
});
test('only the full header may be discarded', () => {
  assert.deepEqual(parsePayout('order,990'), [{ bad: 'order,990' }]);
  assert.deepEqual(parsePayout('Order, Amount'), []);
});
