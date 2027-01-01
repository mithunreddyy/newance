import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gears, grains, inside, flat, letters, line, lines, route, tallest, train, tumble, worth, type Ball, type Font } from './type.ts';

const font: Font = JSON.parse(readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));

test('every letter is kept, and one outside the alphabet is marked for a person', () => {
  const set = letters('né w漢', font);
  assert.deepEqual(set.map((l) => l.ch), ['n', 'é', ' ', 'w', '漢']);
  assert.deepEqual(set.map((l) => l.known), [true, true, true, true, false]);
  assert.ok(set[4].loops.length, 'it still has a shape');
  assert.equal(letters('constructor', font).length, 11);
  assert.deepEqual(letters('', font), []);
});

test('a word fits its space, whatever its length', () => {
  for (const word of ['i', 'newance', 'WWWWWWWWWW', 'Åg']) {
    const l = line(letters(word, font), 800, 300, 500, 250);
    assert.ok(l.left >= 99 && l.right <= 901 && l.top >= 99 && l.foot <= 401, word);
  }
});

test('grains land in the strokes and never in the hole of an o', () => {
  const o = letters('o', font)[0], shape = flat(o.loops), cx = (o.box[0] + o.box[2]) / 2, cy = (o.box[1] + o.box[3]) / 2;
  assert.ok(!inside(shape, cx, cy));
  assert.ok(grains(o, 30).length > 60 && grains(o, 30).every(([x, y]) => inside(shape, x, y)));
});

test('the tallest letter makes the point, and the first wins a tie', () => {
  assert.equal(tallest(letters('newance', font)), 2);
  assert.equal(tallest(letters('zoo z', font)), 0);
  assert.deepEqual(['a', 'Z', 'é', '7', '&'].map(worth), [1, 26, 5, 7, 0]);
});

test('a finger goes nowhere for one letter, and keys it can’t find are skipped', () => {
  assert.equal(route('a', 'QWERTY').cm, 0);
  assert.equal(route('', 'QWERTY').cm, 0);
  assert.equal(route('aaa', 'QWERTY').cm, 0);
  assert.equal(route('q漢p', 'QWERTY').stops.length, 2);
  assert.equal(route('qp', 'QWERTY').cm, 17);
  for (const b of ['QWERTY', 'AZERTY', 'A to Z'] as const) assert.equal(route('abcdefghijklmnopqrstuvwxyz0123456789', b).stops.length, 36, b);
});

test('each cog meets the next, a tooth in a gap, and turns the other way', () => {
  const all = gears(letters('newance', font), 0.66);
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1], b = all[i], at = Math.atan2(b.y - a.y, b.x - a.x);
    assert.ok(Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - a.r - b.r) < 1e-9);
    assert.ok(a.way * b.way < 0);
    for (const turn of [0, 0.7, 4]) {
      const tooth = (at - a.start - a.way * turn) / (2 * Math.PI / a.teeth), gap = (at + Math.PI - b.start - b.way * turn) / (2 * Math.PI / b.teeth), sum = tooth + gap;
      assert.ok(Math.abs(sum - Math.floor(sum) - 0.5) < 1e-6, `${i} ${sum}`);
    }
  }
});

test('cogs that don’t drive each other never touch', () => {
  for (const word of ['newance', 'WiWiWiWiWi', 'iWWi', 'a', 'llMMll']) {
    const all = train(letters(word, font), 1);
    assert.equal(all.length, word.length);
    for (const [i, a] of all.entries()) for (const b of all.slice(i + 2)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r + 1.6, word);
  }
});

test('a long word takes two lines only where that makes it bigger, and stays in its space', () => {
  const tall = lines(letters('newance', font), 540, 560, 300, 300), wide = lines(letters('newance', font), 1100, 400, 600, 300);
  assert.equal(new Set(tall.base).size, 2);
  assert.equal(new Set(wide.base).size, 1);
  assert.ok(tall.left >= 29 && tall.right <= 571 && tall.base[0] - 660 * tall.s > 15 && tall.base[6] + 150 * tall.s < 585);
});

test('the letters in the phone come to rest inside it, without sharing a place', () => {
  const balls: Ball[] = Array.from({ length: 10 }, (_, i) => ({ x: 60 + i * 13, y: 30 + i * 9, r: 34 + i % 3 * 6, vx: 0, vy: 0, turn: 0 }));
  let fast = 9;
  for (let i = 0; i < 700; i++) fast = tumble(balls, 300, 520, 0.4);
  assert.ok(fast < 0.6, `${fast}`);
  for (const [i, b] of balls.entries()) {
    assert.ok(b.x >= b.r - 0.01 && b.x <= 300 - b.r + 0.01 && b.y >= b.r - 0.01 && b.y <= 520 - b.r + 0.01);
    for (const c of balls.slice(i + 1)) assert.ok(Math.hypot(b.x - c.x, b.y - c.y) > (b.r + c.r) * 0.95);
  }
});
