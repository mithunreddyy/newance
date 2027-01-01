'use client';
import { useState } from 'react';
import { dela, figtree } from '../fonts';
import { useUndo } from '../kit';
import { Count, Pair, Phone, Web, useSay, type Look } from '../pair/Pair';
import ui from '../pair/pair.module.css';
import { Bowl } from './Bowl';
import { db, serve, short, type Ask, type Db, type Reply } from './logic';
import css from './app.module.css';

const look: Look = { bg: '#eae5da', side: '#18211d', words: '#f3f1ea', on: '#d9cdbd', onWords: '#18211d', main: '#21392f', pocket: '#efe9dd', face: 'var(--dela)', weight: 400 };
type Line = { ask: Ask; reply: Reply };
const menu: Ask = { as: 'guest', method: 'GET', path: '/menu' }, stock: Record<string, string> = { noodles: 'Noodles', broth: 'Broth', eggs: 'Eggs' };
const wrong = (l: Line) => (l.reply.status > 399 ? (l.reply.body as { error: string }).error : null);

export default function LongNoodle() {
  const s = useUndo<{ d: Db; log: Line[] }>(() => ({ d: db, log: [{ ask: menu, reply: serve(db, menu)[1] }] })), { d, log } = s.now;
  const [tab, go] = useState<'orders' | 'stock' | 'server'>('orders'), [open, read] = useState<number | null>(null), [pocket, pgo] = useState<'menu' | 'bowl' | 'mine'>('menu'), [bag, fill] = useState<Record<string, number>>({ miso: 1 }), [table, sit] = useState(2), [no, refuse] = useState<string | null>(null), [said, say] = useSay();
  // Every press in either app is one request. The server decides, then both screens show what it kept.
  const ask = (a: Ask) => { const [next, reply] = serve(d, a); s.set((w) => ({ d: next, log: [...w.log, { ask: a, reply }] })); return reply; };
  const dish = (id: string) => d.dishes.find((x) => x.id === id)!, total = Object.entries(bag).reduce((t, [id, n]) => t + n * dish(id).price, 0), count = Object.values(bag).reduce((a, b) => a + b, 0), mine = d.orders.filter((o) => o.no >= 72), cooking = d.orders.filter((o) => o.state !== 'ready'), last = log[log.length - 1];
  const put = (id: string, by: number) => { refuse(null); fill((b) => { const n = Math.max(0, Math.min(9, (b[id] ?? 0) + by)), c = { ...b, [id]: n }; if (!n) delete c[id]; return c; }); };
  const order = () => { const r = ask({ as: 'guest', method: 'POST', path: '/orders', body: { table, items: bag } }); if (r.status === 201) { const n = (r.body as { no: number }).no; refuse(null); fill({}); pgo('mine'); go('orders'); say(`Number ${n} just came in from table ${table}.`); } else { refuse((r.body as { error: string }).error); say(`The server said no. ${(r.body as { error: string }).error}.`); } };

  return <Pair look={look} font={`${figtree.className} ${dela.variable}`} said={said}
    web={<Web who={['Mei', 'The kitchen']} undo={s} at={tab} go={go} logo={<b className={css.name}>Long<br />Noodle</b>} title={{ orders: 'On the stove', stock: 'The cupboard', server: 'The server' }[tab]}
      tabs={[['orders', 'Orders', 'pot'], ['stock', 'Cupboard', 'shelf'], ['server', 'Server', 'sums']]} tools={<p>{tab === 'server' ? 'Every press goes through here' : `${cooking.length} to cook`}</p>}>
      {tab === 'orders' && <><div className={css.rail}>{cooking.map((o) => <article key={o.no} data-new={o.state === 'new' || undefined}><header><b>{o.no}</b><span>Table {o.table}</span></header><ul>{Object.entries(o.items).map(([id, n]) => <li key={id}><b>{n}</b>{dish(id).name}</li>)}</ul><button type="button" className={`${ui.b} ${o.state === 'new' ? ui.ghost : ''}`} onClick={() => { ask({ as: 'cook', method: 'PATCH', path: '/orders/' + o.no }); say(o.state === 'new' ? `Number ${o.no} is on the stove.` : `Table ${o.table}’s phone says it’s ready.`); }}>{o.state === 'new' ? 'Start it' : 'It’s ready'}</button></article>)}{!cooking.length && <p>Nothing to cook. Order something on the phone.</p>}</div>
        <div className={css.strip}>{Object.entries(d.stock).map(([k, v]) => <p key={k}><b>{v || 'No'}</b> {stock[k].toLowerCase()}</p>)}<p data-bad={wrong(last) ? '' : undefined}>{wrong(last) ? <><b>{last.reply.status}</b> {wrong(last)}</> : <><b>{last.reply.status}</b> {last.ask.method} {last.ask.path}</>}</p></div></>}
      {tab === 'stock' && <div className={css.stock}>{Object.entries(d.stock).map(([k, v]) => <div key={k}><h4>{stock[k]}</h4><i aria-hidden="true">{Array.from({ length: d.full[k] }, (_, i) => <u key={i} data-on={i < v || undefined} />)}</i><b>{v || 'None'}</b></div>)}<button type="button" className={ui.b} onClick={() => { ask({ as: 'cook', method: 'PATCH', path: '/stock' }); say('The cupboard is full, and the menu knows.'); }}>The delivery came</button></div>}
      {tab === 'server' && <div className={css.log}><button type="button" className={`${ui.b} ${ui.ghost}`} onClick={() => { ask({ as: 'guest', method: 'PATCH', path: '/orders/71' }); read(null); }}>Try it as a cheeky guest</button><ol>{log.map((l, i) => <li key={i} data-bad={(wrong(l) && i === log.length - 1) || undefined}><button type="button" aria-expanded={open === i} onClick={() => read(open === i ? null : i)}><b>{l.reply.status}</b><span>{l.ask.method} {l.ask.path}</span><em>{wrong(l) ?? 'from the ' + l.ask.as}</em></button>{open === i && <pre tabIndex={0}>{JSON.stringify({ sent: l.ask.body ?? null, got: l.reply.body }, null, 1)}</pre>}</li>).reverse()}</ol><p>The server and its data run in your browser. Start again and the night starts again.</p></div>}
    </Web>}
    phone={<Phone at={pocket} go={pgo} screen={pocket} tabs={[['menu', 'Menu', 'list'], ['bowl', 'My bowl', 'pot', count], ['mine', 'Orders', 'bell']]}
      bar={pocket === 'menu' && count > 0 ? <button type="button" className={ui.b} onClick={() => pgo('bowl')}>See my bowl, ${total}</button> : pocket === 'bowl' && count > 0 ? <button type="button" className={ui.b} onClick={order}>Order for ${total}</button> : null}>
      {pocket === 'menu' && <><h3>Hungry?</h3><Bowl bag={bag} /><div className={css.menu}>{d.dishes.map((x) => { const out = short(d, { [x.id]: 1 }); return <div key={x.id} data-out={out.length > 0 || undefined}><p><b>{x.name}</b><span>{out.length ? `No ${out.join(' or ')} left` : x.text}</span></p><b>${x.price}</b><Count n={bag[x.id] ?? 0} name={x.name} full={out.length > 0 || (bag[x.id] ?? 0) > 8} less={() => put(x.id, -1)} more={() => put(x.id, 1)} /></div>; })}</div></>}
      {pocket === 'bowl' && (count ? <><h3>My bowl</h3><Bowl bag={bag} />{no && <div role="alert" className={ui.hot}><b>{no}.</b><p>Somebody got there first. Nothing was taken, and nothing was charged.</p></div>}<div className={ui.rows}>{Object.entries(bag).map(([id, n]) => <div key={id}><span>{dish(id).name}</span><Count n={n} name={dish(id).name} full={n > 8} less={() => put(id, -1)} more={() => put(id, 1)} /></div>)}<div><span>Table</span><Count n={table} name="table number" full={table > 8} less={() => sit(Math.max(1, table - 1))} more={() => sit(table + 1)} /></div></div></> : <><h3>An empty bowl</h3><Bowl bag={{}} /><button type="button" className={ui.b} onClick={() => pgo('menu')}>See the menu</button></>)}
      {pocket === 'mine' && <>{mine.length ? [...mine].reverse().map((o) => <div key={o.no} className={css.mine}><p>Number {o.no}, table {o.table}</p><h3>{{ new: 'The kitchen has it.', cooking: 'It’s on the stove.', ready: 'It’s ready.' }[o.state]}</h3><Bowl bag={o.items} /></div>) : <><h3>No order yet</h3><button type="button" className={ui.b} onClick={() => pgo('bowl')}>See my bowl</button></>}<p>Pay at the door, like everybody.</p></>}
    </Phone>} />;
}
