import test from 'node:test';
import assert from 'node:assert/strict';
import { droop, habit, order, say, sill, start, thirsty, until, water, ahead, list } from './logic.ts';
test('only one plant is thirsty on the first day, and watering settles it', () => { assert.deepEqual(thirsty(sill, start).map((p) => p.name), ['Gordon']); assert.equal(thirsty(water(sill, 1, start), start).length, 0); });
test('the one that has waited longest for its kind comes first', () => assert.equal(order(sill, start + 2)[0].name, 'Gordon'));
test('watering twice in a day counts once', () => { const a = water(water(sill, 1, start), 1, start); assert.equal(a[0].log.length, 4); });
test('it notices a habit that isn’t the plan', () => { assert.equal(habit(sill[0]), null); assert.equal(habit({ ...sill[0], log: [30, 26, 20] }), 5); assert.equal(habit(sill[2]), null); });
test('a plant droops as it waits and stands up after', () => { assert.equal(droop(sill[2], start), 0); assert(droop(sill[0], start + 3) > droop(sill[0], start)); assert.equal(until(water(sill, 1, 33)[0], 33), 3); });
test('it says how long in words', () => { assert.equal(say(sill[0], start), 'Waiting since yesterday'); assert.equal(say(sill[3], start), 'Fine until tomorrow'); });
test('no plants is a fine state', () => assert.deepEqual(thirsty([], 1), []));
test('the days ahead start with whoever is late, and an empty sill has none', () => {
  const week = ahead(sill, 30, 7); assert.deepEqual(week[0].who, [1]); assert.deepEqual(week[1].who, [4]); assert.deepEqual(week[3].who, [1, 3]);
  assert.equal(list(sill, 30, 7).every((d) => d.who.length > 0), true); assert.deepEqual(list([], 30, 7), []);
});
