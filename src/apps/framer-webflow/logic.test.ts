import test from 'node:test';
import assert from 'node:assert/strict';
import { add, change, changes, site, stop, swap } from './logic.ts';
test('a change is named, and changing it back leaves nothing to publish', () => { const a = change(site, 3, { out: true }); assert.deepEqual(changes(site, a), ['Pancakes is sold out']); assert.deepEqual(changes(site, change(a, 3, { out: undefined })), []); });
test('a dish with no name or price can’t go out', () => { const a = add(site, 'Cake'); assert.match(stop(a)!, /no name/); assert.match(stop(change(a, 7, { name: 'Scone' }))!, /Scone has no price/); assert.equal(stop(site), null); });
test('a dish taken away is still mentioned', () => assert.deepEqual(changes(site, { ...site, dishes: site.dishes.slice(1) }), ['Marrow on toast is gone']));
test('an empty headline stops it', () => assert.match(stop({ ...site, headline: ' ' })!, /headline/));
test('moving past the end does nothing', () => { assert.deepEqual(swap([1, 2, 3], 2, 1), [1, 2, 3]); assert.deepEqual(swap([1, 2, 3], 0, 1), [2, 1, 3]); });
