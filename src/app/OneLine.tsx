'use client';
import Link from 'next/link';
import { useStudio, remember } from './studio/table/session';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { board, draw, formOf } from '@/stage/forms';
import { curve, finish, ours, travelled, type Point } from '@/stage/line';
import { look } from '@/stage/Stage';
import css from './OneLine.module.css';

/** An empty sheet. One line on it becomes a site, a poster, an app icon, a film, a card and a pattern. */
export function OneLine() {
  const { line } = useStudio();
  const [form, setForm] = useState('sheet'), [mode, setMode] = useState<'wait' | 'draw' | 'done'>('wait'), [say, setSay] = useState('');
  const section = useRef<HTMLElement>(null), pad = useRef<SVGSVGElement>(null), path = useRef<SVGPathElement>(null), points = useRef<Point[] | null>(null), run = useRef(0);
  useEffect(look, [form, say]);

  // The page can show two pictures at once. Keep a print of the finished line
  // in its slot while the live stage is showing the headline or first room.
  const print = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!print.current) return;
    const phone = matchMedia('(max-width: 1100px) and (orientation: portrait)');
    const paint = () => {
      const canvas = print.current;
      if (!canvas) return;
      const f = formOf(phone.matches ? 'tall:' + form : form);
      canvas.width = f.w;
      canvas.height = f.h;
      const g = canvas.getContext('2d');
      if (!g) return;
      for (const piece of f.boards) {
        g.save();
        g.translate(piece.x, piece.y);
        board(g, piece, true);
        g.restore();
      }
    };
    paint();
    phone.addEventListener('change', paint);
    return () => phone.removeEventListener('change', paint);
  }, [form, mode]);
  const show = (p: Point[]) => path.current?.setAttribute('d', curve(p));
  const become = (p: Point[], personal = false) => { const l = finish(p); remember({ line: personal ? l : null }); setForm(draw(l)); setMode('done'); };

  /** Our own line draws itself, then turns into the pieces. */
  const demo = () => {
    cancelAnimationFrame(run.current); points.current = null; setForm('sheet'); setMode('wait'); setSay('');
    const { width, height } = pad.current!.getBoundingClientRect(), all = ours((1000 * height) / (width || 1)).map(([x, y]): Point => [(x * width) / 1000, (y * width) / 1000]);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return become(all);
    let from = 0;
    const step = (t: number) => { from ||= t; const k = Math.min(1, (t - from) / 1500); show(all.slice(0, Math.max(1, Math.round((k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2) * all.length)))); if (k < 1) run.current = requestAnimationFrame(step); else become(all); };
    run.current = requestAnimationFrame(step);
  };
  useEffect(() => {
    if (line) { setForm(draw(line)); setMode('done'); return () => cancelAnimationFrame(run.current); }
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting && pad.current?.dataset.mode === 'wait') { watch.disconnect(); demo(); } }, { threshold: 0.3 });
    watch.observe(pad.current!);
    return () => { watch.disconnect(); cancelAnimationFrame(run.current); };
  }, []);

  const start = (keyboard: boolean) => {
    cancelAnimationFrame(run.current); points.current = null; show([]); setForm('sheet'); setMode('draw'); setSay(keyboard ? 'Use arrow keys to draw. Press Enter to finish.' : 'The sheet is empty. Draw one line on it.');
    if (keyboard) requestAnimationFrame(() => pad.current?.focus());
  };
  const at = (e: { clientX: number; clientY: number }): Point => { const r = pad.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (e: PointerEvent) => { if (mode !== 'draw' || !e.isPrimary || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); points.current = [at(e)]; };
  const move = (e: PointerEvent) => {
    if (mode !== 'draw') return;
    e.nativeEvent.stopPropagation(); // the room holds still while you draw
    const p = points.current; if (!p || !e.isPrimary) return;
    for (const v of e.nativeEvent.getCoalescedEvents?.() ?? [e]) { const q = at(v), l = p[p.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 3) p.push(q); }
    show(p);
  };
  const drop = () => { points.current = null; show([]); };
  const up = () => {
    const p = points.current; if (!p) return;
    if (travelled(p) < 80) { drop(); setSay('A little longer. Keep going until it feels finished.'); return; }
    setSay('Six pieces, all made from your line.'); become(p, true); points.current = null;
  };

  const drawKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (mode !== 'draw') return;
    if (e.key === 'Enter') {
      if (!points.current || travelled(points.current) < 80) { setSay('Keep drawing with the arrow keys, then press Enter.'); return; }
      up();
      requestAnimationFrame(() => section.current?.querySelector('button')?.focus());
      return;
    }
    const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (!step) return;
    e.preventDefault();
    const { width, height } = e.currentTarget.getBoundingClientRect();
    const p = points.current ??= [[width / 2, height / 2]];
    const [x, y] = p[p.length - 1];
    p.push([Math.min(width, Math.max(0, x + step[0])), Math.min(height, Math.max(0, y + step[1]))]);
    show(p);
  };

  return (
    <section ref={section} className={css.one} data-line data-form={form} data-tall={`tall:${form}`} aria-labelledby="line">
      <div className={css.spot} data-spot>
        {mode === 'done' && <canvas ref={print} className={css.print} aria-hidden="true" />}
        <svg ref={pad} className={css.pad} data-mode={mode} data-solid={mode === 'draw' ? '' : undefined} aria-hidden={mode !== 'draw'} tabIndex={mode === 'draw' ? 0 : undefined} role="application" aria-label="Use arrow keys to draw. Press Enter to finish." onKeyDown={drawKey} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={drop}><path ref={path} /></svg>
      </div>
      <div className={css.foot + ' rise'}>
        <div><h2 id="line">Draw one line</h2><p>It becomes a site, a poster, an app icon and a&nbsp;film.</p></div>
        <div className={css.do}>
          {line && mode === 'done' && <><Link href="/studio#editions">Print your line</Link><Link href="/studio/table">Take it to the worktable</Link><Link href="/studio/table/order#order">Run an order</Link></>}
          {mode === 'draw' ? <button type="button" className="btn" onClick={demo}>Use our line</button> : <button type="button" className="btn decide" onClick={(e) => start(e.detail === 0)}>Draw your own</button>}
        </div>
        <p role="status" className={css.say}>{say}</p>
      </div>
    </section>
  );
}
