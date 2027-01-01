/** Runs `step` from 0 to 1 over `ms`, slow at both ends. With reduced motion it goes straight to 1. Answers with a way to stop it. */
export function glide(ms: number, step: (k: number) => void) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { step(1); return () => {}; }
  let id = 0, from = 0;
  const tick = (t: number) => {
    from ||= t;
    const k = Math.min(1, (t - from) / ms);
    step(k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
    if (k < 1) id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}
