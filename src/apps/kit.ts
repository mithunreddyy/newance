'use client';
import { useState } from 'react';

/** State that can be taken back, one step at a time. */
export function useUndo<T>(start: T | (() => T)) {
  const [past, log] = useState<T[]>(() => [typeof start === 'function' ? (start as () => T)() : start]), now = past[past.length - 1];
  return {
    now, can: past.length > 1,
    set: (next: T | ((was: T) => T)) => log((p) => { const was = p[p.length - 1], to = typeof next === 'function' ? (next as (was: T) => T)(was) : next; return to === was ? p : [...p.slice(-40), to]; }),
    undo: () => log((p) => (p.length > 1 ? p.slice(0, -1) : p)),
  };
}
export const money = (n: number) => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
export function save(text: string, name: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a');
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
