import assert from 'node:assert/strict';
import test from 'node:test';
import * as L from './logic.ts';

const sum = (a: number[]) => a.reduce((p, q) => p + q, 0), mix = (a: number, b: number, t: number) => a + (b - a) * t;
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
/** Pulls part `i`, held at `at`, by `d`. */
function run(c: L.Chain, i: number, at: number, d: number, n = 20, most = 0.52) {
  const g = L.grip(c, i, at, d, most)!, l = L.reach(c, g, most), a = c.e[g.edge], f = c.e[g.far];
  for (let k = 1; k <= n * 6; k++) L.step(c, 1 / 360, { [g.far]: f, [g.edge]: mix(a, L.soft(a, d, l), k / n / 6) });
  return { g, l, a, moved: c.e[g.edge] - a };
}
/** Lets it swing until it stops, and says how long that took. */
function wait(c: L.Chain) { let t = 0; while (!L.calm(c) && t < 1440) { L.step(c, 1 / 360); t++; } return t / 360; }

test('sizes fill the room and none reaches zero', () => {
  const s = L.share([9, -9, 0], 300); near(sum(s), 300); assert.ok(s.every((v) => v > 0)); assert.deepEqual(L.share([], 300), []);
});

test('the held edge stays under the hand, and the row stays full', () => {
  const c = L.chain([0, 0, 0, 0, 0], 1000); assert.equal(run(c, 2, 590, 80).g.edge, 3);
  near(c.e[3], 680); near(c.e[2], 400); near(sum(L.parts(c)), 1000); assert.ok(L.parts(c)[3] < 200);
});

test('letting go settles, keeps the pulled size, and shares the rest', () => {
  const c = L.chain([0, 0.4, -0.2, 0, 0.1], 1000), was = [...c.rest]; L.release(c, run(c, 2, 1e6, 90).g);
  const want = c.rest[2], s = wait(c); assert.ok(s < 1.6, `settled in ${s}s`);
  near(L.parts(c)[2], want, 0.6); near(c.rest[0], was[0]); near(c.rest[3] / c.rest[4], was[3] / was[4]);
});

test('every letter answers the hand, even after the others were squeezed', () => {
  const fresh = () => L.chain([0.1, 0.75, -0.35, -0.35, 0.95, 0.1, -0.25], 1257);
  const pulled = (...moves: [number, number][]) => () => { const c = fresh(); for (const [i, d] of moves) { L.release(c, run(c, i, 1e6, d).g); wait(c); L.settle(c); } return c; };
  for (const make of [fresh, pulled([4, 88]), pulled([4, 1e5], [1, 1e5])]) for (let i = 0; i < 7; i++) {
    let grows = make().rest[i] > 0.52 * 1257 - 30; // already as wide as it may be
    const c = make(), g = L.roomy(c, i, 0.52)!, [lo, hi] = L.reach(c, g, 0.52); assert.ok(grows || (g.edge > g.far ? hi - c.e[g.edge] : c.e[g.edge] - lo) > 30, `keys can’t widen part ${i}`);
    for (const half of [0.25, 0.75]) for (const d of [-60, 60]) {
      const m = make(), w = L.parts(m)[i], r = run(m, i, m.e[i] + w * half, d), far = d > 0 ? r.l[1] - r.a : r.a - r.l[0];
      if (far > 60 + (r.l[1] - r.l[0]) * 0.12) near(r.moved, d); else assert.ok(Math.abs(r.moved) <= far + 1e-6 && Math.abs(r.moved) >= Math.min(60, far) * 0.6, `part ${i} moved ${r.moved} of ${far}`);
      grows ||= L.parts(m)[i] > w + 30;
    }
    assert.ok(grows, `part ${i} can’t grow`);
  }
});

test('a pull far past the end squeezes the others and stops', () => {
  for (const d of [1e5, -1e5]) for (const i of [0, 2, 4]) for (const at of [-1e6, 1e6]) { const c = L.chain([0, 0.8, -0.5, 0, 0.1], 1000); run(c, i, at, d, 4); const w = L.parts(c); assert.ok(w.every((v) => v > 10), w.join()); near(sum(w), 1000); }
});

test('one part alone has no edge to pull', () => assert.equal(L.grip(L.chain([0], 100), 0, 50, 1, 0.5), undefined));

test('resistance starts at the end of the reach, never where you took hold', () => {
  near(L.soft(50, 20, [0, 100]), 70); near(L.soft(96, -30, [0, 100]), 66); near(L.soft(99, 1e-4, [0, 100]) - 99, 1e-4, 1e-8);
  for (const y of [0, 3, 50, 99, 100]) for (const d of [-1e4, -5, 0, 5, 1e4]) { const v = L.soft(y, d, [0, 100]); assert.ok(v >= 0 && v <= 100); }
});
