import test from 'node:test';
import assert from 'node:assert/strict';
import { choose, field, lacks, missing, move, nearest, orders, put, stems, swap, total } from './logic.ts';

test('stems add up, and the van is free over sixty dollars', () => {
  const bag = put(put({}, 'jowey', 6), 'bishop', 4);
  assert.deepEqual([total(bag).stems, total(bag).flowers, total(bag).van, total(bag).all], [10, 36, 9, 45]);
  assert.equal(total(put(bag, 'cafe', 4)).van, 0);
});
test('you can’t pick more than is standing', () => {
  assert.equal(put({}, 'thomas', 50).thomas, 9);
  assert.deepEqual(put({}, 'star', 1), {});
  assert.deepEqual(put({ jowey: 1 }, 'jowey', -5), {});
  assert.deepEqual(put({}, 'rose', 1), {});
});
test('an empty bag costs nothing and is ten short', () => assert.deepEqual([total({}).all, total({}).short], [0, 10]));
test('our pick is always ten stems we have', () => { for (let i = 0; i < 20; i++) { const b = choose(i); assert.equal(total(b).stems, 10); for (const id in b) assert(field.find((f) => f.id === id)!.left >= b[id]); } });
test('the form names each thing that is missing', () => {
  assert.equal(Object.keys(missing({ name: ' ', street: '', zip: '', day: '', note: '' })).length, 4);
  assert.match(missing({ name: 'a', street: 'b', zip: '90210', day: 'Tuesday', note: '' }).zip!, /further/);
  assert.deepEqual(missing({ name: 'a', street: 'b', zip: '05401', day: 'Tuesday', note: '' }), {});
});
test('an order can’t be cut while a flower is missing, and can once it is swapped', () => {
  const left = Object.fromEntries(field.map((f) => [f.id, f.left])), tom = orders.find((o) => o.no === 206)!;
  assert.deepEqual(lacks(tom, left), ['star']); assert.equal(move(orders, left, 206).orders, orders);
  const to = nearest(tom, 'star', left)!, next = swap(tom, 'star', to); assert.equal(stems(next.bag), stems(tom.bag)); assert.deepEqual(lacks(next, left), []);
  const done = move([next], left, 206); assert.equal(done.orders[0].stage, 1); assert.equal(done.left.thomas, 5); assert.equal(move(done.orders, done.left, 206).left.thomas, 5);
});
test('an empty field has nothing to offer', () => assert.equal(nearest(orders[0], 'cafe', {}), null));
