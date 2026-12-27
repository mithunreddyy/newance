// A line of letters between two walls. When one takes more room, the others give it up.

/** `e` are the edges, `v` their speeds, `rest` the sizes the parts want to be. */
export type Chain = { e: number[]; v: number[]; rest: number[]; room: number };
/** One edge of part `i`, and the edge across from it. */
export type Grip = { i: number; edge: number; far: number };
/** Edges held in place for a moment. */
export type Pins = Record<number, number>;

/** Sizes that always add up to `room`. Each part is e to the power of its own number, so none can reach zero. */
export function share(s: number[], room: number) {
  const most = Math.max(...s), e = s.map((v) => Math.exp(v - most)), all = e.reduce((a, b) => a + b, 0);
  return e.map((v) => (v / all) * room);
}
export function chain(s: number[], room: number): Chain {
  const c: Chain = { e: [], v: Array<number>(s.length + 1).fill(0), rest: share(s, room), room };
  settle(c); return c;
}
/** Puts every edge where it wants to be. */
export function settle(c: Chain) { let t = 0; c.e = [0, ...c.rest.map((r) => (t += r))]; c.v.fill(0); }
export const parts = (c: Chain) => c.rest.map((_, i) => c.e[i + 1] - c.e[i]);
export const least = (c: Chain) => (c.room / c.rest.length) * 0.2;

/** Moves the edges on by `dt`. A part pulls back when stretched and pushes back when squeezed, harder the further it goes. */
export function step(c: Chain, dt: number, pins: Pins = {}, stiff = 300, rub = 11) {
  const n = c.rest.length, k = (stiff * c.room) / n, min = least(c) * 0.6, pull = c.rest.map((r, i) => Math.log(Math.max(min * 0.5, c.e[i + 1] - c.e[i]) / r) * k);
  for (let i = 1; i < n; i++) {
    if (i in pins) { c.v[i] = (pins[i] - c.e[i]) / dt; c.e[i] = pins[i]; }
    else { c.v[i] += (pull[i] - pull[i - 1] - rub * c.v[i]) * dt; c.e[i] += c.v[i] * dt; }
  }
  for (let i = 1; i < n; i++) if (!(i in pins) && c.e[i] < c.e[i - 1] + min) { c.e[i] = c.e[i - 1] + min; c.v[i] = Math.max(0, c.v[i]); }
  for (let i = n - 1; i > 0; i--) if (!(i in pins) && c.e[i] > c.e[i + 1] - min) { c.e[i] = c.e[i + 1] - min; c.v[i] = Math.min(0, c.v[i]); }
}

/** The edges of part `i` that can move (a wall can’t), nearest to `at` first. */
export function grips(c: Chain, i: number, at: number): Grip[] {
  const out: Grip[] = [];
  if (i < c.rest.length - 1) out.push({ i, edge: i + 1, far: i });
  if (i > 0) out.push({ i, edge: i, far: i + 1 });
  return out.sort((a, b) => Math.abs(c.e[a.edge] - at) - Math.abs(c.e[b.edge] - at));
}
/** How far an edge may go: the part keeps some size, takes no more than `most`, and the others keep theirs. Where it is now always counts. */
export function reach(c: Chain, g: Grip, most: number): [number, number] {
  const m = least(c), f = c.e[g.far], y = c.e[g.edge];
  const [a, b] = g.edge > g.far ? [f + m, Math.min(f + most * c.room, c.room - m * (c.rest.length - g.edge))] : [Math.max(f - most * c.room, m * g.edge), f - m];
  return [Math.min(a, y), Math.max(b, y)];
}
const travel = (c: Chain, g: Grip, dir: number, most: number) => { const [a, b] = reach(c, g, most), y = c.e[g.edge]; return dir > 0 ? b - y : y - a; };
/** The edge a pull takes hold of: the nearest one, unless it is stuck that way and the other isn’t. */
export function grip(c: Chain, i: number, at: number, dir: number, most: number): Grip | undefined {
  const [a, b] = grips(c, i, at);
  if (!b) return a;
  const t = travel(c, a, dir, most);
  return t < least(c) * 0.5 && travel(c, b, dir, most) > t ? b : a;
}
/** The edge with the most room to make part `i` bigger. */
export const roomy = (c: Chain, i: number, most: number): Grip | undefined => grips(c, i, 0).sort((a, b) => travel(c, b, b.edge > b.far ? 1 : -1, most) - travel(c, a, a.edge > a.far ? 1 : -1, most))[0];
/** Moves `d` from `y`. Follows the hand exactly, then gives less and less near the end of its reach. */
export function soft(y: number, d: number, [lo, hi]: [number, number]) {
  const far = d > 0 ? hi - y : y - lo, z = Math.min((hi - lo) * 0.12, far), q = Math.abs(d);
  if (far < 0.01) return y;
  return y + Math.sign(d) * (q <= far - z ? q : far - z * Math.exp(-(q - far + z) / z));
}
/** Lets go: the held part keeps the size it was given, and the others settle into what is left. */
export function release(c: Chain, g: Grip) {
  const a = Math.min(g.edge, g.far), fit = (from: number, to: number, room: number) => { const t = c.rest.slice(from, to).reduce((p, q) => p + q, 0); for (let i = from; i < to; i++) c.rest[i] *= room / t; };
  fit(0, a, c.e[a]); c.rest[a] = c.e[a + 1] - c.e[a]; fit(a + 1, c.rest.length, c.room - c.e[a + 1]);
}
export const calm = (c: Chain) => { const w = parts(c); return c.v.every((v) => Math.abs(v) < 3) && w.every((x, i) => Math.abs(x - c.rest[i]) < 0.4); };
export function refit(c: Chain, room: number) { const k = room / c.room; c.e = c.e.map((v) => v * k); c.rest = c.rest.map((v) => v * k); c.room = room; }

/** Where the words break, by the shape of the sheet. */
export const lines = (w: number, h: number) => (w / h > 2.4 ? ['PULL ONE', 'THEY ALL MOVE'] : w / h > 0.95 ? ['PULL ONE', 'THEY ALL', 'MOVE'] : ['PULL', 'ONE', 'THEY', 'ALL', 'MOVE']);
