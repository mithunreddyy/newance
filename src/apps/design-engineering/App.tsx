'use client';
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { instrument } from '../fonts';
import { useUndo } from '../kit';
import { angle, clock, day, drop, high, low, now, pull, quarters, saved, snap, split, turn, type Point } from './logic';
import css from './app.module.css';

const names = ['Workdays', 'Weekend'] as const, n = (v: number) => +v.toFixed(1);

export default function Hearth() {
  const plan = useUndo<Record<(typeof names)[number], Point[]>>({ Workdays: day, Weekend: [{ at: 32, to: 20 }, { at: 92, to: 15.5 }] }), [which, show] = useState<(typeof names)[number]>('Workdays'), [hold, keep] = useState<number | null>(null), [q, time] = useState(74), [on, pick] = useState(2), [live, drag] = useState<Point[] | null>(null), dial = useRef<SVGSVGElement>(null), chart = useRef<HTMLDivElement>(null), id = useId();
  const pts = live ?? plan.now[which], i = Math.min(on, pts.length - 1), t = hold ?? now(pts, q), a = angle(t), set = (p: Point[]) => { if (p !== plan.now[which]) plan.set((w) => ({ ...w, [which]: p })); };
  const spin = (e: PointerEvent<SVGSVGElement>) => {
    const el = e.currentTarget; el.setPointerCapture(e.pointerId);
    const to = (m: { clientX: number; clientY: number }) => { const r = el.getBoundingClientRect(), x = m.clientX - r.left - r.width / 2, y = m.clientY - r.top - r.height / 2; if (Math.hypot(x, y) > 14) keep(turn(Math.atan2(x, -y) * 180 / Math.PI)); };
    to(e); const move = (m: globalThis.PointerEvent) => to(m), up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('lostpointercapture', up); }; el.addEventListener('pointermove', move); el.addEventListener('lostpointercapture', up);
  };
  const nudge = (e: KeyboardEvent) => { const by = { ArrowUp: .5, ArrowRight: .5, ArrowDown: -.5, ArrowLeft: -.5, PageUp: 2, PageDown: -2 }[e.key]; if (by) { e.preventDefault(); keep(snap(t + by)); } if (e.key === 'Home') { e.preventDefault(); keep(low); } if (e.key === 'End') { e.preventDefault(); keep(high); } };
  const grab = (e: PointerEvent<HTMLButtonElement>, k: number) => {
    pick(k); const el = e.currentTarget, r = chart.current!.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, base = plan.now[which]; let next = base; el.setPointerCapture(e.pointerId);
    const move = (m: globalThis.PointerEvent) => { next = pull(base, k, base[k].at + (m.clientX - x0) / r.width * quarters, base[k].to - (m.clientY - y0) / r.height * (high - low)); drag(next); };
    const up = (m: globalThis.PointerEvent) => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); drag(null); if (m.type === 'pointerup') set(next); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  const keys = (e: KeyboardEvent, k: number) => { const by = { ArrowUp: [0, .5], ArrowDown: [0, -.5], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (by) { e.preventDefault(); set(pull(pts, k, pts[k].at + by[0], pts[k].to + by[1])); } if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); set(drop(pts, k)); } };
  const X = (v: number) => v / quarters * 1000, Y = (v: number) => 300 - (v - low) / (high - low) * 300, last = pts[pts.length - 1].to, line = `M0 ${Y(last)}` + pts.map((p) => `H${n(X(p.at))}V${n(Y(p.to))}`).join('') + 'H1000';
  return <div className={`${css.app} ${instrument.className}`}>
    <section className={css.left}>
      <svg ref={dial} viewBox="-240 -240 480 480" role="slider" tabIndex={0} aria-label="Temperature" aria-valuemin={low} aria-valuemax={high} aria-valuenow={t} aria-valuetext={`${t} degrees${hold === null ? ', from the plan' : ', held by you'}`} onPointerDown={spin} onKeyDown={nudge}>
        <defs><linearGradient id={id + 'a'} x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#fdfcf6" /><stop offset="1" stopColor="#c3beb0" /></linearGradient><linearGradient id={id + 'b'} x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#d3cfc2" /><stop offset="1" stopColor="#f6f4ec" /></linearGradient></defs>
        <ellipse cx="10" cy="26" rx="186" ry="186" fill="#18211d" opacity=".13" /><circle r="186" fill={`url(#${id}a)`} /><circle r="158" fill={`url(#${id}b)`} /><circle r="154" fill="#eceae1" />
        {Array.from({ length: (high - low) * 2 + 1 }, (_, k) => { const v = low + k / 2; return <path key={k} d={k % 4 ? 'M0-212V-202' : 'M0-218V-202'} stroke="#18211d" strokeOpacity={v <= t ? 1 : .3} strokeWidth={k % 4 ? 2 : 3.5} transform={`rotate(${n(angle(v))})`} />; })}
        <g transform={`rotate(${n(a)})`}><path d="M0-184V-162" stroke="#ee6038" strokeWidth="11" strokeLinecap="round" /></g>
        <text textAnchor="middle" y="38" fontSize="118" fontWeight="500" letterSpacing="-8" fill="#18211d">{Math.floor(t)}<tspan fontSize="50" dy="-44" dx="6" letterSpacing="0">{t % 1 ? '.5' : ''}°</tspan></text>
      </svg>
      <p role="status">{hold === null ? <>Following your {which.toLowerCase()} plan.</> : <>You’re holding {t}°, whatever the plan says.</>}</p>
      <button type="button" disabled={hold === null} onClick={() => keep(null)}>Follow the plan again</button>
    </section>
    <section className={css.right}>
      <header><div role="group" aria-label="Which days">{names.map((x) => <button key={x} type="button" aria-pressed={which === x} onClick={() => { show(x); pick(0); }}>{x}</button>)}</div><p>{saved(pts)}% less heat than staying at {Math.max(...pts.map((p) => p.to))}° all day</p></header>
      <div className={css.plot}><ol aria-hidden="true">{[26, 22, 18, 14, 10].map((v) => <li key={v}>{v}°</li>)}</ol>
        <div ref={chart} className={css.chart}>
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">{[0, 75, 150, 225, 300].map((y) => <path key={y} d={`M0 ${y}H1000`} stroke="#18211d" strokeOpacity=".16" vectorEffect="non-scaling-stroke" />)}<path d={line + 'V300H0Z'} fill="#ccc6b6" opacity=".75" /><path d={line} fill="none" stroke="#18211d" strokeWidth="4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>
          <i style={{ left: q / quarters * 100 + '%' }}><b style={{ top: (1 - (now(pts, q) - low) / (high - low)) * 100 + '%' }} /></i>
          {pts.map((p, k) => <button key={k} type="button" aria-label={`From ${clock(p.at)}, ${p.to} degrees. Arrow keys move it. Delete takes it away.`} aria-pressed={i === k} style={{ left: p.at / quarters * 100 + '%', top: (1 - (p.to - low) / (high - low)) * 100 + '%' }} onPointerDown={(e) => grab(e, k)} onFocus={() => pick(k)} onKeyDown={(e) => keys(e, k)}><span data-below={p.to < (pts[k - 1]?.to ?? last) || undefined}>{p.to}°</span></button>)}
        </div>
        <ol aria-hidden="true" className={css.times}>{[0, 24, 48, 72, 96].map((v) => <li key={v}>{v === 96 ? '12 am' : clock(v)}</li>)}</ol>
      </div>
      <label className={css.now}>It’s {clock(q)}<input type="range" min="0" max={quarters - 1} value={q} aria-valuetext={clock(q)} onChange={(e) => time(+e.target.value)} /></label>
      <footer><p><b>From {clock(pts[i].at)}</b> {pts[i].to}°, until {clock(pts[i + 1]?.at ?? pts[0].at)}</p><div><button type="button" disabled={pts.length > 5} onClick={() => set(split(pts))}>Add a change</button><button type="button" disabled={pts.length < 2} onClick={() => { set(drop(pts, i)); pick(0); }}>Take this one away</button><button type="button" disabled={!plan.can} onClick={plan.undo}>Undo</button></div></footer>
    </section>
  </div>;
}
