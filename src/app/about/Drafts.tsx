'use client';
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { arrow, drag } from '@/components/drag';
import { keep } from './reach';
import css from './Table.module.css';

const drafts: { name: string; why: string; page: ReactNode }[] = [
  { name: 'Twelve lamps', why: 'Twelve lamps, all the same size. You don’t know where to look.', page: <div className={css.twelve}><b>Oak &amp; Brass</b><span>All lamps</span><div>{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div></div> },
  { name: 'Only words', why: 'You can read the whole page and never see a lamp.', page: <div className={css.only}><b>Oak &amp; Brass</b><p>Light changes a room.</p></div> },
  { name: 'The sale', why: 'It sells for one weekend. After that, this is the cheap shop.', page: <div className={css.sale}><b>Oak &amp; Brass</b><p>20%<br />off</p><span>Every lamp, this weekend</span><i /></div> },
];
const flat = drafts.map((_, i) => ({ x: 0, y: 0, z: drafts.length - i, turned: false }));

/** Three pages that were dropped. Pick one up, move it, and turn it over to read why. */
export function Drafts() {
  const [at, setAt] = useState(flat), [say, setSay] = useState(''), pile = useRef<HTMLDivElement>(null), moved = useRef(false);
  const set = (i: number, to: Partial<(typeof flat)[number]>) => setAt((a) => a.map((s, n) => (n === i ? { ...s, ...to } : s)));
  const top = () => Math.max(...at.map((s) => s.z)) + 1;
  /** Moves a sheet from where it is now, and keeps all of it on this part of the table. Kept as a share of the sheet, so it holds when the window changes. */
  const mover = (i: number, el: HTMLElement) => {
    const p = pile.current!.getBoundingClientRect(), r = el.getBoundingClientRect(), from = at[i], w = el.offsetWidth, h = el.offsetHeight;
    return (dx: number, dy: number) => set(i, { x: from.x + keep(dx, p.left - r.left, p.right - r.right) / w, y: from.y + keep(dy, p.top - r.top, p.bottom - r.bottom) / h });
  };
  const grab = (i: number) => (e: PointerEvent<HTMLButtonElement>) => {
    moved.current = false; const move = mover(i, e.currentTarget); set(i, { z: top() });
    drag(e, (dx, dy) => { if (Math.hypot(dx, dy) > 4) moved.current = true; if (moved.current) move(dx, dy); }, () => {});
  };
  const key = (i: number) => (e: KeyboardEvent<HTMLButtonElement>) => { const to = arrow(e); if (to) { set(i, { z: top() }); mover(i, e.currentTarget)(to[0] * 24, to[1] * 24); } };
  const turn = (i: number) => (e: { detail: number }) => {
    if (moved.current && e.detail) return; // that press was a drag
    setSay(at[i].turned ? `${drafts[i].name}, face up.` : drafts[i].why); set(i, { turned: !at[i].turned, z: top() });
  };
  return (
    <div tabIndex={-1} className={`${css.stop} ${css.drafts}`}>
      <h2>Three early drafts.</h2>
      <p className={css.how}>Turn a draft over to see why we dropped it.</p>
      <div ref={pile} className={css.pile}>
        {drafts.map((d, i) => (
          <button key={d.name} type="button" className={css.draft} data-turned={at[i].turned || undefined} aria-label={`${d.name}. ${at[i].turned ? `${d.why} Turn it back` : 'Turn it over'}`}
            style={{ '--x': `${at[i].x * 100}%`, '--y': `${at[i].y * 100}%`, zIndex: at[i].z } as CSSProperties} onPointerDown={grab(i)} onKeyDown={key(i)} onClick={turn(i)}>
            <span className={css.turner} aria-hidden="true"><span className={css.front}>{d.page}</span><span className={css.back}>{d.why}</span></span>
          </button>
        ))}
      </div>
      <button type="button" className={'btn ' + css.plain} disabled={at === flat} onClick={() => { setAt(flat); setSay('The pile is back as it was.'); }}>Put the pile back</button>
      <p role="status" className="sr">{say}</p>
    </div>
  );
}
