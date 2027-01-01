'use client';
import { useEffect, useRef, useState } from 'react';
import { instrument, newsreader } from '../fonts';
import { useUndo } from '../kit';
import { Pair, Phone, Web, useSay, type Look } from '../pair/Pair';
import ui from '../pair/pair.module.css';
import { answer, guide, never, type Answer, type Line } from './logic';
import css from './app.module.css';

type Turn = { q: string; a: Answer; by?: string };
type Talk = { id: number; who: string; turns: Turn[] };
const turn = (q: string): Turn => ({ q, a: answer(q, guide) });
const start: Talk[] = [
  { id: 1, who: 'Pitch 9', turns: [turn('Can I bring my dog?')] },
  { id: 2, who: 'Pitch 14', turns: [turn('Is the café safe for a nut allergy?')] },
  { id: 3, who: 'Pitch 3', turns: [turn('Can we light a fire tonight?'), turn('What time do the showers stop?')] },
  { id: 4, who: 'Booking 208', turns: [turn('Can I bring my kayak?')] },
];
const tries = ['Where do we park two cars?', 'I’m allergic to nuts. What can I eat?', 'What if I cancel?'];
const open = (t: Turn) => t.a.kind === 'person' && !t.by, waits = (t: Talk) => t.turns.some(open);
const look: Look = { bg: '#dbe1db', side: '#21392f', words: '#f3f1ea', on: '#dbe1db', onWords: '#18211d', main: '#21392f', pocket: '#eef0ea', face: 'var(--news)', weight: 500 };

function Lake() {
  return <svg viewBox="0 0 340 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={css.lake}><path d="M0 0H340V130H0Z" fill="#ccd5cf" /><path d="M0 84L60 34 104 70 160 22 226 74 274 44 340 86V130H0Z" fill="#8fa398" />{[12, 34, 52, 238, 262, 288, 316].map((x, i) => <path key={x} d={`M${x} ${100 - i % 3 * 5}l-13 0 13-34 13 34Zm0-16l-10 0 10-26 10 26Z`} fill="#21392f" />)}<path d="M0 98H340V130H0Z" fill="#44697a" /><path d="M96 110h60M176 118h74" stroke="#eef0ea" strokeWidth="3" strokeLinecap="round" opacity=".7" /><path d="M150 98l24-32 24 32Z" fill="#fdfcf6" /><path d="M166 98l8-16 8 16Z" fill="#21392f" /></svg>;
}

