/** A letter: its size, how far across it hangs from (0 to 1), its weight, and the length of its wire. */
export type Leaf = { w: number; h: number; at: number; weight: number; wire: number };
/** Letters by number, two to a beam. A beam can hang from a beam. */
export type Tree = number | [Tree, Tree];
type Box = [left: number, top: number, right: number, bottom: number];
export type Spot = { x: number; y: number; w: number; h: number };
export type Wire = { from: [number, number]; to: [number, number]; /** Where a beam is held. A wire has none. */ held?: [number, number]; /** The letter on the end of a wire. */ letter?: number };
/** `level` is where the beam would balance, 0 to 1. `off` is how far from balance it is now. */
export type Beam = { level: number; off: number };
type Part = { letter?: number; id?: number; ends?: [Part, Part]; weight: number; left: number; right: number; drop: number; down: number; wire: number; w: number; h: number; at: number; boxes: Box[] };

/**
 * Hangs a tree of letters so that none of them touch. `pivot` can hold a beam somewhere other than where it balances, and `tilt` gives its angle.
 * With `under`, a beam drops below the letter beside it, for a tall screen.
 */
export function hang(tree: Tree, leaf: (i: number) => Leaf, gap: number, rise: number, under: boolean, pivot: (id: number, level: number) => number = (_, level) => level, tilt: (id: number) => number = () => 0) {
  const beams: Beam[] = [], letters: Spot[] = [], lines: Wire[] = [];
  let ids = 0;
  const weigh = (n: Tree): Part => {
    if (typeof n === 'number') { const l = leaf(n), left = -l.w * l.at; return { ...l, letter: n, left, right: left + l.w, drop: 0, down: l.wire + l.h, boxes: [[left, l.wire, left + l.w, l.wire + l.h], [-1, 0, 1, l.wire]] }; }
    const id = ids++, a = weigh(n[0]), b = weigh(n[1]);
    const drop = (me: Part, other: Part) => (me.ends ? (under && !other.ends ? other.down + rise : rise * (under ? 1 : 1.6)) : 0);
    a.drop = drop(a, b); b.drop = drop(b, a);
    for (const p of [a, b]) if (p.drop) p.boxes.push([-1, -p.drop, 1, 0]); // its own wire has to clear what it passes
    let apart = gap * 2.4;
    for (const p of a.boxes) for (const q of b.boxes) if (p[1] + a.drop < q[3] + b.drop + rise / 2 && q[1] + b.drop < p[3] + a.drop + rise / 2) apart = Math.max(apart, p[2] - q[0] + gap);
    const weight = a.weight + b.weight, level = b.weight / weight, at = pivot(id, level), left = -apart * at, right = apart + left;
    beams[id] = { level, off: (b.weight * (1 - at) - a.weight * at) / weight };
    const moved = (p: Part, x: number) => p.boxes.map(([l, t, r, d]): Box => [l + x, t + p.drop, r + x, d + p.drop]), boxes: Box[] = [...moved(a, left), ...moved(b, right), [left, 0, right, 1]];
    return { id, ends: [a, b], weight, left, right, drop: 0, down: Math.max(...boxes.map((r) => r[3])), wire: 0, w: 0, h: 0, at: 0, boxes };
  };
  const place = (p: Part, x: number, y: number) => {
    if (!p.ends) { lines.push({ from: [x, y], to: [x, y + p.wire], letter: p.letter }); letters[p.letter!] = { x: x + p.left, y: y + p.wire, w: p.w, h: p.h }; return; }
    const turn = tilt(p.id!), c = Math.cos(turn), s = Math.sin(turn), ends = [p.left, p.right].map((d): [number, number] => [x + d * c, y + d * s]);
    lines.push({ from: ends[0], to: ends[1], held: [x, y] });
    p.ends.forEach((end, i) => { const [ex, ey] = ends[i]; if (end.drop) lines.push({ from: [ex, ey], to: [ex, ey + end.drop] }); place(end, ex, ey + end.drop); });
  };
  const top = weigh(tree); place(top, 0, 0);
  return { letters, lines, beams, left: Math.min(...top.boxes.map((r) => r[0])), right: Math.max(...top.boxes.map((r) => r[2])), down: top.down };
}
export type Hung = ReturnType<typeof hang>;
