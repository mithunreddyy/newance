import { useLayoutEffect, useRef } from 'react';

/** When a choice removes the control that made it: name the one that takes over by its id, and it gets keyboard focus once it is drawn. */
export function useNext() {
  const id = useRef('');
  useLayoutEffect(() => {
    if (!id.current) return;
    document.getElementById(id.current)?.focus({ preventScroll: true });
    id.current = '';
  });
  return (to: string) => { id.current = to; };
}
