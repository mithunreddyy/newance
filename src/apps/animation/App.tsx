'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { grotesk } from '../fonts';
import { save, useUndo } from '../kit';
import { Pair, Phone, Pick, Web, useSay, type Look } from '../pair/Pair';
import ui from '../pair/pair.module.css';
import { House } from './House';
import { caption, early, end, film, leave, notes, quick, settle, shift, timings, type Clip, type Ease, type Note } from './logic';
import css from './app.module.css';

const look: Look = { bg: '#e6e4dc', side: '#26352f', words: '#f3f1ea', on: '#f3f1ea', onWords: '#18211d', main: '#18211d', pocket: '#eceae1' };
const secs = (t: number) => (t / 10).toFixed(1);

export default function HeatMoved() {
  const s = useUndo<{ clips: Clip[]; notes: Note[] }>({ clips: film, notes }), film_ = s.now.clips, said_ = s.now.notes, cut = (f: (l: Clip[]) => Clip[]) => s.set((w) => { const clips = f(w.clips); return clips === w.clips ? w : { ...w, clips }; }), write = (f: (l: Note[]) => Note[]) => s.set((w) => ({ ...w, notes: f(w.notes) }));
  const [live, pull] = useState<Clip[] | null>(null), [t, seek] = useState(58), [on, pick] = useState('pipe'), [going, run] = useState(false), [speed, pace] = useState(1), lane = useRef<HTMLDivElement>(null), now = useRef(58);
  const [tab, go] = useState<'edit' | 'notes'>('edit'), [pocket, pgo] = useState<'watch' | 'notes'>('watch'), [own, type] = useState(''), [said, say] = useSay(), open = said_.filter((n) => !n.done).length;
  const list = live ?? film_, sel = list.find((c) => c.id === on)!, odd = early(list), to = (v: number) => { now.current = Math.max(0, Math.min(end, v)); seek(now.current); };
  useEffect(() => {
    if (!going) return;
    let id = 0, was = 0;
    const step = (ms: number) => { if (was) to(now.current + (ms - was) / 100 * speed); was = ms; if (now.current >= end) run(false); else id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [going, speed]);
  const play = () => { if (now.current >= end) to(0); run(!going); };
  const edit = (c: Clip) => cut((l) => l.map((x) => (x.id === c.id && JSON.stringify(x) !== JSON.stringify(c) ? c : x)).some((x, i) => x !== l[i]) ? l.map((x) => (x.id === c.id ? c : x)) : l);
  const grab = (e: PointerEvent<HTMLElement>, c: Clip) => {
    const edge = ((e.target as HTMLElement).dataset.edge ?? 'all') as 'all' | 'start' | 'stop', x = e.clientX, w = lane.current!.clientWidth, el = e.currentTarget; let next = c;
    pick(c.id); el.setPointerCapture(e.pointerId);
    const move = (m: globalThis.PointerEvent) => { next = shift(c, (m.clientX - x) / w * end, edge); pull(film_.map((k) => (k.id === c.id ? next : k))); };
    const done = (m: globalThis.PointerEvent) => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', done); el.removeEventListener('pointercancel', done); pull(null); if (m.type === 'pointerup') edit(next); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', done); el.addEventListener('pointercancel', done);
  };
  const say_ = (w: string) => { if (!w.trim()) return; run(false); write((l) => leave(l, now.current, w)); type(''); say(`Ines left a note at ${secs(now.current)}.`); };
  const play_ = <button type="button" className={`${ui.b} ${css.play}`} onClick={play}>{going ? 'Pause' : t >= end ? 'Play again' : 'Play'}</button>;
  const place = (label: string) => <input type="range" min="0" max={end} step=".5" value={t} aria-label={label} aria-valuetext={`${secs(t)} seconds`} onChange={(e) => { run(false); to(+e.target.value); }} />;
  const list_ = (who: 'web' | 'phone') => said_.length ? said_.map((n) => <div key={n.id} className={css.note} data-done={n.done || undefined}><button type="button" onClick={() => { run(false); to(n.t); if (who === 'phone') pgo('watch'); else go('edit'); }}>{secs(n.t)}</button><p><b>{n.says}</b>{n.done ? 'Fixed' : who === 'web' ? `From ${n.who}` : 'With the animator'}</p>{who === 'web' && <button type="button" className={`${ui.b} ${ui.ghost}`} onClick={() => { write((l) => settle(l, n.id)); say(n.done ? 'Open again.' : 'Ines’s phone says it’s fixed.'); }}>{n.done ? 'Open it again' : 'It’s fixed'}</button>}</div>) : <p>No notes yet.</p>;

  return <Pair look={look} font={grotesk.className} said={said}
    web={<Web who={['Bo', 'Animator']} undo={s} at={tab} go={go} logo={<><svg viewBox="0 0 40 40" width="32" aria-hidden="true"><path d="M4 20L20 6l16 14v14H4Z" fill="none" stroke="#f3f1ea" strokeWidth="4" strokeLinejoin="round" /><path d="M12 27q4-5 8 0t8 0" stroke="#f3f1ea" strokeWidth="4" fill="none" strokeLinecap="round" /></svg><b className={css.name}>Heat, moved</b></>} title={tab === 'edit' ? 'The film' : 'Notes'}
      tabs={[['edit', 'The film', 'play'], ['notes', 'Notes', 'talk', open]]} tools={<button type="button" className={`${ui.b} ${ui.ghost}`} onClick={() => { save(timings(film_), 'heat-moved.css', 'text/css'); say('heat-moved.css is in your downloads.'); }}>Save the timings</button>}>
      {tab === 'edit' ? <><div className={css.screen} role="img" aria-label={`The film at ${secs(t)} seconds. ${caption(list, t)}`}><House clips={list} t={t} /><p>{caption(list, t)}</p></div>
        <div className={css.controls}>{play_}<output>{secs(t)}<small> of 10 s</small></output>{place('Place in the film')}<Pick label="Speed" of={['Half', 'Real', 'Double'] as const} at={speed === .5 ? 'Half' : speed === 1 ? 'Real' : 'Double'} set={(v) => pace({ Half: .5, Real: 1, Double: 2 }[v])} /></div>
        <div className={css.time}><ul>{list.map((c) => <li key={c.id}><button type="button" aria-pressed={on === c.id} onClick={() => pick(c.id)}>{c.name}</button></li>)}<li>Notes</li></ul>
          <div ref={lane} className={css.lanes}>{list.map((c) => <div key={c.id}><button type="button" className={css.clip} data-on={on === c.id || undefined} data-odd={odd?.[0] === c.id || undefined} style={{ left: c.from + '%', width: c.long + '%' }} aria-label={`${c.name}, starts at ${c.from / 10} seconds and lasts ${c.long / 10}. Arrow keys move it. With shift, they change its length.`} onPointerDown={(e) => grab(e, c)} onFocus={() => pick(c.id)} onKeyDown={(e) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); edit(shift(c, by, e.shiftKey ? 'stop' : 'all')); } }}><i data-edge="start" /><i data-edge="stop" /></button></div>)}
            <div>{said_.map((n) => <button key={n.id} type="button" className={css.pin} data-done={n.done || undefined} style={{ left: n.t + '%' }} aria-label={`Note at ${secs(n.t)}: ${n.says}${n.done ? ', fixed' : ''}`} title={n.says} onClick={() => { run(false); to(n.t); say(`${n.who}: “${n.says}”`); }} />)}</div><b style={{ left: t / end * 100 + '%' }} /></div></div>
        <div className={css.foot}><p role="status">{odd ? odd[1] : `${sel.name}: starts at ${secs(sel.from)}, lasts ${secs(sel.long)}.`}</p><Pick label={`How ${sel.name.toLowerCase()} moves`} of={['Steady', 'Soft landing', 'Slow start'] as const} at={sel.ease} set={(ease: Ease) => edit({ ...sel, ease })} /></div></>
        : <div className={css.notes}>{list_('web')}</div>}
    </Web>}
    phone={<Phone at={pocket} go={pgo} screen={pocket} tabs={[['watch', 'Watch', 'play'], ['notes', 'My notes', 'talk', said_.filter((n) => n.done).length]]}>
      {pocket === 'watch' ? <><div className={css.tall} role="img" aria-label={`The film at ${secs(t)} seconds. ${caption(list, t)}`}><House clips={list} t={t} near /><p>{caption(list, t)}</p></div>{place('Place in the film, on the phone')}<div className={css.two}>{play_}<output>{secs(t)}</output></div><h4>Leave a note at {secs(t)}</h4><div className={css.quick}>{quick.map((x) => <button key={x} type="button" onClick={() => say_(x)}>{x}</button>)}</div><form className={css.own} onSubmit={(e) => { e.preventDefault(); say_(own); }}><input aria-label="Your own note" placeholder="Or say it yourself" value={own} maxLength={60} onChange={(e) => type(e.target.value)} /><button className={ui.b} disabled={!own.trim()}>Leave it</button></form></>
        : <><h3>My notes</h3>{list_('phone')}</>}
    </Phone>} />;
}
