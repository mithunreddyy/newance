'use client';
import { useState } from 'react';
import { figtree, gloock } from '../fonts';
import { useUndo } from '../kit';
import { add, change, changes, site, stop, swap, type Site } from './logic';
import css from './app.module.css';

type Pick = { kind: 'headline' | 'note' | 'open' } | { kind: 'dish'; id: number } | { kind: 'part'; i: number };
const same = (a: Pick, b: Pick) => JSON.stringify(a) === JSON.stringify(b);

/** The café’s page. In the editor every part of it can be pressed. */
function Page({ s, live, at, pick }: { s: Site; live?: Site; at?: Pick; pick?: (p: Pick) => void }) {
  const hot = (p: Pick, now: boolean, words: string) => (pick ? { role: 'button', tabIndex: 0, 'aria-label': 'Edit ' + words, 'data-at': (at && same(at, p)) || undefined, 'data-new': now || undefined, onClick: () => pick(p), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(p); } } } : {});
  return <div className={css.page}>
    <div className={css.sign}><b>Marrow</b><span {...hot({ kind: 'open' }, !!live && live.open !== s.open, 'the opening hours')}>{s.open || 'Closed'}</span></div>
    <h3 {...hot({ kind: 'headline' }, !!live && live.headline !== s.headline, 'the headline')}>{s.headline || 'No headline'}</h3>
    <svg viewBox="0 0 600 210" aria-hidden="true"><ellipse cx="300" cy="182" rx="270" ry="22" fill="#c6b9a7" /><ellipse cx="300" cy="168" rx="262" ry="26" fill="#fdfcf6" /><ellipse cx="300" cy="164" rx="196" ry="16" fill="#e6e0d2" /><path d="M128 152C112 92 140 58 196 62C240 34 372 34 410 60C470 54 494 96 474 152C440 172 164 172 128 152Z" fill="#8a5a35" /><path d="M140 140C128 92 150 70 200 74C244 48 368 48 406 72C456 68 476 98 462 140C424 158 180 158 140 140Z" fill="#d9ad74" /><path d="M176 128C168 100 190 88 220 92C256 72 350 72 384 92C424 88 438 106 426 128C380 142 214 142 176 128Z" fill="#e9cb97" />{[[232, 104], [300, 92], [366, 106], [272, 122], [336, 124]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="25" ry="12" fill="#a1714a" /><ellipse cx={x - 3} cy={y - 3} rx="18" ry="7" fill="#c69a70" /></g>)}{[[214, 116], [258, 88], [318, 108], [392, 114], [352, 88]].map(([x, y], i) => <path key={i} d={`M${x} ${y}q7-15 18-10q-2 12-18 10q2 9-9 9q-1-8 9-9`} fill="#4b6a3c" />)}</svg>
    <p {...hot({ kind: 'note' }, !!live && live.note !== s.note, 'the note')}>{s.note}</p>
    <div className={css.menu}>{s.order.map((part, i) => <section key={part}><h4 {...hot({ kind: 'part', i }, !!live && live.order[i] !== part, part)}>{part}</h4>{s.dishes.filter((d) => d.part === part && (pick || d.name)).map((d) => { const was = live?.dishes.find((x) => x.id === d.id); return <div key={d.id} className={css.dish} data-out={d.out || undefined} {...hot({ kind: 'dish', id: d.id }, !!live && JSON.stringify(was && { ...was, out: !!was.out }) !== JSON.stringify({ ...d, out: !!d.out }), d.name || 'the new dish')}><b>{d.name || 'New dish'}</b><span>{d.out ? 'Sold out' : d.price ? '$' + d.price : 'No price'}</span><em>{d.text}</em></div>; })}</section>)}</div>
    <footer>14 Tanner Lane. Cash or card. Dogs under the table.</footer>
  </div>;
}

