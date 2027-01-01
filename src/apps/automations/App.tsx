'use client';
import { useEffect, useState } from 'react';
import { figtree, young } from '../fonts';
import { useUndo } from '../kit';
import { Pair, Phone, Web, useSay, type Look } from '../pair/Pair';
import ui from '../pair/pair.module.css';
import { decide, free, fresh, inbox, rate, rooms, rules, run, step, week, type Rules, type State } from './logic';
import css from './app.module.css';

const look: Look = { bg: '#dfdcd1', side: '#cdb89c', words: '#18211d', on: '#18211d', onWords: '#f3f1ea', main: '#18211d', pocket: '#efebe0', face: 'var(--young)', weight: 400 };

export default function NumberNine() {
  const s = useUndo<{ house: State; rule: Rules }>(() => ({ house: run(fresh(), rules), rule: rules })), { rule } = s.now, [going, go] = useState(false), [live, show] = useState<State | null>(null), [on, pick] = useState<number | null>(null);
  const [tab, turn] = useState<'week' | 'rules'>('week'), [pocket, pgo] = useState<'now' | 'did' | 'door'>('now'), [said, say] = useSay();
  const now = live ?? s.now.house, w = going ? null : now.waiting, last = now.booked[now.booked.length - 1], b = now.booked.find((x) => x.id === on) ?? last, over = !now.queue.length && !w && !going, keep = (house: State) => s.set((x) => ({ ...x, house })), set = (c: Partial<Rules>) => s.set((x) => ({ ...x, rule: { ...x.rule, ...c } }));
  // Each booking is shown going in, then the whole run is one step to take back.
  useEffect(() => {
    if (!going || !live) return;
    const next = step(live, rule), id = setTimeout(() => { if (next === live) { keep(live); show(null); go(false); } else { show(next); pick(null); } }, next === live ? 120 : 420);
    return () => clearTimeout(id);
  }, [going, live, rule]); // eslint-disable-line react-hooks/exhaustive-deps
  const let_ = (from: State) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { keep(run(from, rule)); pick(null); } else { show(from); go(true); } };
  const answer = (what: number | 'let in' | 'say no') => { const n = decide(now, rule, what); if (n !== now) { let_(n); say(what === 'say no' ? `${w!.b.who} had a kind no.` : `${w!.b.who} is in the ${rooms[typeof what === 'number' ? what : w!.b.room]}.`); } };
  const mine = now.booked.filter((x) => x.by === 'you').length + now.turned.length, done = now.booked.reduce((t, x) => t + x.jobs.length, 0);
  const title = w && (w.kind === 'deposit' ? `${w.b.who} hasn’t paid enough.` : `Two guests, one ${rooms[w.b.room]}.`);
  const why = w && <>{w.why} {w.b.note && `${w.b.who.split(' ')[0]} wrote: “${w.b.note}”`}{w.kind === 'full' && ' No other room is free.'}</>;
  const ways = w && <>{w.kind === 'deposit' ? <button type="button" className={ui.b} onClick={() => answer('let in')}>Let them in anyway</button> : free(now, w.b).map((r) => <button key={r} type="button" className={ui.b} onClick={() => answer(r)}>Offer the {rooms[r]}</button>)}<button type="button" className={`${ui.b} ${ui.ghost}`} onClick={() => answer('say no')}>Say sorry, and no</button></>;

  return <Pair look={look} font={`${figtree.className} ${young.variable}`} said={said}
    web={<Web who={['Dot', 'The owner']} undo={going ? { can: false, undo: s.undo } : s} at={tab} go={turn} logo={<b className={css.name}>Number<br />Nine</b>} title={tab === 'week' ? 'This week' : 'House rules'} tabs={[['week', 'The week', 'day', w ? 1 : 0], ['rules', 'House rules', 'sums']]}
      tools={tab === 'week' && <>{<p>{now.queue.length ? `${now.queue.length} at the door` : 'The door is quiet'}</p>}{now.queue.length > 0 && !w && <button type="button" className={ui.b} disabled={going} onClick={() => let_(now)}>{going ? 'Letting them in' : 'Carry on'}</button>}</>}>
      {tab === 'week' ? <div className={css.house}>
      <div className={css.week}><i />{week.map((d) => <b key={d}>{d}</b>)}
        {rooms.map((r, k) => <div key={r} className={css.room} style={{ gridRow: k + 2 }}><b>{r}</b><svg viewBox="0 0 70 44" aria-hidden="true"><path d="M4 42V14h7v12h48V20h7v22h-6v-6H11v6Z" fill="#21392f" /><path d="M14 26v-7q0-4 5-4h9q5 0 5 4v7Z" fill="#fdfcf6" /><path d="M31 26v-6h21q7 0 7 6Z" fill={['#b9a88f', '#7f978a', '#a9bcb0'][k]} /></svg></div>)}
        {rooms.flatMap((r, k) => week.map((d, i) => <i key={r + d} className={css.night} style={{ gridRow: k + 2, gridColumn: i + 2 }} />))}
        {now.booked.map((x) => <button key={x.id} type="button" className={css.stay} data-you={x.by === 'you' || undefined} aria-pressed={b?.id === x.id} style={{ gridRow: x.room + 2, gridColumn: `${x.from + 2} / span ${Math.min(x.nights, 7 - x.from)}` }} onClick={() => pick(x.id)}><b>{x.who}</b><span>{x.by === 'you' ? 'You decided' : x.guests === 1 ? 'One guest' : x.guests + ' guests'}</span></button>)}
        {w && <div className={css.clash} style={{ gridRow: w.b.room + 2, gridColumn: `${w.b.from + 2} / span ${Math.min(w.b.nights, 7 - w.b.from)}` }}>{w.b.who}</div>}
      </div>
        <div className={css.ask} data-on={w ? '' : undefined}>{w ? <><div><h4>{title}</h4><p>{why}</p></div><div>{ways}</div></> : <div><h4>{over ? `All ${inbox.length} are settled.` : going ? 'It’s doing the rounds.' : 'Ready to carry on.'}</h4><p>{over ? `${done} small jobs did themselves. ${mine ? `You made ${mine} ${mine === 1 ? 'decision' : 'decisions'}.` : 'Nobody asked you anything.'}` : 'If something is odd, it stops and asks.'}</p></div>}</div>
        <div><h4 className={ui.sub}>{b ? `What happened for ${b.who}` : 'Nobody has been let in yet.'}</h4><ol className={css.jobs}>{b && (b.jobs.length ? b.jobs.map((j) => <li key={j}>{j}</li>) : <li>Nothing. Every job is switched off.</li>)}</ol></div></div>
        : <div className={css.rules}><label>Ask me if they’ve paid under <b>{rule.deposit}%</b><input type="range" min="0" max="50" step="5" value={rule.deposit} disabled={going} onChange={(e) => set({ deposit: +e.target.value })} /></label>{([['text', 'Text the guest', 'What day, and where the key is.'], ['clean', 'Tell the cleaner', 'Which room, and when it’s empty.'], ['invoice', 'Send the bill', 'What’s left to pay, or a receipt.']] as const).map(([k, n, t]) => <label key={k} className={ui.check}><input type="checkbox" checked={rule[k]} disabled={going} onChange={(e) => set({ [k]: e.target.checked })} /><span><b>{n}</b>{t}</span></label>)}<p>A night is ${rate}. New rules count from the next booking. Nothing is really sent.</p></div>}
    </Web>}
    phone={<Phone at={pocket} go={pgo} screen={pocket} tabs={[['now', 'Now', 'bell', w ? 1 : 0], ['did', 'It did', 'done'], ['door', 'The door', 'home', now.queue.length]]} bar={pocket === 'now' && w ? ways : pocket === 'now' && now.queue.length > 0 && <button type="button" className={ui.b} disabled={going} onClick={() => let_(now)}>{going ? 'Letting them in' : 'Carry on'}</button>}>
      {pocket === 'now' && (w ? <><p>It stopped to ask you</p><h3>{title}</h3><div className={css.keys} aria-hidden="true"><Key name={rooms[w.b.room]} hot /></div><p>{why}</p><div className={ui.rows}><p><span>Nights</span><b>{week[w.b.from]}, for {w.b.nights}</b></p><p><span>Guests</span><b>{w.b.guests}</b></p><p><span>Paid</span><b>${w.b.paid}</b></p></div></> : <><p>{going ? 'Working' : 'Nothing needs you'}</p><h3>{over ? 'Put the kettle on.' : going ? 'It’s doing the rounds.' : 'Ready to carry on.'}</h3><div className={css.keys} aria-hidden="true">{rooms.map((r) => <Key key={r} name={r} />)}</div><p role="status">{over ? `All ${inbox.length} are settled, and ${done} small jobs did themselves.` : `${now.queue.length} still at the door.`}</p></>)}
      {pocket === 'did' && <><h3>{done} small jobs</h3>{[...now.booked].reverse().map((x) => <section key={x.id} className={css.did}><h4>{x.who}{x.by === 'you' && ', your call'}</h4>{x.jobs.length ? x.jobs.map((j) => <p key={j}>{j}</p>) : <p>Nothing. Every job is switched off.</p>}</section>)}</>}
      {pocket === 'door' && <><h3>{now.queue.length ? `${now.queue.length} at the door` : 'The door is quiet'}</h3>{now.queue.map((x) => <div key={x.id} className={ui.tile}><b>{x.who}</b><span>{rooms[x.room]}, {week[x.from]} for {x.nights} nights. Paid ${x.paid}</span></div>)}{!now.queue.length && <p>Everybody who asked has an answer.</p>}</>}
    </Phone>} />;
}

/** A room key on its tag. */
function Key({ name, hot }: { name: string; hot?: boolean }) {
  return <svg viewBox="0 0 100 210"><path d="M50 16v34" stroke="#18211d" strokeWidth="3" /><circle cx="50" cy="12" r="9" fill="none" stroke="#18211d" strokeWidth="5" /><path d="M18 62L34 46H66L82 62V150H18Z" fill={hot ? '#ee6038' : '#cdb89c'} /><circle cx="50" cy="60" r="5" fill="#efebe0" /><text x="50" y="112" textAnchor="middle" fontSize="17" fill="#18211d" style={{ fontFamily: 'var(--young)' }}>{name}</text><path d="M50 150v44m0-4h15m-15-13h11" stroke="#18211d" strokeWidth="8" fill="none" /></svg>;
}
