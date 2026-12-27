// Wheels that touch. Turning one turns them all, each the other way from the one before it.
export type Wheel = { x: number; y: number; r: number; way: 1 | -1 };

const SIZES = [0.86, 0.6, 1.16, 0.7, 1.02, 0.56, 0.92, 0.66, 1.1, 0.74], SIDE = [0.7, 0.12, 0.62, 0.05, 0.9, 0.3, 0.95, 0.1, 0.55, 0.9];
/** The gap you can see between two wheels that touch, and the least room between two that don't. */
export const TOUCH = 3, CLEAR = 10;
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** A row of touching wheels from one end of the sheet to the other, along its longer side. */
export function train(w: number, h: number): Wheel[] {
  if (w <= 0 || h <= 0) return [];
  const long = Math.max(w, h), short = Math.min(w, h), n = Math.max(4, Math.min(SIZES.length, Math.round(2.2 + (long / short) * 2.1)));
  const lay = (scale: number, sway: number): Wheel[] => {
    const row: Wheel[] = [];
    for (let i = 0; i < n; i++) {
      const r = Math.min(SIZES[i] * scale, short / 2), was = row[i - 1], y = r + (short - 2 * r) * (0.5 + (SIDE[i] - 0.5) * sway);
      if (!was) { row.push({ x: r, y, r, way: 1 }); continue; }
      const reach = r + was.r + TOUCH, dy = Math.max(-reach * 0.86, Math.min(reach * 0.86, y - was.y));
      row.push({ x: was.x + Math.sqrt(reach * reach - dy * dy), y: was.y + dy, r, way: i % 2 ? -1 : 1 });
    }
    return row;
  };
  for (let sway = 1; sway >= 0; sway -= 0.05) {
    let a = 0, b = long;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2, row = lay(m, sway); if (Math.max(...row.map((c) => c.x + c.r)) > long) b = m; else a = m; }
    const row = lay(a, sway);
    if (row.every((c, i) => row.every((d, j) => j < i + 2 || far(c, d) >= c.r + d.r + CLEAR))) return w >= h ? row : row.map((c) => ({ ...c, x: c.y, y: c.x }));
  }
  return [];
}

/** How far each wheel has turned when the edges have moved by `travel`. At 0 every wheel is home. */
export const turn = (c: Wheel, travel: number) => (c.way * travel) / c.r;
/** The travel that turning wheel `c` by `angle` gives to all of them. */
export const drive = (c: Wheel, angle: number) => c.way * angle * c.r;
/** The same angle, between half a turn back and half a turn on. */
export const wrap = (a: number) => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;

/** A travel that leaves every wheel clearly turned out of place. */
export function tangle(row: Wheel[]) {
  if (!row.length) return 0;
  const mean = row.reduce((t, c) => t + c.r, 0) / row.length;
  let best = 0, most = -1;
  for (let t = mean; t < mean * 5; t += mean * 0.04) { const least = Math.min(...row.map((c) => Math.abs(wrap(turn(c, t))))); if (least > most + 0.02) { most = least; best = t; } }
  return best;
}

/** One more wheel that touches nothing: the biggest that fits, up to `most`, where `good` says there is something to see. */
export function loner(row: Wheel[], w: number, h: number, most: number, good: (x: number, y: number, r: number) => number): Wheel | undefined {
  let best: Wheel | undefined, top = 0;
  const step = Math.max(4, Math.min(w, h) / 60);
  for (let y = step; y < h; y += step) for (let x = step; x < w; x += step) {
    const r = Math.min(most, x, y, w - x, h - y, ...row.map((c) => Math.hypot(c.x - x, c.y - y) - c.r - CLEAR));
    if (r < most * 0.4) continue;
    const score = r * good(x, y, r);
    if (score > top) { top = score; best = { x, y, r, way: 1 }; }
  }
  return best;
}

export type Run = { travel: number; speed: number };
/** Left alone, the train runs home. */
export function run(s: Run, dt: number): Run {
  const speed = s.speed + (-s.travel * 20 - s.speed * 6.6) * dt;
  return { travel: s.travel + speed * dt, speed };
}
export const home = (s: Run) => Math.abs(s.travel) < 0.4 && Math.abs(s.speed) < 4;
/** Close enough to count as put right. */
export const NEAR = 0.24;
export const right = (angle: number) => Math.abs(wrap(angle)) <= NEAR;
