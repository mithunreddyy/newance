'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Line } from '@/stage/line';
import type { Evidence } from '@/app/work/studies/logic';
import { original } from '../lab/identity';
import type { Plate, Print } from '@/app/editions/model';
import { initial, phoneButton, plan, type Project } from './project';

// Kept only through client navigation. Pictures never enter storage or the share link.
const start = { job: initial, previous: null as Project | null, line: null as Line | null, picture: '', sound: false,
  active: null as Plate | null, editions: {} as Partial<Record<Plate,Print>>, enclosure:null as Print|null,
  scope: {} as Record<string,string>, topics: [] as string[] };
let state = start;
const listeners = new Set<() => void>();
function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
export const useStudio = () => useSyncExternalStore(subscribe, () => state, () => start);
export function remember(change: Partial<typeof start>) {
  state = { ...state, ...change };
  listeners.forEach(fn => fn());
}
export function changeJob(change: Partial<Project>) {
  remember({ previous: state.job, job: { ...state.job, ...change } });
}
export function Signature({ width = 60 }: { width?: number }) {
  const { line } = useStudio();
  return line && <svg aria-hidden="true" width={width} height={width * 0.55} viewBox={`-1 -1 ${line.w + 2} ${line.h + 2}`} style={{ overflow: 'visible', verticalAlign: 'middle' }}>
    <path d={line.d} stroke="currentColor" strokeWidth={width / 20} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>;
}

// Check the unsqueezed label with the same font and dimensions as the phone preview.
export function usePlan(job: Project) {
  const [width, setWidth] = useState(0);
  const result = plan(job, width);
  useEffect(() => {
    let active = true;
    document.fonts.ready.then(() => {
      if (!active) return;
      const pen = document.createElement('canvas').getContext('2d')!;
      pen.font = '600 ' + job.size * phoneButton.scale + 'px ' + getComputedStyle(document.body).fontFamily;
      setWidth(pen.measureText(result.action).width);
    });
    return () => { active = false; };
  }, [job.size, result.action]);
  return result;
}

// Per-control subscriptions keep a playing film from repainting the entire studio.
const choices = {
  contact:['','',''], own:'newance',callQuestion:'',callTime:'',design:original, stamp:false, frame:49, flavor:1, flat:false, mono:false, walk:0, width:94, size:2,
  threads:[true,true,false,false], reverse:true, stock:initial.stock, interval:2,
  gallery:-1, paper:0, offset:0, spacing:-2, coverage:100, depth:true, format:0,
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
