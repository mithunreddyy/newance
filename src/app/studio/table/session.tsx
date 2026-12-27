'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Line } from '@/stage/line';
import { initial, phoneButton, plan, type Project } from './project';

// Kept only through client navigation. Pictures never enter storage or the share link.
const start = { job: initial, previous: null as Project | null, line: null as Line | null, picture: '', sound: false };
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
