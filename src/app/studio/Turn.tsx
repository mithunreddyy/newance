'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { capital, type Font } from '@/demos/letters';
import { calm, frames, spring } from '@/scenes/canvas';
import font from './letters.json';
import { Wall } from './Wall';
import css from './Turn.module.css';

// The two halves share one outline so even at the hinge the strokes line up.
function half(letter: string, bottom: boolean, fresh: boolean) {
  const { loops } = capital(font as Font, letter, 100, 128, 22);
  const d = loops.map(l => 'M' + l.slice(0,2).join(' ') + 'Q' + l.slice(2).join(' ') + 'Z').join('');
  return <span className={bottom ? css.bottom : css.top} data-new={fresh || undefined}>
    <svg viewBox={bottom ? '-12 64 124 76' : '-12 -12 124 76'} preserveAspectRatio="none"><path d={d} fill="currentColor" /></svg>
  </span>;
}

const faces = ['ON','LE','DW'].map(([old,next]) => <>
  {half(next,false,true)}
  {half(old,true,false)}
  <span className={css.leaf}>{half(old,false,false)}{half(next,true,true)}</span>
</>);

export function Turn() {
  const board = useRef<HTMLDivElement>(null);
  const [fresh, set] = useState(false);
  const turn = useRef<(target: number, first?: number) => void>(() => {});
  const drag = useRef<{id: number; x: number; y: number; from: number; index: number; starts: number[]} | null>(null);

  useEffect(() => {
    const el = board.current!;
    const cards = [...el.querySelectorAll<HTMLElement>('.' + css.leaf)];
    const angles = cards.map(() => ({ x: 0, v: 0 }));
    let target = 0, first = 0, touched = false, started = 0;
    const paint = () => angles.forEach(({x}, i) => {
      // Pick the visible face explicitly. WebKit can composite the reversed SVG through the front.
      cards[i].toggleAttribute('data-back', x >= .5);
      cards[i].style.transform = 'rotateX(' + (-180 * x) + 'deg)';
    });
    const run = frames(dt => {
      // A throttled tab can skip most of the spring. Settle on the requested face.
      if (performance.now() - started > 850) {
        angles.forEach(a => { a.x = target; a.v = 0; });
        paint();
        return false;
      }
      let moving = false;
      angles.forEach((a,i) => {
        const distance = Math.abs(i - first);
        moving = spring(a, target, 220 - distance * 64, 24 - distance * 4, dt) || moving;
      });
      paint();
      return moving;
    });
    turn.current = (value, index = value ? 0 : 2) => {
      touched = true;
      target = value;
      first = index;
      const held = drag.current;
      if (held || calm()) {
        run.stop();
        if (held && !held.starts.length) held.starts = angles.map(a => a.x);
        angles.forEach((a,i) => {
          a.x = held ? held.starts[i] + (1 - held.from - held.starts[i]) * value : target;
          a.v = 0;
        });
        paint();
      } else {
        started = performance.now();
        run.wake();
      }
      if (!drag.current) set(value === 1);
    };
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (!touched && entry.intersectionRatio >= .65 && !calm()) {
        timer = window.setTimeout(() => { if (!touched && !calm()) turn.current(1); }, 850);
      }
    }, { threshold: .65 });
    observer.observe(el);
    return () => { run.stop(); clearTimeout(timer); observer.disconnect(); };
  }, []);

  function release(e: PointerEvent) {
    const held = drag.current;
    if (held?.id !== e.pointerId) return;
    drag.current = null;
    const distance = Math.abs(e.clientX - held.x);
    const flip = e.type === 'pointerup' && (Math.hypot(distance,e.clientY-held.y) < 6 ||
      (distance > Math.abs(e.clientY-held.y) && distance > Math.min(90,innerWidth * .15)));
    turn.current(flip ? 1 - held.from : held.from, held.index);
  }

  return <Wall form="wall-fog" foot={<>
    <div><h2>Turn the letters</h2><p>Tap the board or pull sideways.</p></div>
    <Link className="btn decide" href="/start">Start a project</Link>
  </>}>
    <div ref={board} className={css.board} role="switch" tabIndex={0} aria-label="Show NEW instead of OLD" aria-checked={fresh}
      onKeyDown={e => {
        if (e.repeat || drag.current) return;
        if (e.key === 'Enter' || e.key === ' ') turn.current(Number(!fresh));
        else if (e.key === 'ArrowRight' || e.key === 'End') turn.current(1);
        else if (e.key === 'ArrowLeft' || e.key === 'Home') turn.current(0);
        else return;
        e.preventDefault();
      }}
      onClick={e => { if (!e.detail) turn.current(Number(!fresh)); }}
      onPointerDown={e => {
        if (e.button || drag.current) return;
        const index = Number((e.target as Element).closest<HTMLElement>('[data-index]')?.dataset.index ?? 1);
        drag.current = { id:e.pointerId, x:e.clientX, y:e.clientY, from:Number(fresh), index, starts:[] };
        e.currentTarget.setPointerCapture(e.pointerId);
        turn.current(0,index);
      }}
      onPointerMove={e => {
        const held = drag.current;
        if (held?.id !== e.pointerId || calm()) return;
        const distance = Math.abs(e.clientX-held.x);
        if (distance < Math.abs(e.clientY-held.y)) return;
        turn.current(Math.min(1, Math.max(0,distance-5) / Math.min(180,innerWidth*.3)), held.index);
      }}
      onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
      {faces.map((face,i) => <div className={css.card} key={i} data-index={i} aria-hidden="true">{face}</div>)}
    </div>
  </Wall>;
}
