import type { Loops } from '@/demos/letters';

/** Where a letter has ink along the line at height `y`, as [from, to] pairs. */
export function ink(loops: Loops, y: number): [number, number][] {
  const hits: [number, number][] = [];
  for (const l of loops) for (let k = 0; k + 5 < l.length; k += 4) {
    let px = l[k], py = l[k + 1];
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t, a = u * u, b = 2 * u * t, c = t * t, x = a * l[k] + b * l[k + 2] + c * l[k + 4], q = a * l[k + 1] + b * l[k + 3] + c * l[k + 5];
      if (py <= y !== q <= y) hits.push([px + ((y - py) / (q - py)) * (x - px), q > py ? 1 : -1]);
      px = x; py = q;
    }
  }
  hits.sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  let depth = 0, from = 0;
  for (const [x, way] of hits) { if (!depth) from = x; depth += way; if (!depth && x - from > 1e-6) out.push([from, x]); }
  return out;
}

/** A thin sheet: left, right, back, front, and which one it is from the top. */
export type Sheet = [number, number, number, number, number];
/** Sheets that show one letter from the front and another from the right. Both letters are 1 by 1, and the sheets are centred on 0. */
export function sheets(front: Loops, side: Loops, count: number) {
  const out: Sheet[] = [];
  for (let i = 0; i < count; i++) {
    const y = (i + 0.5) / count, across = ink(side, y);
    for (const [a, b] of ink(front, y)) for (const [c, d] of across) out.push([a - 0.5, b - 0.5, 0.5 - d, 0.5 - c, i]);
  }
  return out;
}

/** How much paper a letter 1 high takes, and where it has to hang from to stay upright. */
export function mass(loops: Loops) {
  let area = 0, across = 0;
  for (let i = 0; i < 80; i++) for (const [a, b] of ink(loops, (i + 0.5) / 80)) { area += (b - a) / 80; across += (b * b - a * a) / 160; }
  return { area, at: across / area };
}
