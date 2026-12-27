import type { KeyboardEvent, PointerEvent } from 'react';

/** Follows one finger from press to release, or until the touch is taken away. A second finger is ignored. */
export function drag(e: PointerEvent<HTMLElement>, move: (dx: number, dy: number) => void, end: () => void) {
  if (e.button || !e.isPrimary) return;
  const el = e.currentTarget, id = e.pointerId, { clientX: x, clientY: y } = e, off = new AbortController();
  const on = (type: string, run: (n: globalThis.PointerEvent) => void) => el.addEventListener(type, (n) => { if ((n as globalThis.PointerEvent).pointerId === id) run(n as globalThis.PointerEvent); }, { signal: off.signal });
  const stop = () => { off.abort(); end(); };
  el.setPointerCapture(id);
  on('pointermove', (n) => move(n.clientX - x, n.clientY - y));
  on('pointerup', stop); on('pointercancel', stop); on('lostpointercapture', stop);
}

/** The direction of an arrow key, so anything that can be dragged can also be moved from the keyboard. */
export function arrow(e: KeyboardEvent): [number, number] | undefined {
  const to = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
  if (to) e.preventDefault();
  return to;
}
