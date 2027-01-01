'use client';
import { useState } from 'react';
import { instrument } from '../fonts';
import { useUndo } from '../kit';
import { Back, Find, Pair, Phone, Web, useSay, type Look } from '../pair/Pair';
import ui from '../pair/pair.module.css';
import { Bike } from './Bike';
import { answer, ask, bill, collect, day, did, find, finds, finish, stage, tick, type Job } from './logic';
import css from './app.module.css';

const look: Look = { bg: '#eceae1', side: '#21392f', words: '#f3f1ea', on: '#f3f1ea', onWords: '#18211d', main: '#21392f', pocket: '#eceae1' };
const shelf: [string, number, number][] = [['Inner tube', 7, 24], ['Chain', 32, 3], ['Brake blocks', 14, 11], ['Cables', 18, 8], ['Sealant', 12, 1], ['Cassette', 48, 4]];
const many = ['No bikes', 'One bike', 'Two bikes', 'Three bikes', 'Four bikes'];
const first = (j: Job) => j.owner.split(' ')[0];

export default function Spoke() {
  const s = useUndo({ jobs: day, shelf }), { jobs, shelf: parts } = s.now, set = (f: (all: Job[]) => Job[]) => s.set((w) => ({ ...w, jobs: f(w.jobs) }));
  const [tab, go] = useState<'today' | 'bikes' | 'parts'>('today'), [on, open] = useState(315), [q, seek] = useState(''), [pocket, pgo] = useState<'mine' | 'done'>('mine'), [held, hold] = useState<number | null>(null), [finding, look4] = useState(false), [said, say] = useSay();
  const j = jobs.find((x) => x.id === on)!, b = bill(j), asked = jobs.filter((x) => x.stage === 'asked').length, mine = jobs.filter((x) => x.who === 'Theo' && !['ready', 'gone'].includes(x.stage)), p = mine.find((x) => x.id === held), hits = find(jobs, q);
  const reply = (yes: boolean) => { set((l) => answer(l, j.id, yes)); say(yes ? `${j.who} can carry on. $${j.found!.cost} is on the bill.` : `${j.who} knows to leave it.`); };
  const side = <div className={ui.side} key={j.id}>
    <Bike kind={j.kind} colour={j.colour} /><p>Number {j.id}. {stage[j.stage]}</p><h4>{j.work}</h4><p>{j.bike}<br />{j.owner}</p>
    {j.stage === 'asked' && j.found && <div className={ui.hot}><b>{j.found.what}. A new one is ${j.found.cost}.</b><button type="button" className={ui.b} onClick={() => reply(true)}>{first(j)} said yes</button><button type="button" className={`${ui.b} ${ui.ghost}`} onClick={() => reply(false)}>{first(j)} said no</button></div>}
    <div className={ui.rows}>{j.parts.map(([n, c]) => <p key={n}><span>{n}</span><b>${c}</b></p>)}<p><span>Labour</span><b>${b.labour}</b></p><p data-sum=""><span>Total</span><b>${b.all}</b></p></div>
    {j.stage === 'ready' && <button type="button" className={ui.b} onClick={() => { set((l) => collect(l, j.id)); say(`${first(j)} paid $${b.all} and rode off.`); }}>Take ${b.all}</button>}
  </div>;

  return <Pair look={look} font={instrument.className} said={said}
    web={<Web who={['Ana', 'Front desk']} undo={s} at={tab} go={go} title={{ today: 'Thursday', bikes: 'Every bike', parts: 'Parts' }[tab]}
      logo={<><svg viewBox="0 0 40 40" width="34" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="5" />{[0, 45, 90, 135].map((d) => <path key={d} d="M5 20H35" stroke="currentColor" strokeWidth="2.5" transform={`rotate(${d} 20 20)`} />)}</svg><b>Spoke</b></>}
      tabs={[['today', 'Today', 'board', asked], ['bikes', 'Every bike', 'list'], ['parts', 'Parts', 'box']]}
      tools={tab === 'bikes' ? <Find q={q} set={seek} label="Name, bike or number" /> : tab === 'today' ? <p>{jobs.filter((x) => x.stage === 'ready').length} ready to collect</p> : <p>{parts.filter((x) => x[2] < 4).length} running low</p>}>
      {tab === 'today' && <div className={ui.split}><div className={css.board}>{(['waiting', 'working', 'ready'] as const).map((k) => { const l = jobs.filter((x) => x.stage === k || (k === 'working' && x.stage === 'asked')); return <section key={k}><h4 className={ui.sub}>{stage[k]}<span>{l.length}</span></h4>{l.map((x) => <button key={x.id} type="button" className={css.job} data-hot={x.stage === 'asked' || undefined} aria-pressed={on === x.id} onClick={() => open(x.id)}><Bike kind={x.kind} colour={x.colour} /><b>{x.work}</b><span>{x.owner}</span><span><em>{x.who}</em>{x.stage === 'asked' ? 'Waiting' : x.stage === 'working' ? `${did(x)} of ${x.steps.length}` : x.due}</span></button>)}{!l.length && <p className={css.none}>Nothing here.</p>}</section>; })}</div>{side}</div>}
      {tab === 'bikes' && <div className={ui.split}><table className={ui.table}><thead><tr><th>Bike</th><th>Owner</th><th>Work</th><th>Where it is</th></tr></thead><tbody>{hits.map((x) => <tr key={x.id} aria-selected={on === x.id}><td className={css.cell}><Bike kind={x.kind} colour={x.colour} /><button type="button" onClick={() => open(x.id)}>{x.bike}</button></td><td>{x.owner}</td><td>{x.work}</td><td>{stage[x.stage]}</td></tr>)}{!hits.length && <tr><td colSpan={4}>Nothing for “{q.trim()}”.</td></tr>}</tbody></table>{side}</div>}
      {tab === 'parts' && <table className={ui.table}><thead><tr><th>Part</th><th>Price</th><th>On the shelf</th><th><span className="sr">Add more</span></th></tr></thead><tbody>{parts.map(([n, c, left]) => <tr key={n}><td><b>{n}</b></td><td>${c}</td><td><div className={css.left}><i style={{ width: left * 2.2 + '%' }} />{left}</div></td><td><button type="button" className={`${ui.b} ${ui.ghost}`} aria-label={`Ten more: ${n}`} disabled={left > 30} onClick={() => { s.set((w) => ({ ...w, shelf: w.shelf.map((x) => (x[0] === n ? [x[0], x[1], x[2] + 10] : x)) })); say(`Ten more on the shelf: ${n.toLowerCase()}.`); }}>Ten came in</button></td></tr>)}</tbody></table>}
    </Web>}
    phone={<Phone at={pocket} go={(t) => { pgo(t); hold(null); look4(false); }} screen={pocket + held + finding} tabs={[['mine', 'My jobs', 'list', mine.length], ['done', 'Finished', 'done']]}
      bar={p && !finding && p.stage !== 'asked' && (did(p) === p.steps.length ? <button type="button" className={ui.b} onClick={() => { set((l) => finish(l, p.id)); hold(null); open(p.id); say(`Number ${p.id} is ready. Theo just finished it.`); }}>It’s ready</button> : <button type="button" className={`${ui.b} ${ui.ghost}`} onClick={() => look4(true)}>I found something</button>)}>
      {pocket === 'done' ? <><h3>Finished</h3>{jobs.filter((x) => x.who === 'Theo' && ['ready', 'gone'].includes(x.stage)).map((x) => <div key={x.id} className={`${ui.tile} ${css.mine}`}><Bike kind={x.kind} colour={x.colour} /><b>{x.work}</b><span>{x.owner}. {stage[x.stage]}</span></div>)}</>
        : p && finding ? <><Back to="Back" go={() => look4(false)} /><h3>What is it?</h3>{finds.map((f) => <button key={f.what} type="button" className={ui.tile} onClick={() => { set((l) => ask(l, p.id, f)); look4(false); open(p.id); go('today'); say(`Theo found something on number ${p.id}.`); }}><b>{f.what}</b><span>${f.cost} for a new one</span></button>)}<p>The front desk asks the owner. The answer shows up here.</p></>
        : p ? <><Back to="My jobs" go={() => hold(null)} /><div className={css.big}><Bike kind={p.kind} colour={p.colour} /></div><h3>{p.work}</h3><p>{p.bike}, {p.owner}</p>{p.stage === 'asked' && <div className={ui.hot}><b>{p.found!.what}.</b><p>Ana is asking {first(p)}. Hold on.</p></div>}<div className={css.steps}>{p.steps.map((x, i) => <label key={x.name} className={ui.check}><input type="checkbox" checked={x.done} disabled={p.stage === 'asked'} onChange={() => set((l) => tick(l, p.id, i))} />{x.name}</label>)}</div></>
        : <><p>Morning, Theo</p><h3>{mine.length ? `${many[mine.length]} today` : 'All done'}</h3>{mine.map((x) => <button key={x.id} type="button" className={`${ui.tile} ${css.mine}`} data-hot={x.stage === 'asked' || undefined} onClick={() => hold(x.id)}><Bike kind={x.kind} colour={x.colour} /><b>{x.work}</b><span>{x.stage === 'asked' ? 'Waiting for an answer' : `${x.bike}, by ${x.due}`}</span><i><u style={{ width: did(x) / x.steps.length * 100 + '%' }} /></i></button>)}</>}
    </Phone>} />;
}
