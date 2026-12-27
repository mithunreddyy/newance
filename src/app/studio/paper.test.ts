import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { capital, type Font } from '../../demos/letters.ts';
import { ink, mass, sheets, type Sheet } from './paper.ts';

const font: Font = JSON.parse(readFileSync(new URL('./letters.json', import.meta.url), 'utf8'));
const cut = (c: string) => capital(font, c, 1, 1, 0.24).loops;
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);
/** The length of a set of stretches, counting any that repeat once. */
const length = (rows: Sheet[], a: 0 | 2) => [...new Map(rows.map((r) => [r[a].toFixed(7), r[a + 1] - r[a]])).values()].reduce((t, v) => t + v, 0);

test('ink finds both sides of a ring, one stroke of an L, and nothing past the end', () => {
  assert.equal(ink(cut('O'), 0.5).length, 2);
  assert.equal(ink(cut('L'), 0.3).length, 1);
  assert.deepEqual(ink(cut('O'), 2), []);
  assert.deepEqual(ink([], 0.5), []);
});

test('from the front the sheets are exactly OLD, and from the side exactly NEW', () => {
  for (const [f, s] of ['ON', 'LE', 'DW']) {
    const front = cut(f), side = cut(s), all = sheets(front, side, 48);
    for (let i = 0; i < 48; i++) {
      const row = all.filter((r) => r[4] === i), long = (l: typeof front) => ink(l, (i + 0.5) / 48).reduce((t, [a, b]) => t + b - a, 0);
      assert.ok(row.length, `${f}${s} has no sheet at ${i}`);
      close(length(row, 0), long(front)); close(length(row, 2), long(side));
    }
  }
});

test('an even letter hangs from its middle, and an L from nearer its upright', () => {
  assert.ok(Math.abs(mass(cut('O')).at - 0.5) < 0.02);
  assert.ok(mass(cut('L')).at < 0.45);
});
