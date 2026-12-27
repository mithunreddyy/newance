'use client';
import Link from 'next/link';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { capital, type Font } from '@/demos/letters';
import { calm, frames, once, sized, spring, type Spring } from '@/scenes/canvas';
import { sheets, type Sheet } from './paper';
import { stack, type Stack } from './stack';
import { Wall } from './Wall';
import css from './Turn.module.css';

const pairs = ['ON', 'LE', 'DW'], Q = Math.PI / 2, news = ['thinking.', 'perspectives.', 'experiences.', 'possibilities.'];
const keep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Past either end it gives a little and no more. */
const soft = (v: number) => (v < 0 ? -0.25 * (1 - Math.exp(v * 2)) : v > Q ? Q + 0.25 * (1 - Math.exp((Q - v) * 2)) : v);
type Hold = { id: number; x: number; from: number; raw: number; v: number; t: number; far: number };

/** Three letters made of thin sheets. From the front they read OLD. From the side the same sheets read NEW. */
export function Turn() {
  const box = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), shade = useRef<HTMLCanvasElement>(null), slider = useRef<HTMLDivElement>(null);
  const act = useRef<{ down: (e: PointerEvent) => void; move: (e: PointerEvent) => void; up: (e: PointerEvent) => void; to: (end: boolean) => void; flip: () => void }>(undefined);

  useEffect(() => {
    let off = () => {}, gone = false;
    import('./letters.json').then((m) => {
      if (gone) return;
      const font = m.default as Font, room = box.current!, cv = canvas.current!, dim = shade.current!, hit = slider.current!, dark = dim.getContext('2d')!;
      let gl: Stack | null = stack(cv), flat = gl ? null : cv.getContext('2d'), W = 0, H = 0, D = 1, w = 0, h = 0, rise = 0, tall = false, middle = 0, runs: Sheet[][] = [], count = 0;
      let want = 0, end = 0, at = 0, held: Hold | null = null;
      const angles: Spring[] = pairs.map(() => ({ x: 0, v: 0 }));

      const draw = () => {
        if (!W) return;
        const open = angles.reduce((t, a) => t + Math.sin(2 * keep(a.x, 0, Q)), 0) / 3, apart = w * (1.1 + 0.34 * open), place = (i: number): [number, number] => (tall ? [0, (1 - i) * (h * 1.045) + middle] : [(i - 1) * apart, middle]);
        if (gl) { gl.clear(); angles.forEach((a, i) => gl!.letter(i, a.x, 0.24 * Math.sin(2 * keep(a.x, 0, Q)), ...place(i))); }
        else if (flat) {
          const side = want > Q / 2; flat.setTransform(D, 0, 0, D, 0, 0); flat.clearRect(0, 0, W, H); flat.fillStyle = side ? '#c2410c' : '#21392f';
          runs.forEach((r, i) => { const [x, y] = place(i); for (const [a, b, c, d, n] of r) { const l = side ? -d : a, k = side ? -c : b; flat!.fillRect(W / 2 + x + l * w, H / 2 - y - h / 2 + n * rise, (k - l) * w, rise * 0.55); } });
        }
        // The shadow is the picture itself, very small and blurred.
        dark.setTransform(1, 0, 0, 1, 0, 0); dark.clearRect(0, 0, dim.width, dim.height); dark.shadowColor = 'rgb(24 33 29 / 0.62)'; dark.shadowBlur = Math.max(2, dim.width / 90); dark.shadowOffsetX = dim.width * 2; dark.drawImage(cv, -dim.width * 2, 0, dim.width, dim.height);
      };
      // The letter you hold stays with your hand. The others follow, the nearest first.
      const run = frames((d) => {
        let on = false;
        angles.forEach((a, i) => { const far = Math.abs(i - at); if (held && !far) { a.v = ((want - a.x) / d) * 0.4; a.x = want; } else on = spring(a, want, held ? 170 - far * 50 : 110 - far * 28, held ? 24 - far * 4 : 19 - far * 3, d) || on; });
        draw(); return on || !!held;
      });
      const go = (v: number) => {
        want = v; const side = v > Q / 2;
        hit.setAttribute('aria-valuenow', side ? '90' : '0'); hit.setAttribute('aria-valuetext', side ? 'From the side it reads new' : 'From the front it reads old');
        if (calm() || !gl) { angles.forEach((a) => { a.x = v; a.v = 0; }); draw(); } else run.wake();
      };
      const lay = () => {
        const top = H < 480 ? 62 : 92, foot = (room.lastElementChild as HTMLElement).offsetTop, free = foot - top - 26;
        tall = H > W * 1.15; middle = H / 2 - (top + free / 2);
        if (tall) { h = (free / 3) * 0.96; w = Math.min(W * 0.62, h * 1.5); } else { h = free * 0.93; w = Math.min((W * 0.9) / 4.25, h * 0.62); }
        const step = keep(Math.round((h * D) / (tall ? 30 : 72)), 4, 14); count = Math.floor((h * D) / step); rise = step / D; h = count * rise;
        const cut = (ch: string) => { const l = capital(font, ch, w, h, Math.min(w * 0.31, h * 0.24)).loops; return l.map((p) => p.map((v, k) => v / (k % 2 ? h : w))); };
        runs = pairs.map(([a, b]) => sheets(cut(a), cut(b), count));
        gl?.size(W, H, D, w, rise, count, runs); draw();
      };
      const watch = sized(room, (a, b, d) => { W = a; H = b; D = d; cv.width = a * d; cv.height = b * d; dim.width = Math.max(1, Math.round(a / 6)); dim.height = Math.max(1, Math.round(b / 6)); lay(); });

      act.current = {
        down: (e) => {
          if (held || e.button) return;
          const r = hit.getBoundingClientRect(); at = tall ? keep(Math.floor(((e.clientY - r.top) / r.height) * 3), 0, 2) : keep(Math.round((e.clientX - r.left - r.width / 2) / (w * 1.2)) + 1, 0, 2);
          held = { id: e.pointerId, x: e.clientX, from: angles[at].x, raw: angles[at].x, v: 0, t: e.timeStamp, far: 0 }; want = angles[at].x; hit.setPointerCapture(e.pointerId); if (gl) run.wake();
        },
        move: (e) => {
          if (held?.id !== e.pointerId) return;
          const raw = held.from - ((e.clientX - held.x) / (w * 1.25)) * Q, dt = Math.max(1, e.timeStamp - held.t);
          held.v = held.v * 0.5 + ((raw - held.raw) / dt) * 0.5; held.raw = raw; held.t = e.timeStamp; held.far = Math.max(held.far, Math.abs(e.clientX - held.x)); want = soft(raw);
        },
        up: (e) => {
          if (held?.id !== e.pointerId) return;
          const { raw, from, far, v, t } = held; held = null;
          if (e.type === 'pointercancel') { go(end); return; }
          // A press turns it. A clear pull either way turns it too, so nobody has to guess which way it goes.
          if (far < 6 || Math.abs(raw + (e.timeStamp - t > 90 ? 0 : v) * 160 - from) > 0.5) end = end ? 0 : Q;
          go(end);
        },
        to: (side) => { at = side ? 0 : 2; go((end = side ? Q : 0)); },
        flip: () => { at = 0; go((end = end ? 0 : Q)); },
      };
      const lost = (e: Event) => { e.preventDefault(); gl = null; run.stop(); }, back = () => { gl = stack(cv); flat = null; lay(); };
      cv.addEventListener('webglcontextlost', lost); cv.addEventListener('webglcontextrestored', back);
      // The first time you see it, it turns a little and comes back, to show that it can.
      let timer = 0;
      const seen = once(room, () => { if (calm() || !gl) return; timer = window.setTimeout(() => { if (held || end) return; at = 0; want = 0.3; run.wake(); timer = window.setTimeout(() => { if (!held && !end) { want = 0; run.wake(); } }, 420); }, 400); });
      off = () => { watch(); seen(); clearTimeout(timer); run.stop(); cv.removeEventListener('webglcontextlost', lost); cv.removeEventListener('webglcontextrestored', back); gl?.free(); };
    });
    return () => { gone = true; off(); };
  }, []);

  const key = (e: KeyboardEvent) => {
    const to = ({ ArrowRight: 1, ArrowUp: 1, End: 1, ArrowLeft: 0, ArrowDown: 0, Home: 0, ' ': 2, Enter: 2 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault(); if (to === 2) act.current?.flip(); else act.current?.to(!!to);
  };
  return (
    <Wall form="wall-fog" box={box} foot={<><h2 className={css.news}>{news.map((n) => <span key={n}><b>new</b> {n} </span>)}</h2><Link className="btn decide" href="/start">Start a project</Link></>}>
      <canvas ref={shade} className={css.shade} aria-hidden="true" /><canvas ref={canvas} className={css.canvas} aria-hidden="true" />
      <div ref={slider} role="slider" tabIndex={0} className={css.hit} aria-label="Turn the letters" aria-valuemin={0} aria-valuemax={90} aria-valuenow={0} aria-valuetext="From the front it reads old" onKeyDown={key} onPointerDown={(e) => act.current?.down(e)} onPointerMove={(e) => act.current?.move(e)} onPointerUp={(e) => act.current?.up(e)} onPointerCancel={(e) => act.current?.up(e)} />
    </Wall>
  );
}
