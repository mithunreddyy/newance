/** Tiles along one side of the icon. */
export const N = 16;
export type Plan = { gap: number[]; weight: number[]; grid: number[]; /** Its gaps and its strokes can’t both survive. */ ask: boolean };

/** Closed gaps, like the eye of an e: empty tiles that can’t reach the edge. */
export function holes(grid: number[]) {
  const seen = new Set<number>();
  let count = 0;
  grid.forEach((full, from) => {
    if (full || seen.has(from)) return;
    const todo = [from];
    let out = false;
    seen.add(from);
    while (todo.length) {
      const at = todo.pop()!, x = at % N, y = Math.floor(at / N);
      for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (X < 0 || Y < 0 || X >= N || Y >= N) { out = true; continue; }
        const to = Y * N + X;
        if (!grid[to] && !seen.has(to)) { seen.add(to); todo.push(to); }
      }
    }
    if (!out) count++;
  });
  return count;
}
const cut = (cover: number[], from: number) => cover.map((c) => (c >= from ? 1 : 0));
/** How far the tiles are from being half full. Higher is sharper. */
export const crisp = (cover: number[]) => cover.reduce((sum, c) => sum + Math.abs(2 * c - 1), 0) / cover.length;

/** `cover` is how much of each tile the letter fills, 0 to 1. A high cut keeps gaps open, a low one keeps strokes thick. */
export function decide(cover: number[]): Plan {
  const gap = cut(cover, 0.62), weight = cut(cover, 0.36), ask = holes(gap) !== holes(weight);
  return { gap, weight, ask, grid: ask ? gap : cut(cover, 0.5) };
}
/** The sharpest of many placements. Between equals, the bigger letter. */
export const sharpest = (tries: { size: number; cover: number[] }[]) =>
  tries.reduce<{ at: number; cover?: number[] }>((best, t) => { const at = crisp(t.cover) + t.size * 0.004; return at > best.at ? { at, cover: t.cover } : best; }, { at: -1 }).cover;
