'use client';
import { useSyncExternalStore } from 'react';
import type { Evidence } from '@/app/work/studies/logic';
import { original } from './studio/lab/identity';

// Kept only through client navigation. Pictures never enter storage or the share link.
const start = { picture: '', scope: {} as Record<string,string>, topics: [] as string[] };
let state = start;
const listeners = new Set<() => void>();
function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
export const useStudio = () => useSyncExternalStore(subscribe, () => state, () => start);
export function remember(change: Partial<typeof start>) {
  state = { ...state, ...change };
  listeners.forEach(fn => fn());
}
// Per-control subscriptions keep a playing film from repainting the entire studio.
const choices = {
  contact:['','',''], own:'newance',callQuestion:'',callTime:'',design:original, frame:49, flavor:1, flat:false, mono:false, walk:0, width:94, size:2,
  threads:[true,true,false,false], reverse:true, interval:2,
  stops:['Print shop','Flower market','Museum'], closed:false, sky:0, charted:[] as string[],
  letter:0, evidence:'verified' as Evidence, tray:false, paid:78, held:false,
};
const current = {...choices};
export function useChoice<K extends keyof typeof choices>(key:K) {
  const value = useSyncExternalStore(subscribe,()=>current[key],()=>choices[key]);
  return [value,(next:typeof choices[K])=>{
    if (current[key]===next) return;
    current[key]=next;
    listeners.forEach(fn=>fn());
  }] as const;
}
