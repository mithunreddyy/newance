// Letters as outlines instead of text, so they can be stretched, cut and turned. Taken from Bricolage Grotesque.

/** Closed curves: a start point, then a control point and an end point for each piece. */
export type Loops = number[][];
/** One letter at two widths (75 and 100) and four weights (200, 400, 600 and 800). Every version has the same points. */
export type Glyph = Loops[][];
export type Font = Record<string, Glyph>;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const keep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** One axis of a letter, across (0) or down (1), at `width` 0 to 1 and `weight` 0 to 3. */
export function axis(glyph: Glyph, width: number, weight: number, which: 0 | 1): Loops {
  const i = Math.min(2, Math.floor(weight)), t = weight - i;
  return glyph[0][0].map((_, l) => {
    const a = glyph[0][i][l], b = glyph[0][i + 1][l], c = glyph[1][i][l], d = glyph[1][i + 1][l], out: number[] = [];
    for (let k = which; k < a.length; k += 2) out.push(mix(mix(a[k], b[k], t), mix(c[k], d[k], t), width));
    return out;
  });
}

export function ends(lines: Loops): [number, number] {
  let a = Infinity, b = -Infinity;
  for (const line of lines) for (const v of line) { if (v < a) a = v; if (v > b) b = v; }
  return [a, b];
}

/** The whole outline in font units, with y going up. */
export function outline(glyph: Glyph, width: number, weight: number): Loops {
  const X = axis(glyph, width, weight, 0), Y = axis(glyph, width, weight, 1);
  return X.map((xs, l) => xs.flatMap((x, k) => [x, Y[l][k]]));
}

const solve = (of: (weight: number) => number, want: number) => {
  let a = 0, b = 3;
  if (of(0) >= want) return 0; // thinner than the font goes, the parts of a letter come apart
  if (of(3) <= want) return 3;
  for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (of(m) < want) a = m; else b = m; }
  return (a + b) / 2;
};
/** How thick an upright and a bar are, read from the H. */
const upright = (h: Glyph, width: number, weight: number) => { const [a, b] = ends([axis(h, width, weight, 0)[0]]); return b - a; };
const bar = (h: Glyph, width: number, weight: number) => Math.min(...axis(h, width, weight, 1).map((l) => { const [a, b] = ends([l]); return b - a; }));

/** A capital that fills w by h exactly, with strokes near `stroke` whatever its shape. Across and down take their own weight. */
export function capital(font: Font, ch: string, w: number, h: number, stroke: number) {
  const g = font[ch], H = font.H, long = (d: number) => { const [a, b] = ends(axis(g, d, 1, 0)); return b - a; };
  const width = keep(((w / h) * 660 - long(0)) / (long(1) - long(0)), 0, 1);
  const kx = (t: number) => { const [a, b] = ends(axis(g, width, t, 0)); return w / (b - a); }, ky = (t: number) => { const [a, b] = ends(axis(g, width, t, 1)); return h / (b - a); };
  const wx = solve((t) => upright(H, width, t) * kx(t), Math.min(stroke, w * (ch === 'M' ? 0.17 : ch === 'N' ? 0.21 : 0.31)));
  const wy = solve((t) => bar(H, width, t) * ky(t), Math.min(stroke * 0.9, h * 0.2));
  const X = axis(g, width, wx, 0), Y = axis(g, width, wy, 1), [left] = ends(X), [, top] = ends(Y), sx = kx(wx), sy = ky(wy);
  return { loops: X.map((xs, l) => xs.flatMap((x, k) => [(x - left) * sx, (top - Y[l][k]) * sy])), wx, wy, across: upright(H, width, wx) * sx, down: bar(H, width, wy) * sy };
}
