'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { instrument } from '../fonts';
import { useUndo } from '../kit';
import { bill, blocked, clock, day, find, gap, lunch, people, place, slots, waiting, type Job } from './logic';
import css from './app.module.css';

export default function Spoke() {
  const jobs = useUndo<Job[]>(day), [on, open] = useState(315), [q, seek] = useState(''), [said, say] = useState(''), [drag, hold] = useState<{ id: number; x: number; y: number; who: number; at: number; bad: string | null } | null>(null), [now, tick] = useState(4), board = useRef<HTMLDivElement>(null), skip = useRef(false), box = useRef<HTMLInputElement>(null), root = useRef<HTMLDivElement>(null);
  const list = jobs.now, j = list.find((x) => x.id === on)!, due = waiting(list), queue = list.filter((x) => x.at === null), hits = find(list, q), b = bill(j);
  const change = (id: number, c: Partial<Job>, words: string) => { jobs.set((l) => l.map((x) => (x.id === id ? { ...x, ...c } : x))); say(words); };
  const put = (id: number, who: number, at: number) => { const no = blocked(list, id, who, at); if (no) return say(no); jobs.set((l) => place(l, id, who, at)); say(`Number ${id} is with ${people[who]} at ${clock(at)}.`); };
  const fit = (id: number) => { open(id); const g = gap(list, id); if (g) put(id, g.who, g.at); else say('There’s no gap long enough today.'); };
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target as Element).matches('input, textarea') && root.current?.contains(document.activeElement)) { e.preventDefault(); box.current?.focus(); } }; document.addEventListener('keydown', f); return () => document.removeEventListener('keydown', f); }, []);
  const grab = (e: PointerEvent<HTMLElement>, x: Job) => {
    if (x.done || e.button) return;
    const el = e.currentTarget, sx = e.clientX, sy = e.clientY, r = el.getBoundingClientRect(), dy = x.at === null ? 10 : sy - r.top; let d: typeof drag = null;
    const spot = (cx: number, cy: number) => { const g = board.current!.getBoundingClientRect(), who = Math.floor((cx - g.left) / (g.width / 3)), at = Math.round((cy - dy - g.top) / (g.height / slots)); return who < 0 || who > 2 || cy < g.top - 20 || cy > g.bottom + 20 ? null : { who, at: Math.max(0, Math.min(slots - x.half, at)) }; };
    const move = (m: globalThis.PointerEvent) => { if (!d && Math.hypot(m.clientX - sx, m.clientY - sy) < 7) return; if (!d) el.setPointerCapture(e.pointerId); const s = spot(m.clientX, m.clientY); d = { id: x.id, x: m.clientX - sx, y: m.clientY - sy, who: s?.who ?? -1, at: s?.at ?? 0, bad: s ? blocked(list, x.id, s.who, s.at) : 'Let go here to leave it.' }; hold(d); };
    const up = (m: globalThis.PointerEvent) => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); if (!d) return; skip.current = true; setTimeout(() => { skip.current = false; }); hold(null); open(x.id); if (m.type === 'pointerup' && d.who >= 0) put(x.id, d.who, d.at); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  };
  const keys = (e: React.KeyboardEvent, x: Job) => { const by = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (by && x.at !== null && !x.done) { e.preventDefault(); const who = x.who + by[0]; if (who >= 0 && who < 3) put(x.id, who, x.at + by[1]); } };
  const held = drag && list.find((x) => x.id === drag.id);
  return <div ref={root} className={`${css.app} ${instrument.className}`}>
    <header>
      <h3>Spoke</h3><p>Thursday. {list.filter((x) => x.done).length} done, {list.filter((x) => x.at !== null && !x.done).length} on the go, {queue.length} waiting</p>
      <div className={css.find}><input ref={box} value={q} placeholder="Find a bike or a name" aria-label="Find a bike or a name" onChange={(e) => seek(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') seek(''); if (e.key === 'Enter' && hits[0]) { open(hits[0].id); seek(''); } }} />{q.trim() && <ul>{hits.length ? hits.map((x) => <li key={x.id}><button type="button" onClick={() => { open(x.id); seek(''); }}><b>{x.owner}</b> {x.bike}. {x.work}</button></li>) : <li>Nothing for “{q.trim()}”.</li>}</ul>}</div>
      <button type="button" disabled={!jobs.can} onClick={() => { jobs.undo(); say('Taken back.'); }}>Undo</button>
    </header>
    <section className={css.queue} aria-label="Waiting for a place"><h4>Not placed yet</h4>{queue.length ? <ul>{queue.map((x) => <li key={x.id} data-held={drag?.id === x.id || undefined}><button type="button" aria-pressed={on === x.id} onPointerDown={(e) => grab(e, x)} onClick={() => { if (!skip.current) open(x.id); }} style={drag?.id === x.id ? { transform: `translate(${drag.x}px, ${drag.y}px)` } : undefined}><b>{x.work}</b><span>{x.bike}</span><span>{x.owner}, {x.half === 1 ? 'half an hour' : x.half === 2 ? 'an hour' : x.half / 2 + ' hours'}</span></button><button type="button" className={css.fit} onClick={() => fit(x.id)} aria-label={`Find a gap for ${x.owner}’s ${x.work.toLowerCase()}`}>Find a gap</button></li>)}</ul> : <p>Everyone has a place today.</p>}</section>
    <section className={css.day} aria-label="The day">
      <ol className={css.names}>{people.map((p, i) => { const h = list.filter((x) => x.who === i && x.at !== null).reduce((t, x) => t + x.half, 0) / 2; return <li key={p}><b>{p}</b> {h} of 7.5 h</li>; })}</ol>
      <ol className={css.hours} aria-hidden="true">{[0, 2, 4, 6, 8, 10, 12, 14].map((s) => <li key={s}>{clock(s)}</li>)}</ol>
      <div ref={board} className={css.board}>
        <i className={css.lunch} style={{ top: lunch / slots * 100 + '%', height: 100 / slots + '%' }}>Lunch</i><i className={css.now} style={{ top: now / slots * 100 + '%' }} />
        {drag && drag.who >= 0 && held && <i className={css.ghost} data-bad={!!drag.bad || undefined} style={{ left: drag.who * 33.333 + '%', top: drag.at / slots * 100 + '%', height: held.half / slots * 100 + '%' }}>{drag.bad ?? clock(drag.at)}</i>}
        {list.filter((x) => x.at !== null).map((x) => <button key={x.id} type="button" className={css.job} aria-pressed={on === x.id} data-done={x.done || undefined} data-due={due?.id === x.id || undefined} data-held={drag?.id === x.id || undefined} data-short={x.half === 1 || undefined} style={{ left: x.who * 33.333 + '%', top: x.at! / slots * 100 + '%', height: x.half / slots * 100 + '%', ...(drag?.id === x.id && { transform: `translate(${drag.x}px, ${drag.y}px)` }) }} aria-label={`${x.work}, ${x.bike}, ${people[x.who]} at ${clock(x.at!)}${x.done ? ', done' : ''}${due?.id === x.id ? ', waiting for the owner' : ''}`} onPointerDown={(e) => grab(e, x)} onKeyDown={(e) => keys(e, x)} onClick={() => { if (!skip.current) open(x.id); }}><b>{x.work}</b><span>{x.bike}</span></button>)}
      </div>
      <label className={css.clock}>It’s {clock(now)}<input type="range" min="0" max={slots} value={now} onChange={(e) => tick(+e.target.value)} /></label>
    </section>
    <aside aria-label="The job">
      <p className={css.no}>Number {j.id}</p><h4>{j.work}</h4><p>{j.bike}<br />{j.owner}</p>
      {due?.id === j.id && <div className={css.ask}><b>{j.ask}</b><p>{j.owner} has to say yes first.</p><div><button type="button" onClick={() => change(j.id, { yes: true, parts: j.parts }, 'They said yes. The fork is on the bill.')}>They said yes</button><button type="button" onClick={() => change(j.id, { yes: false }, 'No new fork. It’s written on the job.')}>They said no</button></div></div>}
      <table><tbody>{[...j.parts, ...(j.yes ? [['New fork', 85] as [string, number]] : [])].map(([n, p]) => <tr key={n}><td>{n}</td><td>${p}</td></tr>)}<tr><td>Labour, {j.half / 2} h</td><td>${b.labour}</td></tr></tbody><tfoot><tr><th scope="row">Total</th><td>${b.all}</td></tr></tfoot></table>
      {j.yes === false && <p>Ride home with care: the owner knows about the fork.</p>}
      <div className={css.acts}>
        {j.at === null ? <button type="button" className={css.main} onClick={() => fit(j.id)}>Find a gap</button> : <><button type="button" className={css.main} disabled={due?.id === j.id} onClick={() => change(j.id, { done: !j.done }, j.done ? 'Back on the stand.' : `Number ${j.id} is ready to collect.`)}>{j.done ? 'It isn’t done' : 'It’s done'}</button>{!j.done && <button type="button" onClick={() => change(j.id, { at: null }, `Number ${j.id} is off the day.`)}>Take it off the day</button>}</>}
      </div>
      <p role="status">{said || (due ? 'One owner hasn’t answered.' : 'Nobody is waiting for an answer.')}</p>
    </aside>
  </div>;
}
