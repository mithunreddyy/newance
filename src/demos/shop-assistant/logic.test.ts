import assert from 'node:assert/strict';
import test from 'node:test';
import { answer, items } from './logic.ts';

const text = (q: string, list = items) => { const r = answer(q, list); return r.kind === 'answer' ? `${r.text} ${r.from}` : r.kind === 'person' ? r.reason : r.kind; };
test('stock, price and size come from the list', () => {
  assert.match(text('Is the brass lamp back yet?'), /we have 6.*\$90.*line 1/); assert.match(text('How much are two lamps?'), /2 cost \$180/);
  assert.match(text('How tall is the stool?'), /45 cm/); assert.match(text('Do you have three stools?'), /only 1 left/); assert.match(text('Any bowls left?'), /sold out/);
});
test('a change to the list changes the answer', () => assert.match(text('Is the brass lamp back yet?', items.map((i) => ({ ...i, stock: 0 }))), /sold out/));
test('the shop rules are quoted with their line', () => { assert.match(text('Are you open on Sunday?'), /10 to 6.*Shop rules, line 3/); assert.match(text('Can I return the lamp?'), /30 days/); });
test('damage, a person and unknown words go to a person', () => {
  assert.equal(text('My bowl arrived chipped. Can I send it back?'), 'damage'); assert.equal(text('Can I speak to a person?'), 'person');
  assert.equal(text('Is the lamp dimmable?'), 'unknown'); assert.equal(text('Do you deliver to Canada?'), 'unknown'); assert.equal(text('lamp or bowl?'), 'unknown'); assert.equal(text('constructor'), 'unknown');
});
test('the unknown word is given back as it was typed', () => { const r = answer('Do you deliver to Canada?'); assert.deepEqual(r.kind === 'person' && r.about, ['Canada']); });
test('empty input and an empty list', () => { assert.equal(text('  ?! '), 'empty'); assert.equal(text('Is the lamp back?', []), 'unknown'); });
test('today qualifies stock questions as well as opening hours', () => {
  assert.match(text('Do you have any lamps left today?'), /we have 6/);
  assert.match(text('Any bowls today?'), /sold out/);
  assert.match(text('Are you open today?'), /10 to 6/);
});
