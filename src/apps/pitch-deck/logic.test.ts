import test from 'node:test';
import assert from 'node:assert/strict';
import { day, enough, split, step, heard, questions } from './logic.ts';
test('no battery covers none of the evening', () => { assert.equal(day(0).covered, 0); assert(day(0).wasted > 0); });
test('a bigger battery never covers less, and never makes power', () => {
  let was = 0; for (let s = 0; s <= 600; s += 20) { const d = day(s); assert(d.covered >= was && d.covered <= 1); was = d.covered; for (const h of d.hours) { assert(h.held >= 0 && h.held <= s); assert.equal(Math.round(h.s + h.out + h.grid - h.into - h.lost), h.u); } }
});
test('past a point, size stops helping', () => { const s = enough(); assert(s > 0 && s < 600); assert(day(600).covered - day(s).covered < 0.002); });
test('asking for too little shows the gap', () => { assert(split({ raise: 1, build: 1.2, test: .3 }).people < 0); assert.equal(split({ raise: 1, build: 1.2, test: .3 }).months, 0); });
test('slides stop at both ends', () => assert.deepEqual([step(0, -1, 6), step(5, 1, 6), step(2, 1, 6)], [0, 5, 3]));
test('a question changes only the number it asks about', () => {
  const was = { raise: 2.4, build: 1.1, test: .4 }, next = heard(questions[0], 200, was); assert.deepEqual(next, { size: 200, ask: { ...was, raise: 1.6 } });
  assert(split(next.ask).people < split(was).people); assert.deepEqual(heard(questions[2], 200, was), { size: 200, ask: was });
});
