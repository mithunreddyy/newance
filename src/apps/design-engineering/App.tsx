'use client';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { instrument } from '../fonts';
import { useUndo } from '../kit';
import { Pair, Phone, Pick, Web, useSay, type Look } from '../pair/Pair';
import ui from '../pair/pair.module.css';
import { Dial } from './Dial';
import { allow, clock, day, drop, feel, high, low, now, pull, quarters, rooms, saved, split, warmth, type Feel, type Point, type Room } from './logic';
import css from './app.module.css';

const look: Look = { bg: '#eceae1', side: '#ccc6b6', words: '#18211d', on: '#18211d', onWords: '#f3f1ea', main: '#18211d', pocket: '#eceae1', weight: 600 };
const names = ['Workdays', 'Weekend'] as const, n = (v: number) => +v.toFixed(1);

export default function Hearth() {
  const s = useUndo<{ plans: Record<(typeof names)[number], Point[]>; rooms: Room[]; feel: Feel }>({ plans: { Workdays: day, Weekend: [{ at: 32, to: 20 }, { at: 92, to: 15.5 }] }, rooms, feel }), d = s.now;
  const [tab, go] = useState<'plan' | 'rooms' | 'dial'>('plan'), [which, show] = useState<(typeof names)[number]>('Workdays'), [hold, keep] = useState<number | null>(null), [q, time] = useState(74), [on, pick] = useState(2), [live, drag] = useState<Point[] | null>(null), [pocket, pgo] = useState<'dial' | 'day' | 'rooms'>('dial'), [said, say] = useSay(), chart = useRef<HTMLDivElement>(null);
  const pts = live ?? d.plans[which], i = Math.min(on, pts.length - 1), t = allow(hold ?? now(pts, q), d.feel), set = (p: Point[]) => { if (p !== d.plans[which]) s.set((w) => ({ ...w, plans: { ...w.plans, [which]: p } })); }, room = (k: number, c: Partial<Room>) => s.set((w) => ({ ...w, rooms: w.rooms.map((r, x) => (x === k ? { ...r, ...c } : r)) }));
  const grab = (e: PointerEvent<HTMLButtonElement>, k: number) => {
    pick(k); const el = e.currentTarget, r = chart.current!.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, base = d.plans[which]; let next = base; el.setPointerCapture(e.pointerId);
    const move = (m: globalThis.PointerEvent) => { next = pull(base, k, base[k].at + (m.clientX - x0) / r.width * quarters, base[k].to - (m.clientY - y0) / r.height * (high - low)); drag(next); };
    const up = (m: globalThis.PointerEvent) => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); drag(null); if (m.type === 'pointerup') set(next); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  const keys = (e: KeyboardEvent, k: number) => { const by = { ArrowUp: [0, .5], ArrowDown: [0, -.5], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (by) { e.preventDefault(); set(pull(pts, k, pts[k].at + by[0], pts[k].to + by[1])); } if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); set(drop(pts, k)); } };
  const X = (v: number) => v / quarters * 1000, Y = (v: number) => 300 - (v - low) / (high - low) * 300, last = pts[pts.length - 1].to, line = `M0 ${Y(last)}` + pts.map((p) => `H${n(X(p.at))}V${n(Y(p.to))}`).join('') + 'H1000';
  const all = (who: 'web' | 'phone') => d.rooms.map((r, k) => <div key={r.name} className={css.room}><span><b>{r.name}</b>{!r.on ? 'Off. Kept from freezing' : r.by ? `${Math.abs(r.by)}° ${r.by > 0 ? 'warmer' : 'cooler'} than the house` : 'The same as the house'}</span><strong>{warmth(t, r)}°</strong><button type="button" role="switch" aria-checked={r.on} aria-label={`Heat the ${r.name.toLowerCase()}`} onClick={() => { room(k, { on: !r.on }); if (who === 'phone') say(`${r.name} turned ${r.on ? 'off' : 'on'} from the phone.`); }}><i /></button>{who === 'web' && <input type="range" min="-5" max="3" step=".5" value={r.by} disabled={!r.on} aria-label={`${r.name}, against the house`} aria-valuetext={`${r.by} degrees`} onChange={(e) => room(k, { by: +e.target.value })} />}</div>);

  return <Pair look={look} font={instrument.className} said={said}
    web={<Web who={['The Okoros', '12 Ferry Road']} undo={s} at={tab} go={go} logo={<><svg viewBox="0 0 40 40" width="32" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#fdfcf6" stroke="#18211d" strokeWidth="4" /><path d="M20 6v8" stroke="#18211d" strokeWidth="5" strokeLinecap="round" transform="rotate(38 20 20)" /></svg><b>Hearth</b></>} title={{ plan: 'The plan', rooms: 'The rooms', dial: 'How the dial feels' }[tab]}
      tabs={[['plan', 'The plan', 'day'], ['rooms', 'Rooms', 'home'], ['dial', 'The dial', 'dial']]} tools={tab === 'plan' ? <Pick label="Which days" of={names} at={which} set={(x) => { show(x); pick(0); }} /> : <p>The house is at {t}°</p>}>
      {tab === 'plan' && <div className={css.plan}><p>{saved(pts)}% less heat than staying at {Math.max(...pts.map((p) => p.to))}° all day.</p>
      <div className={css.plot}><ol aria-hidden="true">{[26, 22, 18, 14, 10].map((v) => <li key={v}>{v}°</li>)}</ol>
        <div ref={chart} className={css.chart}>
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">{[0, 75, 150, 225, 300].map((y) => <path key={y} d={`M0 ${y}H1000`} stroke="#18211d" strokeOpacity=".16" vectorEffect="non-scaling-stroke" />)}<path d={line + 'V300H0Z'} fill="#ccc6b6" opacity=".75" /><path d={line} fill="none" stroke="#18211d" strokeWidth="4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>
          <i style={{ left: q / quarters * 100 + '%' }}><b style={{ top: (1 - (now(pts, q) - low) / (high - low)) * 100 + '%' }} /></i>
          {pts.map((p, k) => <button key={k} type="button" aria-label={`From ${clock(p.at)}, ${p.to} degrees. Arrow keys move it. Delete takes it away.`} aria-pressed={i === k} style={{ left: p.at / quarters * 100 + '%', top: (1 - (p.to - low) / (high - low)) * 100 + '%' }} onPointerDown={(e) => grab(e, k)} onFocus={() => pick(k)} onKeyDown={(e) => keys(e, k)}><span data-below={p.to < (pts[k - 1]?.to ?? last) || undefined}>{p.to}°</span></button>)}
        </div>
        <ol aria-hidden="true" className={css.times}>{[0, 24, 48, 72, 96].map((v) => <li key={v}>{v === 96 ? '12 am' : clock(v)}</li>)}</ol>
      </div>
        <label className={css.now}>It’s {clock(q)}<input type="range" min="0" max={quarters - 1} value={q} aria-valuetext={clock(q)} onChange={(e) => time(+e.target.value)} /></label>
      <footer><p><b>From {clock(pts[i].at)}</b> {pts[i].to}°, until {clock(pts[i + 1]?.at ?? pts[0].at)}</p><div><button type="button" className={`${ui.b} ${ui.ghost}`} disabled={pts.length > 5} onClick={() => set(split(pts))}>Add a change</button><button type="button" className={`${ui.b} ${ui.ghost}`} disabled={pts.length < 2} onClick={() => { set(drop(pts, i)); pick(0); }}>Take this one away</button></div></footer>
      </div>}
      {tab === 'rooms' && <div className={css.rooms}>{all('web')}</div>}
      {tab === 'dial' && <div className={css.feel}><section><h4>Each click</h4><Pick label="Each click" of={['Half a degree', 'One degree'] as const} at={d.feel.click === 1 ? 'One degree' : 'Half a degree'} set={(v) => s.set((w) => ({ ...w, feel: { ...w.feel, click: v === 'One degree' ? 1 : .5 } }))} /></section><section><label>It won’t go past <b>{d.feel.most}°</b><input type="range" min="18" max={high} value={d.feel.most} onChange={(e) => { const most = +e.target.value; s.set((w) => ({ ...w, feel: { ...w.feel, most } })); }} /></label><p>{d.feel.most < high ? 'The marks past it fade, so a hand can see where it stops.' : 'Nobody has set a limit.'}</p></section><section><h4>By keyboard</h4><dl><div><dt>Arrow keys</dt><dd>One click</dd></div><div><dt>Page up and down</dt><dd>Four clicks</dd></div><div><dt>Home and End</dt><dd>Coldest and warmest</dd></div></dl></section><p>Turn the dial on the phone to feel the change.</p></div>}
    </Web>}
    phone={<Phone at={pocket} go={pgo} screen={pocket} tabs={[['dial', 'Now', 'dial'], ['day', 'Today', 'day'], ['rooms', 'Rooms', 'home']]} bar={pocket === 'dial' && <button type="button" className={`${ui.b} ${ui.ghost}`} disabled={hold === null} onClick={() => keep(null)}>Follow the plan again</button>}>
      {pocket === 'dial' && <><p>{clock(q)}, {which.toLowerCase()}</p><h3>{hold === null ? 'Following the plan.' : `Held at ${t}°.`}</h3><div className={css.dial}><Dial t={t} feel={d.feel} words={hold === null ? 'from the plan' : 'held by you'} put={keep} /></div><p role="status">{hold === null ? 'Turn it to hold another temperature.' : 'It stays here, whatever the plan says.'}</p></>}
      {pocket === 'day' && <><h3>{which}</h3><ol className={css.steps}>{pts.map((p, k) => <li key={k} data-on={now(pts, q) === p.to && p.at <= q && (pts[k + 1]?.at ?? 999) > q || undefined}><span>{clock(p.at)}</span><i style={{ width: `${(p.to - low) / (high - low) * 100}%` }} /><b>{p.to}°</b></li>)}</ol><p>Change the plan on a bigger screen. It shows up here as you drag.</p></>}
      {pocket === 'rooms' && <><h3>Rooms</h3>{all('phone')}</>}
    </Phone>} />;
}