export default function PineLake() {
  const s = useUndo<{ talks: Talk[]; lines: Line[]; never: string[] }>({ talks: start, lines: guide, never }), { talks, lines } = s.now, set = (c: Partial<typeof s.now>) => s.set((w) => ({ ...w, ...c }));
  const [tab, go] = useState<'asked' | 'guide'>('asked'), [on, pick] = useState(2), [q, type] = useState(''), [mine, reply] = useState(''), [edit, change] = useState<number | null>(null), [topic, name] = useState(''), [pocket, pgo] = useState<'ask' | 'camp'>('ask'), [said, say] = useSay(), end = useRef<HTMLDivElement>(null);
  const t = talks.find((x) => x.id === on)!, guest = talks[0], owed = talks.filter(waits), last = t.turns[t.turns.length - 1], lit = last.a.kind === 'found' ? last.a.line.id : 0;
  useEffect(() => { const v = end.current?.parentElement; if (v && guest.turns.length > 1) v.scrollTo({ top: v.scrollHeight }); }, [guest]);
  const ask = (text: string) => { const w = text.trim(); if (!w) return; const a = answer(w, lines, s.now.never); set({ talks: talks.map((x) => (x === guest ? { ...x, turns: [...x.turns, { q: w, a }] } : x)) }); type(''); pick(guest.id); go('asked'); say(a.kind === 'person' ? 'Pitch 9 needs a person.' : `Pitch 9 got an answer, from ${a.line.page.toLowerCase()}.`); };
  const person = (e: React.FormEvent) => { e.preventDefault(); const w = mine.trim(); if (!w) return; set({ talks: talks.map((x) => (x.id === on ? { ...x, turns: x.turns.map((y) => (open(y) ? { ...y, by: w } : y)) } : x)) }); reply(''); say(`${t.who} has your answer.`); };
  const turns = (x: Talk, guestSide: boolean) => x.turns.map((y, i) => <div key={i} className={css.turn}><p className={css.q}>{y.q}</p>{y.a.kind === 'found' ? <div className={css.a}><p>{y.a.line.text}</p><small>From the camp guide, {y.a.line.page.toLowerCase()}</small></div> : y.by ? <div className={css.a}><p>{y.by}</p><small>{guestSide ? 'From the front desk' : 'Answered by you'}</small></div> : <div className={css.a} data-person={!guestSide || undefined}><p>{guestSide ? 'I’ve asked the front desk. They’ll answer you here.' : y.a.why}</p>{!guestSide && <small>The guest knows a person will answer.</small>}</div>}</div>);

  return <Pair look={look} font={`${instrument.className} ${newsreader.variable}`} said={said}
    web={<Web who={['Maren', 'Front desk']} undo={s} at={tab} go={go} logo={<><svg viewBox="0 0 40 40" width="30" aria-hidden="true"><path d="M20 3l12 17h-6l9 13H5l9-13H8ZM17 33h6v6h-6Z" fill="#f3f1ea" /></svg><b>Pine Lake</b></>} title={tab === 'asked' ? 'Questions' : 'The guide'} tabs={[['asked', 'Questions', 'talk', owed.length], ['guide', 'The guide', 'page']]}
      tools={<p role="status">{owed.length ? `${owed.length} ${owed.length === 1 ? 'needs' : 'need'} you` : 'Nobody is waiting for you'}</p>}>
      {tab === 'asked' ? <div className={css.desk}><div>{talks.map((x) => <button key={x.id} type="button" className={`${ui.line} ${css.who}`} aria-pressed={x.id === on} onClick={() => pick(x.id)}><span><b>{x.who}</b>{x.turns[x.turns.length - 1].q}</span>{waits(x) && <i role="img" aria-label="Needs you" />}</button>)}</div>
        <section aria-label={'Talking to ' + t.who}><div className={css.log} role="log" tabIndex={0}>{turns(t, false)}</div>{waits(t) ? <form className={css.reply} onSubmit={person}><label>Answer {t.who} yourself<textarea rows={2} value={mine} maxLength={200} onChange={(e) => reply(e.target.value)} /></label><button className={ui.b} disabled={!mine.trim()}>Send the answer</button></form> : lit ? <p className={css.from}>That’s one line of the guide. <button type="button" className={ui.text} onClick={() => { go('guide'); change(lit); }}>Change the line</button></p> : null}<p className={ui.small}>No AI model runs in this sample. It matches the words of a question to the guide.</p></section></div>
        : <div className={ui.split}><div className={css.guide}>{[...new Set(lines.map((l) => l.page))].map((p) => <section key={p}><h4>{p}</h4>{lines.filter((l) => l.page === p).map((l) => (edit === l.id ? <form key={l.id} onSubmit={(e) => { e.preventDefault(); const v = (new FormData(e.currentTarget).get('line') as string).trim(); set({ lines: v ? lines.map((x) => (x.id === l.id ? { ...x, text: v } : x)) : lines.filter((x) => x.id !== l.id) }); change(null); say('The next answer uses it.'); }}><textarea name="line" aria-label="This line of the guide" rows={3} defaultValue={l.text} maxLength={140} autoFocus /><div><button className={ui.b}>Keep it</button><button type="button" className={ui.text} onClick={() => { set({ lines: lines.filter((x) => x.id !== l.id) }); change(null); }}>Take it out</button></div></form> : <button key={l.id} type="button" onClick={() => change(l.id)} aria-label={`Change: ${l.text}`}>{l.text}</button>))}</section>)}</div>
          <div className={ui.side}><h4>Always for a person</h4><p>It never answers these, whatever the guide says.</p><ul className={ui.rows}>{s.now.never.map((n) => <li key={n}>{n}<button type="button" className={ui.text} aria-label={`Let it answer about ${n}`} onClick={() => set({ never: s.now.never.filter((x) => x !== n) })}>Let it</button></li>)}</ul><form className={css.add} onSubmit={(e) => { e.preventDefault(); const w = topic.trim().toLowerCase().split(/\s+/)[0]; if (w && !s.now.never.includes(w)) set({ never: [...s.now.never, w] }); name(''); }}><input aria-label="Another subject for a person" placeholder="One more word" value={topic} maxLength={16} onChange={(e) => name(e.target.value)} /><button className={ui.b} disabled={!topic.trim()}>Add</button></form></div></div>}
    </Web>}
    phone={<Phone at={pocket} go={pgo} screen={pocket} tabs={[['ask', 'Ask', 'talk'], ['camp', 'The camp', 'page']]}
      bar={pocket === 'ask' && <form className={css.ask} onSubmit={(e) => { e.preventDefault(); ask(q); }}><input aria-label="Ask the camp" placeholder="Ask the camp" value={q} maxLength={120} autoComplete="off" onChange={(e) => type(e.target.value)} /><button className={ui.b} disabled={!q.trim()}>Ask</button></form>}>
      {pocket === 'ask' ? <><Lake /><h3>Pitch 9, by the water</h3>{turns(guest, true)}{guest.turns.length < 4 && <div className={css.tries}>{tries.filter((x) => !guest.turns.some((y) => y.q === x)).map((x) => <button key={x} type="button" onClick={() => ask(x)}>{x}</button>)}</div>}<div ref={end} /></>
        : <><h3>The camp</h3>{[...new Set(lines.map((l) => l.page))].map((p) => <section key={p} className={css.page}><h4>{p}</h4>{lines.filter((l) => l.page === p).map((l) => <p key={l.id}>{l.text}</p>)}</section>)}</>}
    </Phone>} />;
}
