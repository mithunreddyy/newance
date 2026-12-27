import { capital, ends, outline, type Font, type Loops } from '@/demos/letters';
import data from './letters.json';

const font = data as Font, n = (v: number) => +v.toFixed(1);
const path = (loops: Loops, x = 0, y = 0) => loops.map((l) => { let d = `M${n(l[0] + x)} ${n(l[1] + y)}`; for (let k = 2; k < l.length; k += 4) d += `Q${n(l[k] + x)} ${n(l[k + 1] + y)} ${n(l[k + 2] + x)} ${n(l[k + 3] + y)}`; return `${d}Z`; }).join('');

/** A capital that fills a box. */
export const block = (ch: string, w: number, h: number) => path(capital(font, ch, w, h, Math.min(w, h * 1.4) * 0.3).loops);

/** Small letters on one line, as wide as `w`. Answers with the path and how tall it came out. */
export function line(word: string, w: number) {
  const space = 62, all = [...word].map((ch) => { const o = outline(font[ch], 1, 2), xs = o.map((l) => l.filter((_, k) => !(k % 2))); return { o, box: ends(xs) }; });
  const wide = all.reduce((t, { box }) => t + box[1] - box[0] + space, -space), k = w / wide, ys = all.flatMap(({ o }) => o.map((l) => l.filter((_, i) => i % 2))), [low, high] = ends(ys);
  let x = 0;
  const d = all.map(({ o, box }) => { const at = x - box[0]; x += box[1] - box[0] + space; return path(o.map((l) => l.map((v, i) => (i % 2 ? (high - v) * k : (v + at) * k)))); });
  return { d, h: (high - low) * k };
}
