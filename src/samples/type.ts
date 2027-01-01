// What the twelve samples know about a word: its outlines, and sums made from them. Nothing here touches the page.
/** Each loop is a start point, then a control point and an end point for each curve, in thousandths of the type size. y goes up. */
export type Font = Record<string, [number, number[][]]>;
export type Letter = { ch: string; known: boolean; w: number; loops: number[][]; box: [number, number, number, number] };
export type Point = [number, number];

const missing = [60, 0, 300, 0, 540, 0, 540, 330, 540, 660, 300, 660, 60, 660, 60, 330, 60, 0];
/** Every letter of the word, in order. One we can't draw is kept as an empty box, and says so. */
export function letters(word: string, font: Font): Letter[] {
  return [...word.normalize('NFC')].map((ch) => {
    const found = Object.hasOwn(font, ch) ? font[ch] : undefined, space = /\s/.test(ch), loops = found?.[1] ?? (space ? [] : [missing]), w = found?.[0] ?? (space ? 260 : 600);
    const xs = loops.flatMap((l) => l.filter((_, i) => !(i % 2))), ys = loops.flatMap((l) => l.filter((_, i) => i % 2));
    return { ch, known: !!found || space, w, loops, box: loops.length ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] : [0, 0, w, 0] };
  });
}

const n = (v: number) => Math.round(v * 10) / 10;
export const path = (loops: number[][], sx: number, sy: number, x: number, y: number) => loops.map((l) => {
  let d = `M${n(x + l[0] * sx)} ${n(y - l[1] * sy)}`;
  for (let k = 2; k < l.length; k += 4) d += `Q${n(x + l[k] * sx)} ${n(y - l[k + 1] * sy)} ${n(x + l[k + 2] * sx)} ${n(y - l[k + 3] * sy)}`;
  return d + 'Z';
}).join('');
/** One letter, as big as it goes inside a box round cx, cy. `stretch` fills the box both ways. */
export function fit(l: Letter, w: number, h: number, cx: number, cy: number, stretch = false) {
  const bw = l.box[2] - l.box[0] || 1, bh = l.box[3] - l.box[1] || 1, s = Math.min(w / bw, h / bh), sx = stretch ? w / bw : s, sy = stretch ? h / bh : s;
  return path(l.loops, sx, sy, cx - (l.box[0] + bw / 2) * sx, cy + (l.box[1] + bh / 2) * sy);
}
/** The word on one line, as big as it goes inside w by h, round cx, cy. */
export function line(set: Letter[], w: number, h: number, cx: number, cy: number) {
  const tight = 14, long = set.reduce((t, l) => t + l.w - tight, 0) || 1, low = Math.min(0, ...set.map((l) => l.box[1])), high = Math.max(540, ...set.map((l) => l.box[3]));
  const s = Math.min(w / long, h / (high - low)), y = cy + (high + low) / 2 * s;
  let x = cx - long * s / 2;
  return { s, y, top: y - high * s, foot: y - low * s, left: x, right: x + long * s, at: set.map((l) => { const was = x; x += (l.w - tight) * s; return was; }) };
}

/** The word on one line, or on two where that makes it a good deal bigger. Each letter has its own x and baseline. */
export function lines(set: Letter[], w: number, h: number, cx: number, cy: number) {
  const one = line(set, w, h, cx, cy), same = { ...one, base: set.map(() => one.y) };
  let cut = 0, best = Infinity;
  for (let i = 2; i <= set.length - 2; i++) { const [a, b] = [set.slice(0, i), set.slice(i)].map((p) => p.reduce((t, l) => t + l.w, 0)), long = Math.max(a, b) * (set[i].ch === ' ' || set[i - 1].ch === ' ' ? 0.6 : 1); if (long < best) { best = long; cut = i; } }
  if (!cut) return same;
  const a = line(set.slice(0, cut), w, h * 0.47, cx, cy - h * 0.265), b = line(set.slice(cut), w, h * 0.47, cx, cy + h * 0.265), s = Math.min(a.s, b.s);
  if (s < one.s * 1.3) return same;
  const put = (l: typeof a) => ({ at: l.at.map((x) => cx + (x - cx) * s / l.s), left: cx + (l.left - cx) * s / l.s, right: cx + (l.right - cx) * s / l.s }), up = put(a), low = put(b), gap = s * 800;
  return { s, y: cy + 270 * s + gap / 2, top: a.top, foot: b.foot, left: Math.min(up.left, low.left), right: Math.max(up.right, low.right), at: [...up.at, ...low.at], base: set.map((_, i) => cy + 270 * s + (i < cut ? -gap : gap) / 2) };
}

