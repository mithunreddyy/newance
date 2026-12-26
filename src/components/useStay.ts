import { useLayoutEffect, useRef } from 'react';

/** When a choice removes its own button, moves keyboard focus to the control that replaced it. */
export function useStay<T extends HTMLElement>(state: unknown) {
  const box = useRef<T>(null);
  const last = useRef(state);
  useLayoutEffect(() => {
    if (last.current === state) return;
    last.current = state;
    if (document.activeElement !== document.body) return;
    (box.current?.querySelector<HTMLElement>('[data-now] button') ?? box.current?.querySelector('button'))?.focus({ preventScroll: true });
  }, [state]);
  return box;
}
