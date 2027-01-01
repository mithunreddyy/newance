import test from 'node:test';
import assert from 'node:assert/strict';
import { bill, blocked, clock, day, find, gap, lunch, place, slots, waiting } from './logic.ts';
test('the day starts without a clash', () => { for (const j of day) if (j.at !== null) assert.equal(blocked(day, j.id, j.who, j.at), null, String(j.id)); });
test('a job can’t overlap, run past five or run through lunch', () => {
  assert.match(blocked(day, 318, 1, 2)!, /Theo has/); assert.match(blocked(day, 319, 2, slots - 1)!, /past five/); assert.match(blocked(day, 318, 2, lunch)!, /lunch/);
  assert.equal(place(day, 318, 1, 2), day);
});
test('the first gap really is free, and a full day has none', () => {
  const g = gap(day, 317)!; assert.equal(blocked(day, 317, g.who, g.at), null);
  const full = [0, 1, 2].flatMap((who) => [[0, 8], [9, 7]].map(([at, half], i) => ({ ...day[0], id: who * 10 + i, who, at, half })));
  assert.equal(gap([...full, { ...day[7], id: 99 }], 99), null);
});
test('the bill adds the fork only when they say yes', () => { const j = day.find((x) => x.id === 315)!; assert.equal(bill({ ...j, yes: true }).all - bill(j).all, 85); });
test('one owner is waiting, until they answer', () => { assert.equal(waiting(day)!.id, 315); assert.equal(waiting(day.map((j) => (j.id === 315 ? { ...j, yes: false } : j))), undefined); });
test('search and times', () => { assert.equal(find(day, 'puncture').length, 2); assert.equal(find(day, '  ').length, 0); assert.deepEqual([clock(0), clock(7), clock(9)], ['9 am', '12.30 pm', '1.30 pm']); });
