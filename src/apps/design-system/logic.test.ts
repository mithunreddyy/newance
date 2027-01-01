import test from 'node:test';
import assert from 'node:assert/strict';
import { asText, contrast, css, find, on, rules, sound, tokens } from './logic.ts';
test('a pale colour is darkened until it can be read', () => { const t = asText('#ffd84d'); assert(t.steps > 0); assert(contrast(t.colour, '#fbf8f1') >= 4.5); assert.equal(asText('#21392f').steps, 0); });
test('text on the brand colour always reads', () => { for (const c of ['#ffd84d', '#8a2f1d', '#777777', '#000000', '#ffffff']) assert(contrast(c, on(c)) >= 4.5, c); });
test('a control is never too small to touch', () => assert.equal(tokens({ ...rules, room: .7 })['control-height'], '44px'));
test('an exception is written down, and nothing else is', () => { assert.match(css(rules, { button: { corner: 99 } }), /\.button \{\n {2}--corner: 99px/); assert.doesNotMatch(css(rules, { button: {} }), /exception/); });
test('search finds by name, shelf or nothing at all', () => { assert.equal(find('soup').length, 1); assert.equal(find('').length, 4); assert.equal(find('zzz').length, 0); });
test('a half typed colour is not a colour', () => assert.deepEqual([sound('#ff'), sound('#ff00aa')], [false, true]));
