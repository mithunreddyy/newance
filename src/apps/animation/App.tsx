'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { grotesk } from '../fonts';
import { save, useUndo } from '../kit';
import { House } from './House';
import { caption, early, end, film, shift, timings, type Clip, type Ease } from './logic';
import css from './app.module.css';

export default function HeatMoved() {
  const clips = useUndo<Clip[]>(film), [live, pull] = useState<Clip[] | null>(null), [t, seek] = useState(74), [on, pick] = useState('pipe'), [going, run] = useState(false), [speed, pace] = useState(1), lane = useRef<HTMLDivElement>(null), now = useRef(74);
  const list = live ?? clips.now, sel = list.find((c) => c.id === on)!, odd = early(list), to = (v: number) => { now.current = Math.max(0, Math.min(end, v)); seek(now.current); };
  useEffect(() => {
    if (!going) return;
    let id = 0, was = 0;
    const step = (ms: number) => { if (was) to(now.current + (ms - was) / 100 * speed); was = ms; if (now.current >= end) run(false); else id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [going, speed]);
  const play = () => { if (now.current >= end) to(0); run(!going); };
  const edit = (c: Clip) => clips.set((l) => l.map((x) => (x.id === c.id && JSON.stringify(x) !== JSON.stringify(c) ? c : x)).some((x, i) => x !== l[i]) ? l.map((x) => (x.id === c.id ? c : x)) : l);
  const grab = (e: PointerEvent<HTMLElement>, c: Clip) => {
    const edge = ((e.target as HTMLElement).dataset.edge ?? 'all') as 'all' | 'start' | 'stop', x = e.clientX, w = lane.current!.clientWidth, el = e.currentTarget; let next = c;
    pick(c.id); el.setPointerCapture(e.pointerId);
    const move = (m: globalThis.PointerEvent) => { next = shift(c, (m.clientX - x) / w * end, edge); pull(clips.now.map((k) => (k.id === c.id ? next : k))); };
    const done = (m: globalThis.PointerEvent) => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', done); el.removeEventListener('pointercancel', done); pull(null); if (m.type === 'pointerup') edit(next); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', done); el.addEventListener('pointercancel', done);
  };
  return <div className={`${css.app} ${grotesk.className}`}>
    <div className={css.screen} role="img" aria-label={`The film at ${(t / 10).toFixed(1)} seconds. ${caption(list, t)}`}><House clips={list} t={t} /><p>{caption(list, t)}</p></div>
    <div className={css.bar}>
      <button type="button" className={css.play} onClick={play}>{going ? 'Pause' : t >= end ? 'Play again' : 'Play'}</button>
      <output>{(t / 10).toFixed(1)}<small> of 10 s</small></output>
      <input type="range" min="0" max={end} step=".5" value={t} aria-label="Place in the film" aria-valuetext={`${(t / 10).toFixed(1)} seconds`} onChange={(e) => { run(false); to(+e.target.value); }} />
      <div role="group" aria-label="Speed">{[.5, 1, 2].map((s) => <button key={s} type="button" aria-pressed={speed === s} onClick={() => pace(s)}>{s === .5 ? 'Half' : s === 1 ? 'Real' : 'Double'}</button>)}</div>
    </div>
    <div className={css.time}>
      <ul>{list.map((c) => <li key={c.id}><button type="button" aria-pressed={on === c.id} onClick={() => pick(c.id)}>{c.name}</button></li>)}</ul>
      <div ref={lane} className={css.lanes}>
        {list.map((c) => <div key={c.id}><button type="button" className={css.clip} data-on={on === c.id || undefined} data-odd={odd?.[0] === c.id || undefined} style={{ left: c.from + '%', width: c.long + '%' }} aria-label={`${c.name}, starts at ${c.from / 10} seconds and lasts ${c.long / 10}. Arrow keys move it. With shift, they change its length.`} onPointerDown={(e) => grab(e, c)} onFocus={() => pick(c.id)} onKeyDown={(e) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); edit(shift(c, by, e.shiftKey ? 'stop' : 'all')); } }}><i data-edge="start" /><i data-edge="stop" /></button></div>)}
        <b style={{ left: t / end * 100 + '%' }} />
      </div>
    </div>
    <div className={css.foot}>
      <p role="status">{odd ? odd[1] : `${sel.name}: starts at ${(sel.from / 10).toFixed(1)}, lasts ${(sel.long / 10).toFixed(1)}.`}</p>
      <div role="group" aria-label={`How ${sel.name.toLowerCase()} moves`}>{(['Steady', 'Soft landing', 'Slow start'] as Ease[]).map((e) => <button key={e} type="button" aria-pressed={sel.ease === e} onClick={() => edit({ ...sel, ease: e })}>{e}</button>)}</div>
      <div><button type="button" disabled={!clips.can} onClick={clips.undo}>Undo</button><button type="button" onClick={() => save(timings(clips.now), 'heat-moved.css', 'text/css')}>Save the timings</button></div>
    </div>
  </div>;
}
