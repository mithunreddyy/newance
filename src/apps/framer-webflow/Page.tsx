import { type Site } from './logic';
import css from './app.module.css';

export type Spot = { kind: 'headline' | 'note' | 'open' } | { kind: 'dish'; id: number } | { kind: 'part'; i: number };
const same = (a: Spot, b: Spot) => JSON.stringify(a) === JSON.stringify(b);

/** The café’s page. In the editor every part of it can be pressed. */
export function Page({ s, live, at, pick, buy }: { s: Site; live?: Site; at?: Spot; pick?: (p: Spot) => void; buy?: (id: number) => void }) {
  const hot = (p: Spot, now: boolean, words: string) => (pick ? { role: 'button', tabIndex: 0, 'aria-label': 'Edit ' + words, 'data-at': (at && same(at, p)) || undefined, 'data-new': now || undefined, onClick: () => pick(p), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(p); } } } : {});
  return <div className={css.page}>
    <div className={css.sign}><b>Marrow</b><span {...hot({ kind: 'open' }, !!live && live.open !== s.open, 'the opening hours')}>{s.open || 'Closed'}</span></div>
    <h3 {...hot({ kind: 'headline' }, !!live && live.headline !== s.headline, 'the headline')}>{s.headline || 'No headline'}</h3>
    <svg viewBox="0 0 600 210" aria-hidden="true"><ellipse cx="300" cy="182" rx="270" ry="22" fill="#c6b9a7" /><ellipse cx="300" cy="168" rx="262" ry="26" fill="#fdfcf6" /><ellipse cx="300" cy="164" rx="196" ry="16" fill="#e6e0d2" /><path d="M128 152C112 92 140 58 196 62C240 34 372 34 410 60C470 54 494 96 474 152C440 172 164 172 128 152Z" fill="#8a5a35" /><path d="M140 140C128 92 150 70 200 74C244 48 368 48 406 72C456 68 476 98 462 140C424 158 180 158 140 140Z" fill="#d9ad74" /><path d="M176 128C168 100 190 88 220 92C256 72 350 72 384 92C424 88 438 106 426 128C380 142 214 142 176 128Z" fill="#e9cb97" />{[[232, 104], [300, 92], [366, 106], [272, 122], [336, 124]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="25" ry="12" fill="#a1714a" /><ellipse cx={x - 3} cy={y - 3} rx="18" ry="7" fill="#c69a70" /></g>)}{[[214, 116], [258, 88], [318, 108], [392, 114], [352, 88]].map(([x, y], i) => <path key={i} d={`M${x} ${y}q7-15 18-10q-2 12-18 10q2 9-9 9q-1-8 9-9`} fill="#4b6a3c" />)}</svg>
    <p {...hot({ kind: 'note' }, !!live && live.note !== s.note, 'the note')}>{s.note}</p>
    <div className={css.menu}>{s.order.map((part, i) => <section key={part}><h4 {...hot({ kind: 'part', i }, !!live && live.order[i] !== part, part)}>{part}</h4>{s.dishes.filter((d) => d.part === part && (pick || d.name)).map((d) => { const was = live?.dishes.find((x) => x.id === d.id); return <div key={d.id} className={css.dish} data-out={d.out || undefined} {...hot({ kind: 'dish', id: d.id }, !!live && JSON.stringify(was && { ...was, out: !!was.out }) !== JSON.stringify({ ...d, out: !!d.out }), d.name || 'the new dish')}><b>{d.name || 'New dish'}</b><span>{d.out ? 'Sold out' : d.price ? '$' + d.price : 'No price'}</span><em>{d.text}</em>{buy && <button type="button" disabled={d.out} aria-label={d.out ? `${d.name} is sold out` : `Save me one: ${d.name}`} onClick={() => buy(d.id)}>{d.out ? 'Gone' : 'Save me one'}</button>}</div>; })}</section>)}</div>
    <footer>14 Tanner Lane. Cash or card. Dogs under the table.</footer>
  </div>;
}
