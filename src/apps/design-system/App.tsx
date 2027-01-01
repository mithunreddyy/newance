'use client';
import { useState, type CSSProperties } from 'react';
import { figtree, newsreader } from '../fonts';
import { save, useUndo } from '../kit';
import { asText, books, contrast, css as sheet, find, on, rules, sound, tokens, type Over, type Rules } from './logic';
import css from './app.module.css';

const parts = [['button', 'Button'], ['field', 'Field'], ['row', 'Book row'], ['tabs', 'Tabs'], ['notice', 'Notice'], ['page', 'All together']] as const;
type Part = (typeof parts)[number][0];
const does: Record<Part, string> = { button: 'One main button on a screen. The second is only an outline.', field: 'The label stays when you type. The error says what to do.', row: 'The name first. Where it is, second. One thing to do, last.', tabs: 'Arrow keys move between them. The line is thick enough to see.', notice: 'For things that changed while you were away. Never for adverts.', page: 'The catalogue, built from the five parts and nothing else.' };
const vars = (t: Record<string, string>) => Object.fromEntries(Object.entries(t).map(([k, v]) => ['--' + k, v])) as CSSProperties;

export default function Northside() {
  const r = useUndo<{ r: Rules; over: Over }>({ r: rules, over: {} }), [part, go] = useState<Part>('page'), [typed, type] = useState<string | null>(null), [q, seek] = useState(''), [held, hold] = useState<number[]>([]), [tab, turn] = useState(0), [card, write] = useState('21 4'), [code, show] = useState(false), [gone, dismiss] = useState(false), [said, say] = useState('');
  const { r: now, over } = r.now, draft = typed ?? now.brand, t = tokens(now), pale = asText(now.brand), mine = over[part] ?? {}, rule = (c: Partial<Rules>) => r.set((w) => ({ ...w, r: { ...w.r, ...c } }));
  const colour = (c: string) => { if (sound(c)) { type(null); rule({ brand: c }); } else type(c); };
  const part_ = (k: string) => { const o = over[k] ?? {}; return { ...(o.corner !== undefined && { '--corner': o.corner + 'px' }), ...(o.brand && { '--brand': o.brand, '--on-brand': on(o.brand), '--brand-text': asText(o.brand).colour }) } as CSSProperties; };
  const button = (label: string, more: object = {}, quiet?: boolean) => <button type="button" className={css.button} data-quiet={quiet || undefined} style={part_('button')} {...more}>{label}</button>;
  const found = find(q).filter((b) => tab === 0 || (tab === 1 ? b.free : held.includes(b.id)));
  const field = <label className={css.field} style={part_('field')}>Find a book<input value={q} placeholder="A name, a writer or a shelf" onChange={(e) => seek(e.target.value)} /></label>;
  const bad = !/^\d{6}$/.test(card.replace(/\s/g, ''));
  const row = (b: (typeof books)[number]) => <li key={b.id} className={css.row} style={part_('row')}><div><b>{b.title}</b><span>{b.by}. {b.free ? `${b.shelf}, ${b.free} in` : `Back on ${b.due}`}</span></div>{button(held.includes(b.id) ? 'Let it go' : b.free ? 'Hold it' : 'Join the queue', { onClick: () => hold(held.includes(b.id) ? held.filter((x) => x !== b.id) : [...held, b.id]), 'aria-label': `${held.includes(b.id) ? 'Let go of' : 'Hold'} ${b.title}` }, held.includes(b.id))}</li>;
  const tabs = <div className={css.tabs} role="tablist" aria-label="Books" style={part_('tabs')} onKeyDown={(e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { const n = (tab + by + 3) % 3; turn(n); (e.currentTarget.children[n] as HTMLElement).focus(); } }}>{['All', 'In today', `Yours${held.length ? ` (${held.length})` : ''}`].map((x, i) => <button key={i} type="button" role="tab" aria-selected={tab === i} tabIndex={tab === i ? 0 : -1} onClick={() => turn(i)}>{x}</button>)}</div>;
  const notice = gone ? <p className={css.back}>{button('Bring the notice back', { onClick: () => dismiss(false) }, true)}</p> : <div className={css.notice} style={part_('notice')}><div><b>“How Birds Argue” is overdue.</b><p>Somebody is waiting for it. It can come back by post.</p></div>{button('Seen it', { onClick: () => dismiss(true) }, true)}</div>;
  const list = <ul aria-label="Results">{found.length ? found.map(row) : <li className={css.none}>{tab === 2 && !held.length ? 'You haven’t held anything yet.' : `Nothing here matches “${q.trim()}”.`} {q && button('Clear the search', { onClick: () => seek('') }, true)}</li>}</ul>;
  const stage = { button: <div className={css.line}>{button('Hold it')}{button('Let it go', {}, true)}{button('Not today', { disabled: true })}</div>, field: <div className={css.stack}>{field}<label className={css.field} style={part_('field')}>Library card<input value={card} inputMode="numeric" aria-invalid={bad} aria-describedby="ns-card" onChange={(e) => write(e.target.value)} /><em id="ns-card">{bad ? `Six numbers. You have ${card.replace(/\D/g, '').length}.` : 'That’s a whole card number.'}</em></label></div>, row: <ul>{books.slice(0, 3).map(row)}</ul>, tabs, notice, page: <><h3>What are you after?</h3>{notice}{field}{tabs}{list}</> }[part];
  return <div className={`${css.app} ${figtree.className} ${newsreader.variable}`}>
    <nav aria-label="Parts"><h3>Northside <br />Library parts</h3><ul>{parts.map(([k, n]) => <li key={k}><button type="button" aria-current={part === k || undefined} onClick={() => go(k)}>{n}{over[k] && Object.keys(over[k]).length > 0 && <i title="Has an exception">*</i>}</button></li>)}</ul><p>* has its own rule</p></nav>
    <section className={css.middle}>
      <header><div><h4>{parts.find(([k]) => k === part)![1]}</h4><p>{does[part]}</p></div><button type="button" aria-pressed={code} onClick={() => show(!code)}>{code ? 'Show the part' : 'Show the code'}</button></header>
      {code ? <pre tabIndex={0}>{sheet(now, over)}</pre> : <div className={css.paper} data-serif={now.serif || undefined} style={vars(t)}>{stage}</div>}
    </section>
    <aside>
      <h4>The rules</h4>
      <label>Colour<span className={css.pair}><input type="color" value={now.brand} aria-label="Pick a colour" onChange={(e) => colour(e.target.value)} /><input value={draft} maxLength={7} spellCheck={false} aria-label="Colour as a code" aria-invalid={!sound(draft)} onChange={(e) => colour(e.target.value)} /></span></label>
      <p role="status">{!sound(draft) ? 'Keep going. A colour has six letters or numbers.' : pale.steps ? `Too pale for words on paper. Words use ${pale.colour} instead. Buttons keep yours.` : `${contrast(now.brand, '#ffffff').toFixed(1)} to 1 against white. Good for words and buttons.`}</p>
      <label>Corners <b>{now.corner}px</b><input type="range" min="0" max="28" value={now.corner} onChange={(e) => rule({ corner: +e.target.value })} /></label>
      <label>Room <b>{t['space-2']}</b><input type="range" min=".7" max="1.5" step=".05" value={now.room} onChange={(e) => rule({ room: +e.target.value })} /></label>
      <label>Words <b>{now.type}px</b><input type="range" min="15" max="21" value={now.type} onChange={(e) => rule({ type: +e.target.value })} /></label>
      <label className={css.tick}><input type="checkbox" checked={now.serif} onChange={(e) => rule({ serif: e.target.checked })} />Book lettering for titles</label>
      {part !== 'page' && part !== 'tabs' && <div className={css.own}><b>Only for the {parts.find(([k]) => k === part)![1].toLowerCase()}</b><button type="button" onClick={() => r.set((w) => ({ ...w, over: { ...w.over, [part]: mine.corner === undefined ? { ...mine, corner: 24 } : {} } }))}>{mine.corner === undefined ? 'Make this one round' : 'Follow the rules again'}</button></div>}
      <div className={css.end}><button type="button" onClick={() => { save(sheet(now, over), 'northside.css', 'text/css'); say('northside.css is in your downloads.'); }}>Save as CSS</button><button type="button" disabled={!r.can} onClick={r.undo}>Undo</button></div><p role="status">{said}</p>
    </aside>
  </div>;
}
