export type Point = [number, number];
/** A finished line: its path, with the top left corner at 0, and its size. */
export type Line = { d: string; w: number; h: number };

/** How far the pen travelled. */
export const travelled = (p: Point[]) => p.reduce((sum, q, i) => (i ? sum + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
/** A smooth path through the points. */
export const curve = (p: Point[]) => {
  if (!p.length) return '';
  let d = `M${p[0].map((v) => v.toFixed(1)).join(' ')}`;
  for (let i = 1; i < p.length - 1; i++) d += `Q${[...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2].map((v) => v.toFixed(1)).join(' ')}`;
  return d + `L${p[p.length - 1].map((v) => v.toFixed(1)).join(' ')}`;
};
/** Takes the shake out of a hand, then moves the line to the corner. */
export function finish(p: Point[]): Line {
  for (let n = 0; n < 3; n++) p = p.map((q, i) => (i && i < p.length - 1 ? [(p[i - 1][0] + q[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + q[1] * 2 + p[i + 1][1]) / 4] : q));
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x = Math.min(...xs), y = Math.min(...ys);
  return { d: curve(p.map(([a, b]) => [a - x, b - y])), w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}
/** Our own line, on a sheet 1000 wide and `tall` high. */
export const ours = (tall: number): Point[] => Array.from({ length: 90 }, (_, i) => {
  const t = i / 89, a = t * Math.PI * 4.1;
  return [170 + t * 660 + Math.sin(a) * 150, tall / 2 - Math.cos(a) * tall * 0.3 * (1 - 0.35 * t)];
});
