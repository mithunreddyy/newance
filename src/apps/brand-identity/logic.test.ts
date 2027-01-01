import test from 'node:test';
import assert from 'node:assert/strict';
import { advice, first, inks, lines, onto, partners, reads, small, type Ink, book, off, swims } from './logic.ts';
test('a ground that hides the type changes the type', () => {
  assert.equal(onto(first, 'Foam').type !== 'Foam', true);
  assert.equal(onto(first, 'Night').type, 'Foam');
});
test('every colour has at least one partner that reads', () => { for (const k of Object.keys(inks) as Ink[]) { assert(partners(k).length, k); assert(partners(k).every((p) => reads(k, p))); } });
test('titles break between words, and long words are kept whole in pieces', () => {
  assert.deepEqual(lines('First light swim', 8), ['First', 'light', 'swim']);
  assert.equal(lines('Supercalifragilistic', 9).join(''), 'Supercalifragilistic');
  assert.deepEqual(lines('   ', 8), []);
});
test('cold water gets a warning', () => { assert.match(advice(3), /Two/); assert.match(advice(18), /long/); });
test('the mark drops its detail when it is tiny', () => assert.deepEqual([small(24), small(80)], [true, false]));
test('a place can be booked and given back, and a full swim takes nobody', () => {
  const one = book(swims, 1, 'Nell Hart'); assert.equal(one[0].who.length, 10); assert.deepEqual(book(one, 1, 'Nell Hart')[0].who, swims[0].who);
  const full = [{ ...swims[1], room: 4 }]; assert.deepEqual(book(full, 2, 'Nell Hart'), full); assert.deepEqual(book([], 1, 'Nell Hart'), []);
});
test('the river is closed under eight degrees', () => assert.deepEqual([7.5, 8].map(off), [true, false]));
