import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findBerths } from './logic.ts';

test('the first adjacent group wins, even if a previous cabin has enough scattered spaces', () => {
  const found = findBerths(3,[{day:'Today',cabins:['.X..','X...']}]);
  assert.equal(found?.index,1);
  assert.equal(found?.first,1);
  assert.equal(findBerths(4)?.day,'Tomorrow');
});

test('a party too large for a cabin or an empty timetable needs review', () => {
  assert.equal(findBerths(5),null);
  assert.equal(findBerths(2,[]),null);
  assert.equal(findBerths(0),null);
  assert.equal(findBerths(1.5),null);
});
