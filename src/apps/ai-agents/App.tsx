'use client';
import { useEffect, useRef, useState } from 'react';
import { instrument, newsreader } from '../fonts';
import { useUndo } from '../kit';
import { answer, guide, never, type Answer, type Line } from './logic';
import css from './app.module.css';

type Turn = { q: string; a: Answer; by?: string };
type Talk = { id: number; who: string; turns: Turn[] };
const say = (q: string): Turn => ({ q, a: answer(q, guide) });
const start: Talk[] = [
  { id: 1, who: 'You', turns: [say('Can I bring my dog?')] },
  { id: 2, who: 'Pitch 14', turns: [say('Is the café safe for a nut allergy?')] },
  { id: 3, who: 'Pitch 3', turns: [say('Can we light a fire tonight?'), say('What time do the showers stop?')] },
  { id: 4, who: 'Booking 208', turns: [say('Can I bring my kayak?')] },
];
const tries = ['What if I cancel?', 'Where do we park two cars?', 'I’m allergic to nuts. What can I eat?'];
const waits = (t: Talk) => t.turns.some((x) => x.a.kind === 'person' && !x.by);

export default function PineLake() {
  const [talks, set] = useState(start), [on, open] = useState(1), [q, type] = useState(''), [mine, reply] = useState(''), book = useUndo<{ lines: Line[]; never: string[] }>({ lines: guide, never }), [edit, change] = useState<number | null>(null), [topic, name] = useState(''), log = useRef<HTMLDivElement>(null);
  const t = talks.find((x) => x.id === on)!, last = t.turns[t.turns.length - 1], lit = last?.a.kind === 'found' ? last.a.line.id : 0, owed = talks.filter(waits), { lines } = book.now;
  useEffect(() => { log.current?.scrollTo({ top: 1e6 }); }, [talks, on]);
  const ask = (text: string) => { const w = text.trim(); if (!w) return; set((l) => l.map((x) => (x.id === on ? { ...x, turns: [...x.turns, { q: w, a: answer(w, lines, book.now.never) }] } : x))); type(''); };
  const person = (e: React.FormEvent) => { e.preventDefault(); const w = mine.trim(); if (!w) return; set((l) => l.map((x) => (x.id === on ? { ...x, turns: x.turns.map((y) => (y.a.kind === 'person' && !y.by ? { ...y, by: w } : y)) } : x))); reply(''); };
  const write = (id: number, text: string) => book.set((b) => ({ ...b, lines: b.lines.map((l) => (l.id === id ? { ...l, text } : l)) }));
  return <div className={`${css.app} ${instrument.className} ${newsreader.variable}`}>
    <nav aria-label="Conversations"><h3>Pine Lake</h3><p role="status">{owed.length ? `${owed.length === 1 ? 'One question needs' : owed.length + ' questions need'} you.` : 'Nobody is waiting for you.'}</p><ul>{talks.map((x) => <li key={x.id}><button type="button" aria-current={x.id === on || undefined} data-wait={waits(x) || undefined} onClick={() => open(x.id)}><b>{x.who}</b><span>{x.turns[x.turns.length - 1]?.q ?? 'Ask it something'}</span></button></li>)}</ul></nav>
    <section className={css.talk} aria-label={'Talking to ' + t.who}>
      <div ref={log} className={css.log} role="log" tabIndex={0}>
        {!t.turns.length && <div className={css.empty}><h4>Ask the front desk.</h4><p>It only knows what’s in the guide. Change the guide and the answers change.</p></div>}
        {t.turns.map((x, i) => <div key={i} className={css.turn}><p className={css.q}>{x.q}</p>{x.a.kind === 'found' ? <div className={css.a}><p>{x.a.line.text}</p><small>From the guide, under {x.a.line.page}</small></div> : <div className={css.a} data-person={!x.by || undefined}><p>{x.by ?? x.a.why}</p><small>{x.by ? 'Answered by a person' : 'Passed to the front desk. The guest has been told.'}</small></div>}</div>)}
      </div>
      {waits(t) ? <form className={css.reply} onSubmit={person}><label>{t.who === 'You' ? 'Be the front desk, and answer it' : `Answer ${t.who} yourself`}<textarea rows={2} value={mine} maxLength={200} onChange={(e) => reply(e.target.value)} /></label><button disabled={!mine.trim()}>Send the answer</button></form>
        : <form className={css.ask} onSubmit={(e) => { e.preventDefault(); ask(q); }}>{t.turns.length < 3 && <div>{tries.map((x) => <button key={x} type="button" onClick={() => ask(x)}>{x}</button>)}</div>}<label><span>Ask as {t.who === 'You' ? 'a guest' : t.who}</span><input value={q} maxLength={120} autoComplete="off" onChange={(e) => type(e.target.value)} /></label><button disabled={!q.trim()}>Ask</button></form>}
      <p className={css.true}>No AI model runs in this sample. It matches the words of a question to the guide.</p>
    </section>
    <aside aria-label="The guide">
      <header><h4>The guide</h4>{book.can && <button type="button" onClick={book.undo}>Undo</button>}</header>
      {[...new Set(lines.map((l) => l.page))].map((p) => <section key={p}><h5>{p}</h5>{lines.filter((l) => l.page === p).map((l) => <div key={l.id} data-lit={l.id === lit || undefined}>{edit === l.id ? <form onSubmit={(e) => { e.preventDefault(); const v = new FormData(e.currentTarget).get('line') as string; if (v.trim()) write(l.id, v.trim()); else book.set((b) => ({ ...b, lines: b.lines.filter((x) => x.id !== l.id) })); change(null); }}><textarea name="line" aria-label="This line of the guide" rows={3} defaultValue={l.text} maxLength={140} autoFocus /><button>Keep it</button><button type="button" onClick={() => { book.set((b) => ({ ...b, lines: b.lines.filter((x) => x.id !== l.id) })); change(null); }}>Take it out</button></form> : <button type="button" onClick={() => change(l.id)} aria-label={`Change: ${l.text}`}>{l.text}</button>}</div>)}</section>)}
      <section className={css.never}><h5>Always for a person</h5><ul>{book.now.never.map((n) => <li key={n}>{n}<button type="button" aria-label={`Let it answer about ${n}`} onClick={() => book.set((b) => ({ ...b, never: b.never.filter((x) => x !== n) }))}>×</button></li>)}</ul><form onSubmit={(e) => { e.preventDefault(); const w = topic.trim().toLowerCase().split(/\s+/)[0]; if (w && !book.now.never.includes(w)) book.set((b) => ({ ...b, never: [...b.never, w] })); name(''); }}><input aria-label="Another subject for a person" placeholder="One more word" value={topic} maxLength={16} onChange={(e) => name(e.target.value)} /><button disabled={!topic.trim()}>Add</button></form></section>
    </aside>
  </div>;
}
