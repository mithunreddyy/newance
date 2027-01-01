import assert from 'node:assert/strict';
import { test } from 'node:test';
import { boards, excerpt, eye, note, round, scale } from './boards.ts';

test('from the front every board fills its own place', () => {
  for (const [, , , , z] of boards) assert.ok(Math.abs(scale(z) * eye / (eye - z) - 1) < 1e-9);
  for (const [i, a] of boards.entries()) for (const b of boards.slice(i + 1))
    assert.ok(a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1], 'two boards overlap');
});

test('each answer brings you nearer, in any order, and spaces are not an answer', () => {
  const none = round(['', '', '']), one = round(['', 'x', '']), two = round(['x', '', 'x']);
  assert.ok(none < one && one < two && two < 0);
  assert.equal(round(['x', 'y', 'z']), 0);
  assert.equal(round([' ', '\n', '']), none);
});

test('a long answer is cut between words on the boards and kept whole in the note', () => {
  const long = 'People order lamps we do not have and then we spend the evening writing to say sorry';
  assert.ok(excerpt(long).endsWith('…') && long.startsWith(excerpt(long).slice(0, -1)));
  assert.equal([...excerpt('a'.repeat(300))].length, 73);
  assert.equal(note(['What?', 'Who?'], [long, '']), `What?\n${long}`);
  assert.equal(note(['What?'], ['']), '');
});