/** Corners along each loop, close enough together to test points against. */
export const flat = (loops: number[][], steps = 5): Point[][] => loops.map((l) => {
  const out: Point[] = [[l[0], l[1]]];
  for (let k = 2; k < l.length; k += 4) {
    const [ax, ay] = out[out.length - 1];
    for (let i = 1; i <= steps; i++) { const t = i / steps, u = 1 - t; out.push([u * u * ax + 2 * u * t * l[k] + t * t * l[k + 2], u * u * ay + 2 * u * t * l[k + 1] + t * t * l[k + 3]]); }
  }
  return out;
});
export function inside(shape: Point[][], x: number, y: number) {
  let turns = 0;
  for (const p of shape) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[j], [bx, by] = p[i];
    if ((ay <= y) !== (by <= y) && x < ax + (y - ay) / (by - ay) * (bx - ax)) turns += by > ay ? 1 : -1;
  }
  return turns !== 0;
}
/** Evenly spaced points inside a letter, `gap` apart. */
export function grains(l: Letter, gap: number): Point[] {
  const shape = flat(l.loops), out: Point[] = [];
  for (let y = l.box[1] + gap / 2; y < l.box[3]; y += gap) for (let x = l.box[0] + gap / 2; x < l.box[2]; x += gap) if (inside(shape, x, y)) out.push([x, y]);
  return out;
}
/** The same number from 0 to 1 every time for the same place. */
export const chance = (a: number, b = 0) => { let t = Math.imul(a * 73 + b * 1579 + 11, 0x6d2b79f5); t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/** A is 1 and Z is 26. A digit is itself. Anything else has no number and stays at 0. */
export function worth(ch: string) {
  const c = ch.normalize('NFD')[0].toUpperCase();
  return /[A-Z]/.test(c) ? c.charCodeAt(0) - 64 : /\d/.test(c) ? +c : 0;
}
/** The one bar that makes the point: the first of the tallest. */
export const tallest = (set: Letter[]) => set.reduce((best, l, i) => (worth(l.ch) > worth(set[best].ch) ? i : best), 0);

const rows = { QWERTY: ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], AZERTY: ['1234567890', 'AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN'], 'A to Z': ['1234567890', 'ABCDEFGHIJ', 'KLMNOPQRS', 'TUVWXYZ'] };
export type Board = keyof typeof rows;
export const keys = (board: Board) => rows[board].flatMap((row, y) => [...row].map((ch, i) => ({ ch, x: i + [0, 0.45, 0.7, 1.2][y], y })));
/** The keys a word presses, and how far one finger goes between them. A key is 1.9 cm from the next. */
export function route(word: string, board: Board) {
  const all = keys(board), stops = [...word].flatMap((c) => all.find((k) => k.ch === c.normalize('NFD')[0].toUpperCase()) ?? []);
  return { stops, cm: Math.round(stops.reduce((t, s, i) => t + (i ? Math.hypot(s.x - stops[i - 1].x, s.y - stops[i - 1].y) : 0), 0) * 1.9) };
}

export type Cog = { x: number; y: number; r: number; teeth: number; start: number; way: number };
/** A chain of cogs, each meshed with the one before. A wider letter gets more teeth, so it turns more slowly. */
export function gears(set: Letter[], lean: number): Cog[] {
  const out: Cog[] = [];
  set.forEach((l, i) => {
    const teeth = Math.round(9 + l.w / 75), r = teeth / 2, was = out[i - 1];
    if (!was) { out.push({ x: 0, y: 0, r, teeth, start: 0, way: 1 }); return; }
    const a = (i % 2 ? -1 : 1) * lean, half = Math.PI / teeth;
    out.push({ x: was.x + Math.cos(a) * (was.r + r), y: was.y + Math.sin(a) * (was.r + r), r, teeth, way: -was.way * was.teeth / teeth, start: -(was.start - a) * was.teeth / teeth + a + Math.PI + half });
  });
  return out;
}

/** The steepest zigzag, up to `most`, in which no cog touches one it doesn't drive. */
export function train(set: Letter[], most: number): Cog[] {
  for (let lean = most; lean > 0; lean -= 0.04) {
    const all = gears(set, lean);
    if (all.every((a, i) => all.slice(i + 2).every((b) => Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r + 1.9))) return all;
  }
  return gears(set, 0);
}

export type Ball = { x: number; y: number; r: number; vx: number; vy: number; turn: number };
/** Moves the balls on by one sixtieth of a second in a box of w by h. Answers with how fast the fastest is going. */
export function tumble(balls: Ball[], w: number, h: number, tilt: number) {
  const gx = Math.sin(tilt) * 0.55, gy = Math.cos(tilt) * 0.55;
  for (const b of balls) { b.vx = (b.vx + gx) * 0.985; b.vy = (b.vy + gy) * 0.985; b.x += b.vx; b.y += b.vy; }
  const was = balls.map((b) => [b.x - b.vx, b.y - b.vy]);
  for (let pass = 0; pass < 10; pass++) {
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], b = balls[j], dx = b.x - a.x || 0.01 * (i - j), dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, over = a.r + b.r - d;
      if (over > 0) { const k = over / d / 2; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; }
    }
    for (const b of balls) { b.x = Math.min(w - b.r, Math.max(b.r, b.x)); b.y = Math.min(h - b.r, Math.max(b.r, b.y)); }
  }
  let most = 0;
  balls.forEach((b, i) => { b.vx = (b.x - was[i][0]) * 0.97; b.vy = (b.y - was[i][1]) * 0.97; b.turn += (b.vx * Math.cos(tilt) - b.vy * Math.sin(tilt)) / b.r; most = Math.max(most, Math.hypot(b.vx, b.vy)); });
  return most;
}
