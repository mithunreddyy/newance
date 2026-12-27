import test from 'node:test';
import assert from 'node:assert/strict';
import { join, settled, show, start } from './logic.ts';

test('changes to different things are both kept', () => {
  assert.deepEqual(join(start, [{ ...start, day: 'Fri' }, { ...start, count: 3 }]), { order: { ...start, day: 'Fri', count: 3 }, clashes: [] });
});
test('two different changes to one thing go to a person, and neither is lost', () => {
  const sides: [typeof start, typeof start] = [{ ...start, day: 'Fri', count: 3 }, { ...start, day: 'Sat' }];
  const { order, clashes } = join(start, sides);
  assert.deepEqual(clashes, ['day']);
  assert.deepEqual(settled(order, clashes, sides), [{ ...start, day: 'Fri', count: 3 }, { ...start, day: 'Sat', count: 3 }]);
});
test('the same change made twice is no clash', () => {
  const both = { ...start, count: 5 };
  assert.deepEqual(join(start, [both, both]), { order: both, clashes: [] });
});
test('an emptied note is a change like any other', () => {
  const { order } = join(start, [{ ...start, note: '' }, start]);
  assert.equal(order.note, '');
  assert.equal(show('note', order), 'No note');
});
