'use client';
import { useEffect, useState } from 'react';
import { figtree, young } from '../fonts';
import { useUndo } from '../kit';
import { decide, free, fresh, inbox, rate, rooms, rules, run, step, week, type Rules, type State } from './logic';
import css from './app.module.css';

export default function NumberNine() {
  const s = useUndo<State>(() => run(fresh(), rules)), [rule, set] = useState<Rules>(rules), [going, go] = useState(false), [live, show] = useState<State | null>(null), [on, pick] = useState<number | null>(null);
  const now = live ?? s.now, w = going ? null : now.waiting, last = now.booked[now.booked.length - 1], b = now.booked.find((x) => x.id === on) ?? last, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, over = !now.queue.length && !w && !going;
  // Each booking is shown going in, then the whole run is one step to take back.
  useEffect(() => {
    if (!going || !live) return;
    const next = step(live, rule), id = setTimeout(() => { if (next === live) { s.set(live); show(null); go(false); } else { show(next); pick(null); } }, next === live ? 120 : 420);
    return () => clearTimeout(id);
  }, [going, live, rule]); // eslint-disable-line react-hooks/exhaustive-deps
  const let_ = (from: State) => { if (calm()) { s.set(run(from, rule)); pick(null); } else { show(from); go(true); } };
  const answer = (what: number | 'let in' | 'say no') => { const n = decide(s.now, rule, what); if (n !== s.now) let_(n); };
  const mine = now.booked.filter((x) => x.by === 'you').length + now.turned.length, done = now.booked.reduce((t, x) => t + x.jobs.length, 0);
  return <div className={`${css.app} ${figtree.className} ${young.variable}`}>
    <section className={css.in} aria-label="Bookings that came in">
      <h3>Number <br />Nine</h3>
      <p>{now.queue.length ? `${now.queue.length} ${now.queue.length === 1 ? 'booking is' : 'bookings are'} at the door.` : 'The door is quiet.'}</p>
      <ul>{now.queue.map((x) => <li key={x.id}><b>{x.who}</b><span>{rooms[x.room]}, {week[x.from]} for {x.nights} nights</span></li>)}</ul>
      <div>{now.queue.length > 0 && !w && <button type="button" className={css.main} disabled={going} onClick={() => let_(s.now)}>{going ? 'Letting them in' : now.booked.length ? 'Carry on' : 'Let them in'}</button>}{s.can && !going && <button type="button" onClick={() => { s.undo(); pick(null); }}>Undo</button>}</div>
    </section>
    <section className={css.house} aria-label="The week">
      <div className={css.week}><i />{week.map((d) => <b key={d}>{d}</b>)}
        {rooms.map((r, k) => <div key={r} className={css.room} style={{ gridRow: k + 2 }}><b>{r}</b><svg viewBox="0 0 70 44" aria-hidden="true"><path d="M4 42V14h7v12h48V20h7v22h-6v-6H11v6Z" fill="#21392f" /><path d="M14 26v-7q0-4 5-4h9q5 0 5 4v7Z" fill="#fdfcf6" /><path d="M31 26v-6h21q7 0 7 6Z" fill={['#b9a88f', '#7f978a', '#a9bcb0'][k]} /></svg></div>)}
        {rooms.flatMap((r, k) => week.map((d, i) => <i key={r + d} className={css.night} style={{ gridRow: k + 2, gridColumn: i + 2 }} />))}
        {now.booked.map((x) => <button key={x.id} type="button" className={css.stay} data-you={x.by === 'you' || undefined} aria-pressed={b?.id === x.id} style={{ gridRow: x.room + 2, gridColumn: `${x.from + 2} / span ${Math.min(x.nights, 7 - x.from)}` }} onClick={() => pick(x.id)}><b>{x.who}</b><span>{x.by === 'you' ? 'You decided' : x.guests === 1 ? 'One guest' : x.guests + ' guests'}</span></button>)}
        {w && <div className={css.clash} style={{ gridRow: w.b.room + 2, gridColumn: `${w.b.from + 2} / span ${Math.min(w.b.nights, 7 - w.b.from)}` }}>{w.b.who}</div>}
      </div>
      <div className={css.ask} role="status" data-on={w ? '' : undefined}>
        {w ? <><div><h4>{w.kind === 'deposit' ? `${w.b.who} hasn’t paid enough.` : `Two guests, one ${rooms[w.b.room]}.`}</h4><p>{w.why} {w.b.note && `${w.b.who.split(' ')[0]} wrote: “${w.b.note}”`}{w.kind === 'full' && ' No other room is free.'}</p></div><div>{w.kind === 'deposit' ? <button type="button" onClick={() => answer('let in')}>Let them in anyway</button> : free(now, w.b).map((r) => <button key={r} type="button" onClick={() => answer(r)}>Offer the {rooms[r]}</button>)}<button type="button" onClick={() => answer('say no')}>Say sorry, and no</button></div></>
          : <div><h4>{over ? `All ${inbox.length} are settled.` : going ? 'It’s doing the rounds.' : now.booked.length ? 'Ready to carry on.' : 'Nothing needs you yet.'}</h4><p>{over ? `${done} small jobs did themselves. ${mine ? `You made ${mine} ${mine === 1 ? 'decision' : 'decisions'}.` : 'Nobody asked you anything.'}` : 'If something is odd, it stops here and asks.'}</p></div>}
      </div>
      <div className={css.under}>
        <div><h4>{b ? `What happened for ${b.who}` : 'What happens for each booking'}</h4><ol>{b ? (b.jobs.length ? b.jobs.map((j) => <li key={j}>{j}</li>) : <li>Nothing. Every job is switched off.</li>) : <li>Nobody has been let in yet.</li>}</ol></div>
        <fieldset><legend>The house rules</legend>
          <label className={css.slide}>Ask me if they’ve paid under {rule.deposit}%<input type="range" min="0" max="50" step="5" value={rule.deposit} disabled={going} onChange={(e) => set({ ...rule, deposit: +e.target.value })} /></label>
          {([['text', 'Text the guest'], ['clean', 'Tell the cleaner'], ['invoice', 'Send the bill']] as const).map(([k, n]) => <label key={k}><input type="checkbox" checked={rule[k]} disabled={going} onChange={(e) => set({ ...rule, [k]: e.target.checked })} />{n}</label>)}
          <small>A night is ${rate}. New rules count from the next booking. Nothing is really sent.</small></fieldset>
      </div>
    </section>
  </div>;
}
