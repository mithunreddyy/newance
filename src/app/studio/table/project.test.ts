import test from 'node:test';
import assert from 'node:assert/strict';
import { initial, plan, scopeText, readProject } from './project.ts';

test('the same stock gates both retail and hotel orders', () => {
  assert.equal(plan(initial).review, false);
  const order = plan({ ...initial, hotels: true, count: 2 });
  assert.equal(order.total, 2160);
  assert.equal(order.review, true);
  assert.equal(plan({ ...initial, hotels: true, count: 2, stock: 24 }).review, false);
});
test('mist and oversized labels need a decision', () => {
  assert.ok(plan({ ...initial, ink: 'Mist' }).issue);
  assert.ok(plan({ ...initial, hotels: true, gap: 20 }, 181).issue);
  assert.equal(plan({ ...initial, hotels: true, gap: 20 }, 180).issue, '');
});
test('empty name and no extras still make a usable sheet', () => {
  assert.equal(plan({ ...initial, name: ' ' }).name, 'Oak & Brass');
  assert.equal(scopeText(initial), '1 page');
});

test('local shop copies accept known settings and ignore unrelated fields', () => {
  assert.deepEqual(readProject(JSON.stringify({...initial, picture:'private'})), initial);
  for (const v of ['', '{}', JSON.stringify({...initial, stock:-5}), JSON.stringify({...initial, features:['other']})]) assert.equal(readProject(v), undefined);
});
