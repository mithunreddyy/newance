// Scraps of a word hang between a lamp and a wall. Each is cut so its shadow lands in place from one spot only.
export type Point = { x: number; y: number };
/** A piece of the word as it should land on the wall. `depth` is how far along from the lamp it hangs: 0 is the lamp, 1 is the wall. */
export type Scrap = { shape: Point[]; depth: number; hot: boolean };
export type Box = { left: number; right: number; top: number; bottom: number };

/** The same word is always cut the same way. */
function dice(word: string) {
  let s = [...word].reduce((n, c) => Math.imul(n, 31) + c.codePointAt(0)! | 0, 97);
  return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/** Columns across the word, each cut once more across its middle. Together they cover the box with no gaps. One is the odd one. */
export function cut(word: string, { left, right, top, bottom }: Box, near = 0.26, far = 0.56): Scrap[] {
  const letters = [...word.trim()].length;
  if (!letters) return [];
  const roll = dice(word), n = Math.max(4, Math.min(11, Math.round(letters * 1.25))), wide = right - left, tall = bottom - top;
  const lean = (i: number) => left + wide * i / n + (i % n ? (roll() - 0.5) * wide / n * 0.5 : 0);
  const edge = Array.from({ length: n + 1 }, (_, i) => [lean(i), lean(i)]);
  const on = (e: number[], y: number): Point => ({ x: e[0] + (e[1] - e[0]) * (y - top) / tall, y });
  const odd = Math.floor(n * 0.6) * 2 + 1;
  return Array.from({ length: n }, (_, i) => {
    const a = edge[i], b = edge[i + 1], mid = top + tall * (0.42 + roll() * 0.2), tip = (roll() - 0.5) * tall * 0.16;
    const l = on(a, mid - tip), r = on(b, mid + tip);
    return [[on(a, top), on(b, top), r, l], [l, r, on(b, bottom), on(a, bottom)]].map((shape, k) => {
      const id = i * 2 + k;
      return { shape, hot: id === odd, depth: id === odd ? far : near + (far - near) * ((id * 5 + i * 3) % 9) / 9 };
    });
  }).flat();
}

/** Where a point of a scrap hangs, so that from `spot` its shadow lands on `p`. */
export const hang = (p: Point, depth: number, spot: Point): Point => ({ x: spot.x + (p.x - spot.x) * depth, y: spot.y + (p.y - spot.y) * depth });
/** Where the shadow of a hanging point lands with the lamp at `lamp`. */
export const cast = (p: Point, depth: number, lamp: Point): Point => ({ x: lamp.x + (p.x - lamp.x) / depth, y: lamp.y + (p.y - lamp.y) / depth });
