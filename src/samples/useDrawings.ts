'use client';
import { useEffect, useState } from 'react';

let loaded: typeof import('./Drawing') | undefined;
/** The drawings, fetched once they are wanted. An ordinary update, with no lazy boundary: on a slow screen React can leave one of those half done, and then links on the page wait for it. */
export function useDrawings(wanted: boolean) {
  const [made, set] = useState<typeof loaded>(undefined);
  useEffect(() => {
    if (!wanted) return;
    let gone = false;
    const show = (m: NonNullable<typeof loaded>) => { loaded = m; if (!gone) set(m); };
    if (loaded) show(loaded); else import('./Drawing').then(show, () => {});
    return () => { gone = true; };
  }, [wanted]);
  return made;
}

/** The word, once the typing pauses. The field itself answers each key at once. */
export function useSettled(word: string) {
  const [settled, set] = useState(word);
  useEffect(() => { const t = setTimeout(() => set(word), 90); return () => clearTimeout(t); }, [word]);
  return settled;
}
