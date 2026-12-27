// Eight drawings share one print, a thin strip each. A ribbed film shows one strip under each rib, so sliding it runs the drawings.
export const DRAWINGS = 8;
const TAU = Math.PI * 2, wrap = (v: number) => v - Math.floor(v);

/** How the strips lie. They lean a little, so the film has to slide `cycle` sideways to run through all the drawings. */
export const lean = (pitch: number, cycle: number) => Math.asin(Math.min(1, pitch / cycle));
/** Which drawing the print shows at a point. */
export const strip = (x: number, y: number, pitch: number, cycle: number) => { const a = lean(pitch, cycle); return Math.floor(wrap((y * Math.cos(a) + x * Math.sin(a)) / pitch) * DRAWINGS) % DRAWINGS; };
/** How far through the drawings the film is, from 0 to 1. It is the same under every rib. */
export const phase = (slid: number, cycle: number) => wrap(slid / cycle);
/** The one drawing the film shows. Half a strip of slack keeps a rib from sitting on the line between two. */
export const shown = (slid: number, cycle: number) => Math.floor(phase(slid + cycle / DRAWINGS / 2, cycle) * DRAWINGS) % DRAWINGS;
/** Where a drawing sits in the movement, 0 to 1. */
export const moment = (drawing: number) => (drawing + 0.5) / DRAWINGS;
/** The fastest the film slides on by itself, in pixels a millisecond: sixteen drawings a second. Faster is only a flicker. */
export const fastest = (cycle: number) => (cycle * 16) / DRAWINGS / 1000;

/** How far letter `i` has swollen, 0 to 1. Each one is a little behind the last, and the end leads back into the start. */
export const swell = (at: number, i: number) => 0.5 - 0.5 * Math.cos(TAU * (at - i * 0.17));
/** The dot’s height, 0 to 1. It lands once as the letters swell once. */
export const bounce = (at: number) => Math.abs(Math.sin(Math.PI * at));

/** The film after a push: it slides on, slows down, and turns back softly at either end. */
export function glide(s: { x: number; v: number }, ms: number, lo: number, hi: number) {
  let x = s.x + s.v * ms, v = s.v * Math.exp(-ms / 520);
  if (x < lo || x > hi) { x = Math.min(hi, Math.max(lo, x)); v *= -0.3; }
  return { x, v: Math.abs(v) < 0.01 ? 0 : v };
}
