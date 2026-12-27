import assert from 'node:assert/strict';
import test from 'node:test';
import { CLEAR, TOUCH, drive, home, loner, right, run, tangle, train, turn, wrap } from './logic.ts';

const sheets = [[1340, 680], [1780, 850], [960, 560], [800, 240], [700, 800], [354, 610], [284, 340], [560, 200]];

test('only neighbours touch, and every wheel stays on the sheet', () => {
  for (const [w, h] of sheets) {
    const row = train(w, h);
    assert.ok(row.length >= 4, `${w} by ${h}`);
    row.forEach((c, i) => {
      assert.ok(c.x - c.r > -0.01 && c.y - c.r > -0.01 && c.x + c.r < w + 0.01 && c.y + c.r < h + 0.01, `${w} by ${h}, wheel ${i}`);
      row.slice(i + 1).forEach((d, j) => { const gap = Math.hypot(c.x - d.x, c.y - d.y) - c.r - d.r; if (j) assert.ok(gap >= CLEAR - 0.01); else assert.ok(Math.abs(gap - TOUCH) < 0.01); });
    });
  }
  for (let w = 280; w <= 2400; w += 40) for (let h = 200; h <= 1200; h += 40) assert.ok(train(w, h).length >= 4, `${w} by ${h}`);
  assert.deepEqual(train(0, 0), []);
});

test('turning any wheel moves every edge by the same amount, neighbours the other way', () => {
  const row = train(1340, 680);
  for (const c of row) { const travel = drive(c, 0.5); assert.ok(Math.abs(turn(c, travel) - 0.5) < 1e-9); for (const d of row) assert.ok(Math.abs(Math.abs(turn(d, travel) * d.r) - 0.5 * c.r) < 1e-9); }
  for (let i = 1; i < row.length; i++) assert.ok(turn(row[i], 9) * turn(row[i - 1], 9) < 0);
});

test('it starts with every wheel plainly out of place', () => {
  for (const [w, h] of sheets) { const row = train(w, h), t = tangle(row); for (const c of row) assert.ok(Math.abs(wrap(turn(c, t))) > 0.5, `${w} by ${h}: ${row.map((d) => wrap(turn(d, t)).toFixed(2))}`); }
  assert.equal(tangle([]), 0);
});

test('left alone it runs home and stops there', () => {
  let s = { travel: 700, speed: 0 }, t = 0;
  while (!home(s) && t < 10) { s = run(s, 1 / 240); t += 1 / 240; }
  assert.ok(t > 0.6 && t < 3, `${t}s`);
});

test('the lone wheel touches nothing', () => {
  for (const [w, h] of sheets) { const row = train(w, h), one = loner(row, w, h, Math.min(w, h) * 0.2, () => 1); assert.ok(one, `${w} by ${h}`); for (const c of row) assert.ok(Math.hypot(c.x - one.x, c.y - one.y) - c.r - one.r >= CLEAR - 0.01); }
  assert.equal(loner([], 100, 100, 20, () => 0), undefined);
});

test('a wheel counts as right near home, from either side and after full turns', () => {
  assert.ok(right(0.2) && right(-0.2) && right(Math.PI * 4 + 0.1)); assert.ok(!right(0.5) && !right(Math.PI));
});
