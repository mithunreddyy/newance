import test from 'node:test';
import assert from 'node:assert/strict';
import { advice, first, inks, lines, onto, partners, reads, small, type Ink } from './logic.ts';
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
