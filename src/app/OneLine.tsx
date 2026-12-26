'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { draw } from '@/stage/forms';
import { curve, finish, ours, travelled, type Point } from '@/stage/line';
import { look } from '@/stage/Stage';
import css from './OneLine.module.css';

// The last line is kept while this tab is open, so coming back finds it.
let last = '';

/** An empty sheet. One line on it becomes a site, a poster, an app icon, a film, a card and a pattern. */
export function OneLine() {
  const [form, setForm] = useState('sheet'), [mode, setMode] = useState<'wait' | 'draw' | 'done'>('wait'), [say, setSay] = useState('');
  const section = useRef<HTMLElement>(null), pad = useRef<SVGSVGElement>(null), path = useRef<SVGPathElement>(null), points = useRef<Point[] | null>(null), run = useRef(0);
  useEffect(look, [form]);
  const show = (p: Point[]) => path.current?.setAttribute('d', curve(p));
  const become = (p: Point[]) => { last = draw(finish(p)); setForm(last); setMode('done'); };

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
    if (last) { setForm(last); setMode('done'); return; }
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { watch.disconnect(); demo(); } }, { threshold: 0.6 });
    watch.observe(pad.current!);
    return () => { watch.disconnect(); cancelAnimationFrame(run.current); };
  }, []);

  const start = () => { cancelAnimationFrame(run.current); points.current = null; show([]); setForm('sheet'); setMode('draw'); setSay('The sheet is empty. Draw one line on it.'); };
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
    points.current = null; setSay('Six pieces, all made from your line.'); become(p);
  };

  return (
    <section ref={section} className={css.one} data-form={form} data-tall={`tall:${form}`} aria-labelledby="line">
      <div className={css.spot} data-spot>
        <svg ref={pad} className={css.pad} data-mode={mode} data-solid={mode === 'draw' ? '' : undefined} aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={drop}><path ref={path} /></svg>
      </div>
      <div className={css.foot}>
        <div><h2 id="line">Draw one line</h2><p>It becomes a site, a poster, an app icon and a&nbsp;film.</p></div>
        <div className={css.do}>
          {mode === 'draw' ? <button type="button" className="btn" onClick={demo}>Use our line</button> : <button type="button" className="btn decide" onClick={start}>Draw your own</button>}
        </div>
        <p role="status" className={css.say}>{say}</p>
      </div>
    </section>
  );
}
