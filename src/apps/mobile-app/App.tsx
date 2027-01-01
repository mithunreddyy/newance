'use client';
import { useEffect, useRef, useState } from 'react';
import { nunito } from '../fonts';
import { useUndo } from '../kit';
import { Leaves } from './Leaves';
import { droop, habit, order, say, sill, start, thirsty, until, usual, water, type Kind, type Plant } from './logic';
import css from './app.module.css';

const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], named = (d: number) => week[((d % 7) + 7) % 7];

export default function Sill() {
  const all = useUndo<Plant[]>(sill), [day, skip] = useState(start), [tab, go] = useState<'Today' | 'Sill' | 'New'>('Today'), [open, see] = useState<number | null>(null), [name, call] = useState(''), [kind, grow] = useState<Kind>('Fern'), [place, stand] = useState(''), [told, tell] = useState(''), top = useRef<HTMLDivElement>(null), moved = useRef(false);
  const list = all.now, dry = thirsty(list, day), next = dry[0], p = list.find((x) => x.id === open), soon = order(list, day).filter((x) => until(x, day) > 0)[0], h = p && habit(p);
  useEffect(() => { if (moved.current) { top.current?.scrollTo(0, 0); top.current?.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true }); } }, [tab, open]);
  const to = (t: typeof tab, id: number | null = null) => { moved.current = true; go(t); see(id); tell(''); };
  const pour = (id: number) => { all.set((l) => water(l, id, day)); tell(`${list.find((x) => x.id === id)!.name} has had a drink.`); };
  const add = (e: React.FormEvent) => { e.preventDefault(); if (!name.trim()) return tell('Give it a name first.'); const id = Math.max(0, ...list.map((x) => x.id)) + 1; all.set((l) => [...l, { id, name: name.trim(), kind, place: place.trim() || 'Somewhere light', every: usual[kind], last: day, log: [day] }]); call(''); stand(''); to('Sill', id); };
  const undo = all.can && <button type="button" className={css.undo} onClick={() => { all.undo(); tell('Taken back.'); }}>Undo</button>;
  return <div className={`${css.app} ${nunito.className}`}>
    <div className={css.beside}><h3>The app speaks up<br />once a day, or not at all.</h3><p>It’s {named(day)}. {dry.length ? `${dry.length === 1 ? 'One plant wants' : dry.length + ' plants want'} water.` : 'Nobody wants water, so your phone would stay quiet.'}</p><div><button type="button" onClick={() => { skip(day + 1); tell(''); }}>Skip to {named(day + 1)}</button>{day > start && <button type="button" onClick={() => { skip(start); all.set((l) => l.map((x) => ({ ...x, last: Math.min(x.last, start), log: x.log.filter((d) => d <= start).length ? x.log.filter((d) => d <= start) : [Math.min(x.last, start)] }))); tell(''); }}>Back to {named(start)}</button>}</div></div>
    <div className={css.phone}><div className={css.view}>
      <div className={css.status} aria-hidden="true"><b>9:41</b><i /><span>{named(day).slice(0, 3)}</span></div>
      <div className={css.scroll} ref={top}>
        {p ? <div className={css.one}>
          <button type="button" className={css.back} onClick={() => to('Sill')}>The sill</button>
          <div className={css.big}><Leaves kind={p.kind} d={droop(p, day)} hot={p === next} /></div>
          <h3 tabIndex={-1}>{p.name}</h3><p>{p.kind}, {p.place.charAt(0).toLowerCase() + p.place.slice(1)}. {say(p, day)}.</p>
          <button type="button" className={css.pour} disabled={p.last === day} onClick={() => pour(p.id)}>{p.last === day ? 'Watered today' : 'I watered it'}</button>
          <div className={css.every}><span>Water every</span><button type="button" aria-label="One day sooner" disabled={p.every < 2} onClick={() => all.set((l) => l.map((x) => (x.id === p.id ? { ...x, every: x.every - 1 } : x)))}>−</button><output>{p.every} {p.every === 1 ? 'day' : 'days'}</output><button type="button" aria-label="One day later" disabled={p.every > 59} onClick={() => all.set((l) => l.map((x) => (x.id === p.id ? { ...x, every: x.every + 1 } : x)))}>+</button></div>
          {h && <p className={css.habit}>You really water it every {h} days. <button type="button" onClick={() => all.set((l) => l.map((x) => (x.id === p.id ? { ...x, every: h } : x)))}>Use {h}</button></p>}
          <h4>Last drinks</h4><ol>{p.log.slice(0, 4).map((d, i) => <li key={i}><b>{d === day ? 'Today' : d === day - 1 ? 'Yesterday' : `${day - d} days ago`}</b><span>{named(d)}</span></li>)}</ol>
          <button type="button" className={css.undo} onClick={() => { all.set((l) => l.filter((x) => x.id !== p.id)); to('Sill'); tell(`${p.name} is off the sill.`); }}>Take it off the sill</button>{undo}
        </div>
        : tab === 'Today' ? <div className={css.today}>
          <p>{named(day)}</p><h3 tabIndex={-1}>{next ? <>{next.name} is thirsty.</> : list.length ? 'Nobody’s thirsty.' : 'Nothing to water.'}</h3>
          <button type="button" className={css.big} onClick={() => { const x = next ?? order(list, day)[0]; if (x) to('Sill', x.id); else to('New'); }} aria-label={next ? `Open ${next.name}` : 'Open the sill'}>{(next ?? soon ?? list[0]) && <Leaves kind={(next ?? soon ?? list[0]).kind} d={next ? droop(next, day) : 0} hot={!!next} />}</button>
          <p>{next ? `${say(next, day)}. ${next.place}.` : soon ? `${soon.name} is next, on ${named(day + until(soon, day))}.` : 'Add one and it’ll tell you when.'}</p>
          {next ? <button type="button" className={css.pour} onClick={() => pour(next.id)}>I watered {next.name}</button> : undo}
          {dry.length > 1 && <p className={css.then}>Then {dry.slice(1).map((x) => x.name).join(', ')}.</p>}
        </div>
        : tab === 'Sill' ? <div className={css.sill}><h3 tabIndex={-1}>{list.length ? `${list.length} on the sill` : 'An empty sill'}</h3><ul>{order(list, day).map((x) => <li key={x.id}><button type="button" onClick={() => to('Sill', x.id)}><Leaves kind={x.kind} d={droop(x, day)} hot={x === next} /><b>{x.name}</b><span>{say(x, day)}</span></button></li>)}</ul>{undo}</div>
        : <form className={css.new} onSubmit={add}><h3 tabIndex={-1}>Who’s this?</h3><div className={css.big}><Leaves kind={kind} d={0} /></div><label>Its name<input value={name} maxLength={18} placeholder="Gordon the second" onChange={(e) => call(e.target.value)} /></label><fieldset><legend>What is it?</legend>{(Object.keys(usual) as Kind[]).map((k) => <label key={k}><input type="radio" name="sl-kind" checked={kind === k} onChange={() => grow(k)} />{k}</label>)}</fieldset><label>Where does it live?<input value={place} maxLength={22} placeholder="Kitchen window" onChange={(e) => stand(e.target.value)} /></label><p>Most of these drink every {usual[kind]} days. You can change that later.</p><button className={css.pour}>Put it on the sill</button></form>}
        <p role="status" className={css.told}>{told}</p>
      </div>
      <nav aria-label="Sill">{(['Today', 'Sill', 'New'] as const).map((t) => <button key={t} type="button" aria-current={tab === t ? 'page' : undefined} onClick={() => to(t)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={{ Today: 'M12 3C8 9 6 12 6 15a6 6 0 0 0 12 0c0-3-2-6-6-12Z', Sill: 'M3 20h18M7 20v-6h10v6M12 14V7M12 9C8 9 7 6 7 4c4 0 5 2 5 5Zm0 1c4 0 5-2 5-4-4 0-5 2-5 4Z', New: 'M12 5v14M5 12h14' }[t]} fill={t === 'Today' && tab === t ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>{t}</button>)}</nav>
    </div></div>
  </div>;
}
