import type { Loops } from '@/demos/letters';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ease = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);

/** Adds a letter to a path. `x` and `y` place each point of the outline. */
export function trace(path: Path2D, loops: Loops, x: (v: number) => number, y: (v: number) => number) {
  for (const l of loops) {
    path.moveTo(x(l[0]), y(l[1]));
    for (let k = 2; k < l.length; k += 4) path.quadraticCurveTo(x(l[k]), y(l[k + 1]), x(l[k + 2]), y(l[k + 3]));
    path.closePath();
  }
}

/** Runs `lay` with the size of `box` now, and again whenever it changes. */
export function sized(box: HTMLElement, lay: (w: number, h: number, dpr: number) => void) {
  let was = '';
  const go = () => { const w = box.clientWidth, h = box.clientHeight, d = Math.min(2, devicePixelRatio || 1), now = `${w} ${h} ${d}`; if (w && h && now !== was) { was = now; lay(w, h, d); } };
  const watch = new ResizeObserver(() => requestAnimationFrame(go));
  go(); watch.observe(box);
  return () => watch.disconnect();
}

/** Calls `show` once, when most of `box` is on screen. */
export function once(box: HTMLElement, show: () => void) {
  const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { watch.disconnect(); show(); } }, { threshold: 0.6 });
  watch.observe(box);
  return () => watch.disconnect();
}

export type Spring = { x: number; v: number };
/** Moves a spring towards `to`, the same way at any frame rate. Says whether it is still moving, and ends exactly there. */
export function spring(s: Spring, to: number, pull: number, drag: number, d: number, near = 1e-4) {
  for (let n = Math.ceil(d / 0.008), h = d / n; n--;) { s.v += ((to - s.x) * pull - s.v * drag) * h; s.x += s.v * h; }
  if (Math.abs(to - s.x) > near || Math.abs(s.v) > near * 10) return true;
  s.x = to; s.v = 0; return false;
}

/** Runs `step` each frame, with the seconds since the last one, for as long as it says there is more to do. */
export function frames(step: (d: number) => boolean) {
  let id = 0, was = 0;
  const go = (t: number) => { const d = was ? Math.min(0.032, Math.max(0.001, (t - was) / 1000)) : 1 / 60; was = t; if (step(d)) id = requestAnimationFrame(go); else id = was = 0; };
  return { wake: () => { if (!id) id = requestAnimationFrame(go); }, stop: () => { cancelAnimationFrame(id); id = was = 0; } };
}