export default function Marrow() {
  const s = useUndo<Site>(() => change(site, 6, { out: true })), [live, publish] = useState(site), [at, pick] = useState<Pick>({ kind: 'dish', id: 6 }), [guest, visit] = useState(false), [wide, size] = useState(false), [said, say] = useState('');
  const d = s.now, diff = changes(live, d), no = stop(d), dish = at.kind === 'dish' ? d.dishes.find((x) => x.id === at.id) : undefined, set = (c: Partial<Site>) => { s.set((w) => ({ ...w, ...c })); say(''); }, plate = (c: Partial<Site['dishes'][number]>) => { if (dish) { s.set((w) => change(w, dish.id, c)); say(''); } };
  const text = at.kind === 'headline' || at.kind === 'note' || at.kind === 'open' ? at.kind : null;
  return <div className={`${css.app} ${figtree.className} ${gloock.variable}`} data-guest={guest || undefined}>
    <header>
      <div role="group" aria-label="View"><button type="button" aria-pressed={!guest} onClick={() => visit(false)}>Edit</button><button type="button" aria-pressed={guest} onClick={() => visit(true)}>What guests see</button></div>
      <div role="group" aria-label="Screen"><button type="button" aria-pressed={!wide} onClick={() => size(false)}>Phone</button><button type="button" aria-pressed={wide} onClick={() => size(true)}>Computer</button></div>
      <p role="status">{said || (no ?? (diff.length ? `Guests can’t see ${diff.length === 1 ? 'one change' : diff.length + ' changes'} yet.` : 'Guests see everything.'))}</p>
      <button type="button" disabled={!s.can} onClick={() => { s.undo(); say(''); }}>Undo</button>
      <button type="button" className={css.go} data-due={(diff.length > 0 && !no) || undefined} disabled={!diff.length || !!no} onClick={() => { publish(d); say('Published. This is a sample, so it only changed here.'); }}>Publish</button>
    </header>
    {!guest && <nav aria-label="What’s on the page"><h4>The page</h4><ul>{([['open', 'Opening hours'], ['headline', 'Headline'], ['note', 'Note']] as const).map(([k, n]) => <li key={k}><button type="button" aria-pressed={at.kind === k} onClick={() => pick({ kind: k })}>{n}</button></li>)}</ul>{d.order.map((part, i) => <div key={part}><h4><button type="button" aria-pressed={at.kind === 'part' && at.i === i} onClick={() => pick({ kind: 'part', i })}>{part}</button></h4><ul>{d.dishes.filter((x) => x.part === part).map((x) => <li key={x.id}><button type="button" aria-pressed={at.kind === 'dish' && at.id === x.id} data-out={x.out || undefined} onClick={() => pick({ kind: 'dish', id: x.id })}>{x.name || 'New dish'}</button></li>)}<li><button type="button" className={css.add} onClick={() => { const n = add(d, part); s.set(n); pick({ kind: 'dish', id: n.dishes[n.dishes.length - 1].id }); say(''); }}>Add a dish</button></li></ul></div>)}</nav>}
    <div className={css.canvas}><div className={css.screen} data-wide={wide || undefined}>{guest ? <Page s={live} /> : <Page s={d} live={live} at={at} pick={pick} />}</div></div>
    {!guest && <aside>
      {text && <><h4>{{ headline: 'Headline', note: 'Note', open: 'Opening hours' }[text]}</h4><label>Words<textarea rows={text === 'note' ? 5 : 2} maxLength={text === 'note' ? 140 : 32} value={d[text]} onChange={(e) => set({ [text]: e.target.value })} /></label><small>{(text === 'note' ? 140 : 32) - d[text].length} letters left</small></>}
      {at.kind === 'part' && <><h4>{d.order[at.i]}</h4><p>Put this part of the menu where people look first.</p><div className={css.two}><button type="button" disabled={at.i === 0} onClick={() => { set({ order: swap(d.order, at.i, -1) }); pick({ kind: 'part', i: at.i - 1 }); }}>Move up</button><button type="button" disabled={at.i === d.order.length - 1} onClick={() => { set({ order: swap(d.order, at.i, 1) }); pick({ kind: 'part', i: at.i + 1 }); }}>Move down</button></div></>}
      {at.kind === 'dish' && (dish ? <><h4>{dish.name || 'New dish'}</h4>
        <button type="button" role="switch" aria-checked={!!dish.out} className={css.out} onClick={() => plate({ out: !dish.out })}>Sold out today<i /></button>
        <label>Name<input value={dish.name} maxLength={24} onChange={(e) => plate({ name: e.target.value })} /></label><label>What’s in it<input value={dish.text} maxLength={40} onChange={(e) => plate({ text: e.target.value })} /></label>
        <label>Price in dollars<input inputMode="numeric" value={dish.price || ''} maxLength={3} onChange={(e) => plate({ price: +e.target.value.replace(/\D/g, '') })} /></label>
        <button type="button" className={css.add} onClick={() => { s.set((w) => ({ ...w, dishes: w.dishes.filter((x) => x.id !== dish.id) })); say(`${dish.name || 'The new dish'} is off the menu. Undo brings it back.`); }}>Take it off the menu</button></> : <p>That dish is off the menu. Pick another, or undo.</p>)}
      {diff.length > 0 && <div className={css.diff}><b>Not published yet</b><ul>{diff.map((x) => <li key={x}>{x}</li>)}</ul></div>}
    </aside>}
  </div>;
}
