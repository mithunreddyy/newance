import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { capital, outline, type Font } from './letters.ts';

const font = (name: string) => JSON.parse(readFileSync(new URL(`./${name}/letters.json`, import.meta.url), 'utf8')) as Font;
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);

test('every capital fills its space exactly, from very wide to very tall', () => {
  const f = font('pull');
  for (const ch in f) for (const [w, h] of [[600, 60], [40, 500], [100, 100], [14, 30]]) {
    const q = capital(f, ch, w, h, 24).loops.flat(), x = q.filter((_, i) => i % 2 === 0), y = q.filter((_, i) => i % 2);
    near(Math.min(...x), 0); near(Math.max(...x), w); near(Math.min(...y), 0); near(Math.max(...y), h); assert.ok(q.every(Number.isFinite));
  }
});

test('strokes keep their weight when a letter is stretched', () => {
  const f = font('pull');
  for (const w of [110, 160, 200]) near(capital(f, 'H', w, 180, 24).across, 24, 1);
  for (const w of [240, 400, 500]) near(capital(f, 'H', w, 180, 60).across, 60, 3);
  for (const h of [120, 180, 260]) near(capital(f, 'E', 160, h, 24).down, 21.6, 2.4);
  assert.equal(capital(f, 'H', 600, 180, 24).wx, 0, 'past here the font has no thinner weight');
});

test('every letter has whole curves at every weight', () => {
  for (const name of ['pull', 'slit', 'wheels']) { const f = font(name); for (const ch in f) for (const t of [0, 0.5, 1.7, 3]) for (const l of outline(f[ch], 0.4, t)) { assert.equal((l.length - 2) % 4, 0); assert.ok(l.every(Number.isFinite)); } }
});
