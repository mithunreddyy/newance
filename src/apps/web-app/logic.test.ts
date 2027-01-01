import test from 'node:test';
import assert from 'node:assert/strict';
import { answer, ask, bill, collect, day, did, find, finish, finds, tick } from './logic.ts';
const get = (all: typeof day, id: number) => all.find((j) => j.id === id)!;
test('a bike goes from the stand to its owner', () => {
  let all = tick(tick(day, 312, 2), 312, 3); assert.equal(did(get(all, 312)), 4);
  all = finish(all, 312); assert.equal(get(all, 312).stage, 'ready'); assert.equal(get(collect(all, 312), 312).stage, 'gone');
});
test('nobody can finish early, or work on a bike while its owner is being asked', () => {
  assert.equal(get(finish(day, 312), 312).stage, 'working'); assert.equal(did(get(tick(day, 315, 1), 315)), 1); assert.equal(get(collect(day, 312), 312).stage, 'working');
});
test('a yes goes on the bill and a no does not', () => {
  const was = bill(get(day, 312)).all, asked = ask(day, 312, finds[1]);
  assert.equal(bill(get(asked, 312)).all, was); assert.equal(bill(get(answer(asked, 312, true), 312)).all, was + 42); assert.equal(bill(get(answer(asked, 312, false), 312)).all, was); assert.equal(get(answer(asked, 312, false), 312).stage, 'working');
});
test('search finds a name, a bike or a number, and nothing is lost', () => { assert.equal(find(day, 'town').length, 2); assert.equal(find(day, '317')[0].owner, 'Lewis Price'); assert.equal(find(day, ' ').length, day.length); assert.equal(find([], 'x').length, 0); });
