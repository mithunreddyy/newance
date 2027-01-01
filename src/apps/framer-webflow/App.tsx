'use client';
import { useState } from 'react';
import { figtree, gloock } from '../fonts';
import { useUndo } from '../kit';
import { Pair, Phone, Pick, Web, useSay, type Look } from '../pair/Pair';
import ui from '../pair/pair.module.css';
import { Page, type Spot } from './Page';
import { add, change, changes, hold, orders, site, stop, swap, type Order, type Site } from './logic';
import css from './app.module.css';

const look: Look = { bg: '#e2ded3', side: '#21392f', words: '#f3f1ea', on: '#f3f1ea', onWords: '#18211d', main: '#21392f', pocket: '#f3efe4', face: 'var(--gloock)', weight: 400 };

export default function Marrow() {
  const s = useUndo<{ d: Site; live: Site; kept: Order[] }>(() => ({ d: change(site, 6, { out: true }), live: site, kept: orders })), { d, live, kept } = s.now;
  const [tab, go] = useState<'page' | 'orders'>('page'), [at, pick] = useState<Spot>({ kind: 'dish', id: 6 }), [wide, size] = useState<'Phone' | 'Computer'>('Computer'), [pocket, pgo] = useState<'page' | 'mine'>('page'), [said, say] = useSay();
  const diff = changes(live, d), no = stop(d), dish = at.kind === 'dish' ? d.dishes.find((x) => x.id === at.id) : undefined, edit = (f: (d: Site) => Site) => s.set((w) => ({ ...w, d: f(w.d) })), set = (c: Partial<Site>) => edit((w) => ({ ...w, ...c })), plate = (c: Partial<Site['dishes'][number]>) => { if (dish) edit((w) => change(w, dish.id, c)); };
  const text = at.kind === 'headline' || at.kind === 'note' || at.kind === 'open' ? at.kind : null, mine = kept.filter((o) => o.who === 'Alma'), due = kept.filter((o) => !o.done).length;
  const buy = (id: number) => { const next = hold(live, kept, id, 'Alma'); if (next === kept) return; s.set((w) => ({ ...w, kept: next })); pgo('mine'); say(`Alma asked for one: ${live.dishes.find((x) => x.id === id)!.name}.`); };

  return <Pair look={look} font={`${figtree.className} ${gloock.variable}`} said={said}
    web={<Web who={['Jo', 'The owner']} undo={s} at={tab} go={go} logo={<b className={css.name}>Marrow</b>} title={tab === 'page' ? 'The page' : 'Put aside'} tabs={[['page', 'The page', 'page'], ['orders', 'Put aside', 'bag']]}
      tools={tab === 'page' ? <><Pick label="Screen" of={['Phone', 'Computer'] as const} at={wide} set={size} /><button type="button" className={css.go} data-due={(diff.length > 0 && !no) || undefined} disabled={!diff.length || !!no} onClick={() => { s.set((w) => ({ ...w, live: w.d })); pgo('page'); say('It’s on the guest’s phone now.'); }}>Publish</button></> : <p>{due ? `${due} waiting to be picked up` : 'Nothing waiting'}</p>}>
      {tab === 'page' ? <div className={ui.split}><div className={css.canvas}><div className={css.screen} data-wide={wide === 'Computer' || undefined}><Page s={d} live={live} at={at} pick={pick} /></div></div>
        <div className={ui.side}><p role="status">{no ?? (diff.length ? `Guests can’t see ${diff.length === 1 ? 'one change' : diff.length + ' changes'} yet.` : 'Guests see everything.')}</p>
      {text && <><h4>{{ headline: 'Headline', note: 'Note', open: 'Opening hours' }[text]}</h4><label>Words<textarea rows={text === 'note' ? 5 : 2} maxLength={text === 'note' ? 140 : 32} value={d[text]} onChange={(e) => set({ [text]: e.target.value })} /></label><small>{(text === 'note' ? 140 : 32) - d[text].length} letters left</small></>}
      {at.kind === 'part' && <><h4>{d.order[at.i]}</h4><p>Put this part of the menu where people look first.</p><div className={css.two}><button type="button" className={`${ui.b} ${ui.ghost}`} disabled={at.i === 0} onClick={() => { set({ order: swap(d.order, at.i, -1) }); pick({ kind: 'part', i: at.i - 1 }); }}>Move up</button><button type="button" className={`${ui.b} ${ui.ghost}`} disabled={at.i === d.order.length - 1} onClick={() => { set({ order: swap(d.order, at.i, 1) }); pick({ kind: 'part', i: at.i + 1 }); }}>Move down</button></div></>}
      {at.kind === 'dish' && (dish ? <><h4>{dish.name || 'New dish'}</h4>
        <button type="button" role="switch" aria-checked={!!dish.out} className={css.out} onClick={() => plate({ out: !dish.out })}>Sold out today<i /></button>
        <label>Name<input value={dish.name} maxLength={24} onChange={(e) => plate({ name: e.target.value })} /></label><label>What’s in it<input value={dish.text} maxLength={40} onChange={(e) => plate({ text: e.target.value })} /></label>
        <label>Price in dollars<input inputMode="numeric" value={dish.price || ''} maxLength={3} onChange={(e) => plate({ price: +e.target.value.replace(/\D/g, '') })} /></label>
        <button type="button" className={ui.text} onClick={() => { edit((w) => ({ ...w, dishes: w.dishes.filter((x) => x.id !== dish.id) })); say(`${dish.name || 'The new dish'} is off the menu. Undo brings it back.`); }}>Take it off the menu</button></> : <p>That dish is off the menu. Pick another, or undo.</p>)}
          <div className={css.adds}>{d.order.map((part) => <button key={part} type="button" className={ui.text} onClick={() => { const n = add(d, part); edit(() => n); pick({ kind: 'dish', id: n.dishes[n.dishes.length - 1].id }); }}>Add to {part.toLowerCase()}</button>)}</div></div></div>
        : <div>{kept.map((o) => <div key={o.no} className={`${ui.line} ${css.kept}`}><span>{o.no}</span><span><b>{o.dish}</b>{o.who}</span>{o.done ? <em>Picked up</em> : <button type="button" className={`${ui.b} ${ui.ghost}`} onClick={() => { s.set((w) => ({ ...w, kept: w.kept.map((x) => (x.no === o.no ? { ...x, done: true } : x)) })); say(`${o.who} has it.`); }}>They picked it up</button>}</div>)}</div>}
    </Web>}
    phone={<Phone at={pocket} go={pgo} screen={pocket} tabs={[['page', 'Marrow', 'pot'], ['mine', 'Put aside', 'bag', mine.filter((o) => !o.done).length]]}>
      {pocket === 'page' ? <div className={css.guest}><Page s={live} buy={buy} /></div> : <><h3>{mine.length ? 'We’ve put it aside.' : 'Nothing put aside'}</h3>{mine.length ? mine.map((o) => <div key={o.no} className={ui.tile}><b>{o.dish}</b><span>{o.done ? 'You picked it up' : `Ask for number ${o.no}. We keep it until four.`}</span></div>) : <><p>Ask for something and it waits at the counter with your name on it.</p><button type="button" className={ui.b} onClick={() => pgo('page')}>See the menu</button></>}</>}
    </Phone>} />;
}
