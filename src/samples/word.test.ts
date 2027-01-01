import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fold, given, opening, span, unfold } from './word.ts';
import { letters, type Font } from './type.ts';

const font: Font = JSON.parse(readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));

test('only a word of their own counts as theirs', () => {
  assert.deepEqual(['newance', ' newance ', '', '  ', 'Marigold'].map(given), ['', '', '', '', 'Marigold']);
  assert.equal(opening(' Marigold '), 'It’s called Marigold.');
  assert.equal(opening(''), '');
});

test('the field leaves room for every letter we have', () => {
  for (const c of Object.keys(font)) assert.ok(span(c.repeat(10)) * 1000 >= letters(c.repeat(10), font).reduce((t, l) => t + l.w, 0) * 0.97, c);
});

test('a poster link brings back the same word and the same star', () => {
  assert.deepEqual(unfold('#' + fold('Tea & Co', 'website')), { word: 'Tea & Co', star: 'website' });
  assert.deepEqual(unfold(fold('漢é+', '')), { word: '漢é+', star: '' });
});

test('a broken link opens nothing, and a strange one is made safe', () => {
  assert.equal(unfold(''), null);
  assert.equal(unfold('#main'), null);
  assert.equal(unfold('#word=%20%20'), null);
  assert.deepEqual(unfold('#word=abcdefghijklmnop&star=nothing'), { word: 'abcdefghij', star: '' });
});
