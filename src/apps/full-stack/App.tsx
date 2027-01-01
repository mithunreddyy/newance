'use client';
import { useState } from 'react';
import { dela, figtree } from '../fonts';
import { db, serve, short, type Ask, type Reply } from './logic';
import css from './app.module.css';

type Line = { id: number; ask: Ask; reply: Reply };
const first: Line[] = [{ id: 0, ask: { as: 'guest', method: 'GET', path: '/menu' }, reply: serve(db, { as: 'guest', method: 'GET', path: '/menu' })[1] }];
const stock = { noodles: 'Noodles', broth: 'Broth', eggs: 'Eggs' } as Record<string, string>;

function Bowl({ bag }: { bag: Record<string, number> }) {
  const eggs = Math.min(4, (bag.miso ?? 0) + (bag.double ?? 0) * 2 + (bag.egg ?? 0)), noodles = (bag.miso ?? 0) + (bag.plain ?? 0) + (bag.double ?? 0) > 0;
  return <svg viewBox="0 0 420 230" aria-hidden="true">
    <ellipse cx="214" cy="212" rx="128" ry="11" fill="#18211d" opacity=".18" /><path d="M36 84H384C384 160 318 208 262 208H158C102 208 36 160 36 84Z" fill="#21392f" /><path d="M262 84H384C384 160 318 208 262 208H212C262 186 276 130 262 84Z" fill="#18211d" opacity=".34" /><path d="M58 122Q210 168 362 122" stroke="#ccd5cf" strokeWidth="4" fill="none" opacity=".75" />
    <ellipse cx="210" cy="84" rx="174" ry="38" fill="#fdfcf6" /><ellipse cx="210" cy="87" rx="158" ry="30" fill={noodles ? '#b98a50' : '#e0dbcd'} />
    {noodles && <><g fill="none" stroke="#ecd8a4" strokeWidth="7" strokeLinecap="round">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${88 + i * 7} ${76 + i * 6}q24-${15 - i} 48 0t48 0 48 0 48 0`} />)}</g>{[[262, 70], [276, 78], [254, 82], [284, 90], [268, 96], [296, 80]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="6.500" ry="4" fill={i % 2 ? '#5d7f49' : '#8fa86a'} />)}</>}
    {Array.from({ length: eggs }, (_, i) => <g key={i} transform={`translate(${[128, 316, 176, 226][i]} ${[72, 92, 64, 98][i]}) rotate(${[-12, 10, 6, -4][i]})`}><ellipse cy="4" rx="30" ry="19" fill="#18211d" opacity=".16" /><ellipse rx="30" ry="19" fill="#fdfcf6" /><ellipse rx="14" ry="10" fill="#d9983a" /><ellipse cx="-4" cy="-3" rx="5" ry="3" fill="#f0c27a" /></g>)}
    {noodles && <path d="M330 4L238 84M352 12L254 88" stroke="#8f7350" strokeWidth="7" strokeLinecap="round" />}
  </svg>;
}

export default function LongNoodle() {
  const [d, store] = useState(db), [log, write] = useState(first), [bag, fill] = useState<Record<string, number>>({ miso: 1 }), [table, sit] = useState(2), [said, say] = useState(''), [no, refused] = useState<string | null>(null), [open, read] = useState<number | null>(null);
  const ask = (a: Ask) => { const [next, reply] = serve(d, a); store(next); write((l) => [...l, { id: l.length, ask: a, reply }]); return [next, reply] as const; };
  const total = Object.entries(bag).reduce((t, [id, n]) => t + n * d.dishes.find((x) => x.id === id)!.price, 0), count = Object.values(bag).reduce((a, b) => a + b, 0), mine = d.orders.filter((o) => o.no >= 72);
  const put = (id: string, by: number) => { refused(null); fill((b) => { const n = Math.max(0, Math.min(9, (b[id] ?? 0) + by)), c = { ...b, [id]: n }; if (!n) delete c[id]; return c; }); };
  const order = () => { const [, r] = ask({ as: 'guest', method: 'POST', path: '/orders', body: { table, items: bag } }); if (r.status === 201) { say(`Number ${(r.body as { no: number }).no} is with the kitchen.`); refused(null); fill({}); } else { const e = (r.body as { error: string }).error; refused(e); say(''); } };
  const words = (items: Record<string, number>) => Object.entries(items).map(([id, n]) => `${n} ${d.dishes.find((x) => x.id === id)!.name.toLowerCase()}`).join(', ');
  return <div className={`${css.app} ${figtree.className} ${dela.variable}`}>
    <section className={css.guest} aria-label="What the guest sees">
      <header><h3>Long <br />Noodle</h3><label>Table<select value={table} onChange={(e) => sit(+e.target.value)}>{Array.from({ length: 9 }, (_, i) => <option key={i}>{i + 1}</option>)}</select></label></header>
      <Bowl bag={bag} />
      <ul>{d.dishes.map((x) => { const out = short(d, { [x.id]: 1 }), n = bag[x.id] ?? 0; return <li key={x.id} data-out={out.length > 0 || undefined}><div><b>{x.name}</b><span>{out.length ? `No ${out.join(' or ')} left` : x.text}</span></div><span>${x.price}</span><div className={css.count}><button type="button" aria-label={`One ${x.name} fewer`} disabled={!n} onClick={() => put(x.id, -1)}>−</button><output>{n}</output><button type="button" aria-label={`One more ${x.name}`} disabled={out.length > 0 || n > 8} onClick={() => put(x.id, 1)}>+</button></div></li>; })}</ul>
      {no && <p role="alert" className={css.no}><b>{no}.</b> Somebody got there first. Nothing was taken from the cupboard.</p>}
      <button type="button" className={css.send} disabled={!count} onClick={order}>{count ? `Order for $${total}` : 'Pick something'}</button>
      <p role="status">{said || (mine.length ? '' : 'Pay at the door, like everybody.')} {mine.filter((o) => o.state === 'ready').length > 0 && `Number ${mine.filter((o) => o.state === 'ready').map((o) => o.no).join(' and ')} is ready.`}</p>
    </section>
    <section className={css.kitchen} aria-label="What the kitchen sees">
      <h4>Kitchen</h4>
      <div className={css.rail}>{d.orders.filter((o) => o.state !== 'ready').map((o) => <article key={o.no} data-new={o.state === 'new' || undefined}><header><b>{o.no}</b><span>Table {o.table}</span></header><ul>{Object.entries(o.items).map(([id, n]) => <li key={id}>{n} × {d.dishes.find((x) => x.id === id)!.name}</li>)}</ul><button type="button" onClick={() => ask({ as: 'cook', method: 'PATCH', path: '/orders/' + o.no })}>{o.state === 'new' ? 'Start it' : 'It’s ready'}</button></article>)}{d.orders.every((o) => o.state === 'ready') && <p>Nothing to cook.</p>}</div>
      <div className={css.stock}><h4>Cupboard</h4><ul>{Object.entries(d.stock).map(([k, v]) => <li key={k}><span>{stock[k]}</span><i aria-hidden="true">{Array.from({ length: d.full[k] }, (_, i) => <u key={i} data-on={i < v || undefined} />)}</i><b>{v || 'None'}</b></li>)}</ul><button type="button" onClick={() => ask({ as: 'cook', method: 'PATCH', path: '/stock' })}>The delivery came</button></div>
    </section>
    <section className={css.log} aria-label="What the server was asked">
      <header><h4>Server</h4><p>Every press goes through here first.</p><button type="button" onClick={() => ask({ as: 'guest', method: 'PATCH', path: '/orders/71' })}>Try it as a cheeky guest</button></header>
      <ol>{[...log].reverse().slice(0, 30).map((l) => <li key={l.id} data-bad={l.reply.status > 399 || undefined}><button type="button" aria-expanded={open === l.id} onClick={() => read(open === l.id ? null : l.id)}><b>{l.reply.status}</b><span>{l.ask.method} {l.ask.path}</span><em>{l.reply.status > 399 ? (l.reply.body as { error: string }).error : l.ask.body ? words((l.ask.body as { items: Record<string, number> }).items) : 'from the ' + l.ask.as}</em></button>{open === l.id && <pre tabIndex={0}>{JSON.stringify({ sent: l.ask.body ?? null, got: l.reply.body }, null, 1)}</pre>}</li>)}</ol>
      <p>The server and its data are running in your browser. Reload and the night starts again.</p>
    </section>
  </div>;
}
