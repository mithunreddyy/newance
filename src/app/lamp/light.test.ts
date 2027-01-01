import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cast, cut, hang } from './light.ts';

const box = { left: 100, right: 900, top: 100, bottom: 300 }, spot = { x: 420, y: 500 };

test('from the spot every shadow lands where it was cut', () => {
  for (const { shape, depth } of cut('newance', box)) for (const p of shape) {
    const s = cast(hang(p, depth, spot), depth, spot);
    assert.ok(Math.hypot(s.x - p.x, s.y - p.y) < 1e-6);
  }
});

test('from anywhere else the scraps part, because they hang at different depths', () => {
  const lamp = { x: 760, y: 500 };
  const moved = cut('newance', box).map(({ shape, depth }) => Math.round(cast(hang(shape[0], depth, spot), depth, lamp).x - shape[0].x));
  assert.ok(new Set(moved).size > 4);
  assert.ok(moved.every((x) => x < 0), 'a shadow moves away from the lamp');
});

test('no part of the word is lost, and one scrap is the odd one', () => {
  for (const word of ['a', 'newance', 'Mithun & co', '12345678901234']) {
    const all = cut(word, box);
    const area = all.reduce((t, { shape }) => t + Math.abs(shape.reduce((s, p, i) => { const q = shape[(i + 1) % shape.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2, 0);
    assert.ok(Math.abs(area - 800 * 200) < 1);
    assert.equal(all.filter((s) => s.hot).length, 1);
    assert.deepEqual(all, cut(word, box));
  }
});

test('nothing to cut', () => { assert.deepEqual(cut('', box), []); assert.deepEqual(cut('   ', box), []); });
