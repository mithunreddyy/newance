'use client';
import { useState, type CSSProperties } from 'react';
import { figtree, newsreader } from '../fonts';
import { save, useUndo } from '../kit';
import { Pair, Phone, Web, useSay, type Look } from '../pair/Pair';
import ui from '../pair/pair.module.css';
import { asText, books, contrast, css as sheet, find, on, rules, sound, tokens, type Over, type Rules } from './logic';
import css from './app.module.css';

const look: Look = { bg: '#ebe7dd', side: '#dcd2c5', words: '#18211d', on: '#18211d', onWords: '#f3f1ea', main: '#18211d', pocket: '#f7f5ee', face: 'var(--news)', weight: 500 };
const parts = { button: ['Button', 'One main button on a screen. The second is only an outline.'], field: ['Field', 'The label stays when you type. The error says what to do.'], row: ['Book row', 'The name first. Where it is, second. One thing to do, last.'], tabs: ['Tabs', 'Arrow keys move between them. The line is thick enough to see.'], notice: ['Notice', 'For things that changed while you were away. Never for adverts.'] } as const;
type Part = keyof typeof parts;
const vars = (t: Record<string, string>) => Object.fromEntries(Object.entries(t).map(([k, v]) => ['--' + k, v])) as CSSProperties;

export default function Northside() {
  const r = useUndo<{ r: Rules; over: Over }>({ r: rules, over: {} }), [tab, go] = useState<'parts' | 'code'>('parts'), [part, look4] = useState<Part>('row'), [typed, type] = useState<string | null>(null), [q, seek] = useState(''), [held, hold] = useState<number[]>([]), [list, turn] = useState(0), [card, write] = useState('21 4'), [gone, dismiss] = useState(false), [pocket, pgo] = useState<'find' | 'yours' | 'card'>('find'), [said, say] = useSay();
  const { r: now, over } = r.now, draft = typed ?? now.brand, t = tokens(now), pale = asText(now.brand), mine = over[part] ?? {}, rule = (c: Partial<Rules>) => r.set((w) => ({ ...w, r: { ...w.r, ...c } })), paper = { className: css.paper, 'data-serif': now.serif || undefined, style: vars(t) };
  const colour = (c: string) => { if (sound(c)) { type(null); rule({ brand: c }); } else type(c); };
  const own = (k: string) => { const o = over[k] ?? {}; return { ...(o.corner !== undefined && { '--corner': o.corner + 'px' }), ...(o.brand && { '--brand': o.brand, '--on-brand': on(o.brand), '--brand-text': asText(o.brand).colour }) } as CSSProperties; };
  const button = (label: string, more: object = {}, quiet?: boolean) => <button type="button" className={css.button} data-quiet={quiet || undefined} style={own('button')} {...more}>{label}</button>;
  const found = find(q).filter((b) => list === 0 || (list === 1 ? b.free : held.includes(b.id))), bad = !/^\d{6}$/.test(card.replace(/\s/g, ''));
  const field = <label className={css.field} style={own('field')}>Find a book<input value={q} placeholder="A name or a writer" onChange={(e) => seek(e.target.value)} /></label>;
  const number = <label className={css.field} style={own('field')}>Library card<input value={card} inputMode="numeric" aria-invalid={bad} onChange={(e) => write(e.target.value)} /><em>{bad ? `Six numbers. You have ${card.replace(/\D/g, '').length}.` : 'That’s a whole card number.'}</em></label>;
  const row = (b: (typeof books)[number]) => { const yes = held.includes(b.id); return <li key={b.id} className={css.row} style={own('row')}><div><b>{b.title}</b><span>{b.by}. {b.free ? `${b.shelf}, ${b.free} in` : `Back on ${b.due}`}</span></div>{button(yes ? 'Let it go' : b.free ? 'Hold it' : 'Queue', { onClick: () => hold(yes ? held.filter((x) => x !== b.id) : [...held, b.id]), 'aria-label': `${yes ? 'Let go of' : b.free ? 'Hold' : 'Queue for'} ${b.title}` }, yes)}</li>; };
  const tabs = <div className={css.tabs} role="tablist" aria-label="Books" style={own('tabs')} onKeyDown={(e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { const n = (list + by + 3) % 3; turn(n); (e.currentTarget.children[n] as HTMLElement).focus(); } }}>{['All', 'In today', `Yours${held.length ? ` (${held.length})` : ''}`].map((x, i) => <button key={i} type="button" role="tab" aria-selected={list === i} tabIndex={list === i ? 0 : -1} onClick={() => turn(i)}>{x}</button>)}</div>;
  const notice = gone ? button('Bring the notice back', { onClick: () => dismiss(false) }, true) : <div className={css.notice} style={own('notice')}><div><b>“How Birds Argue” is overdue.</b><p>Somebody is waiting for it.</p></div>{button('Seen it', { onClick: () => dismiss(true) }, true)}</div>;
  const part_ = { button: <div className={css.line}>{button('Hold it')}{button('Let it go', {}, true)}{button('Not today', { disabled: true })}</div>, field: <div className={css.stack}>{field}{number}</div>, row: <ul>{books.slice(0, 3).map(row)}</ul>, tabs, notice }[part];
  const slide = (label: string, v: string, k: 'corner' | 'room' | 'type', min: number, max: number, step: number) => <label>{label} <b>{v}</b><input type="range" min={min} max={max} step={step} value={now[k]} onChange={(e) => rule({ [k]: +e.target.value })} /></label>;

  return <Pair look={look} font={`${figtree.className} ${newsreader.variable}`} said={said}
    web={<Web who={['Ade', 'Library web team']} undo={r} at={tab} go={go} logo={<><svg viewBox="0 0 40 40" width="32" aria-hidden="true"><path d="M5 6h7v28H5zM15 6h7v28h-7zM25.500 8.5l6.5-2 7.5 26.5-6.5 2Z" fill="currentColor" /></svg><b>Northside</b></>} title={tab === 'code' ? 'The code' : 'Five parts'} tabs={[['parts', 'The parts', 'box'], ['code', 'The code', 'page']]}
      tools={<button type="button" className={`${ui.b} ${ui.ghost}`} onClick={() => { save(sheet(now, over), 'northside.css', 'text/css'); say('northside.css is in your downloads.'); }}>Save as CSS</button>}>
      <div className={ui.split}>
        {tab === 'code' ? <pre className={css.code} tabIndex={0}>{sheet(now, over)}</pre> : <div><div className={css.pick} role="group" aria-label="Parts">{(Object.keys(parts) as Part[]).map((k) => <button key={k} type="button" aria-pressed={part === k} onClick={() => look4(k)}>{parts[k][0]}{over[k] && Object.keys(over[k]).length > 0 && '*'}</button>)}</div>
          <div {...paper} data-bench="">{part_}</div><p>{parts[part][1]}</p>
          {part !== 'tabs' && <label className={`${ui.check} ${css.own}`}><input type="checkbox" checked={mine.corner !== undefined} onChange={() => r.set((w) => ({ ...w, over: { ...w.over, [part]: mine.corner === undefined ? { corner: 24 } : {} } }))} />Make only the {parts[part][0].toLowerCase()} round, and mark it with a star</label>}</div>}
        <div className={ui.side}><h4>The rules</h4>
          <label>Colour<span className={css.pair}><input type="color" value={now.brand} aria-label="Pick a colour" onChange={(e) => colour(e.target.value)} /><input value={draft} maxLength={7} spellCheck={false} aria-label="Colour as a code" aria-invalid={!sound(draft)} onChange={(e) => colour(e.target.value)} /></span></label>
          <p role="status" className={ui.small}>{!sound(draft) ? 'Keep going. A colour has six letters or numbers.' : pale.steps ? `Too pale for words on paper. Words use ${pale.colour}. Buttons keep yours.` : `${contrast(now.brand, '#ffffff').toFixed(1)} to 1 against white. Good for words and buttons.`}</p>
          {slide('Corners', now.corner + 'px', 'corner', 0, 28, 1)}{slide('Room', t['space-2'], 'room', .7, 1.5, .05)}{slide('Words', now.type + 'px', 'type', 15, 21, 1)}<label className={ui.check}><input type="checkbox" checked={now.serif} onChange={(e) => rule({ serif: e.target.checked })} />Book lettering</label></div>
      </div>
    </Web>}
    phone={<Phone at={pocket} go={pgo} screen={pocket} tabs={[['find', 'Find', 'find'], ['yours', 'Yours', 'shelf', held.length], ['card', 'Card', 'card']]}>
      <div {...paper}>
        {pocket === 'find' && <><h3>What are you after?</h3>{notice}{field}{tabs}<ul aria-label="Results">{found.length ? found.map(row) : <li className={css.none}>{list === 2 && !held.length ? 'You haven’t held anything yet.' : `Nothing here matches “${q.trim()}”.`}{q && button('Clear the search', { onClick: () => seek('') }, true)}</li>}</ul></>}
        {pocket === 'yours' && <><h3>{held.length ? `${held.length} waiting for you` : 'Nothing held'}</h3>{held.length ? <ul>{books.filter((b) => held.includes(b.id)).map(row)}</ul> : button('Find a book', { onClick: () => pgo('find') })}</>}
        {pocket === 'card' && <><h3>Your card</h3><div className={css.card}><span>Northside Library</span><b>{bad ? '••• •••' : card.replace(/\s/g, '').replace(/(...)/, '$1 ')}</b></div>{number}</>}
      </div>
    </Phone>} />;
}
