'use client';
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { arrow, drag } from '@/components/drag';
import { keep } from './reach';
import { Shop } from '../studio/Shop';
import css from './Table.module.css';

const drafts: { name: string; why: string; page: ReactNode }[] = [
  { name: 'Twelve lamps', why: 'Twelve lamps, all the same size. You don’t know where to look.', page: <div className={css.twelve}><b>Oak &amp; Brass</b><span>All lamps</span><div>{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div></div> },
  { name: 'Only words', why: 'You can read the whole page and never see a lamp.', page: <div className={css.only}><b>Oak &amp; Brass</b><p>Light changes a room.</p></div> },
  { name: 'The sale', why: 'It sells for one weekend. After that, this is the cheap shop.', page: <div className={css.sale}><b>Oak &amp; Brass</b><p>20%<br />off</p><span>Every lamp, this weekend</span><i /></div> },
];
export function Archive() {
  const [draft, select] = useState(0);
  const [cut, reveal] = useState(48);
  return <section data-solid className={css.archive}>
    <h2>What we kept.</h2>
    <div className="picks">{drafts.map(({name},i)=>
      <button key={name} aria-pressed={draft===i} onClick={()=>{select(i);reveal(48);}}>{name}</button>)}</div>
    <div className={css.compare} aria-hidden="true"
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);
        const r=e.currentTarget.getBoundingClientRect();
        reveal(Math.round(100*(r.right-e.clientX)/r.width));}}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){
        const r=e.currentTarget.getBoundingClientRect();
        reveal(Math.max(0,Math.min(100,Math.round(100*(r.right-e.clientX)/r.width))));
      }}}>
      <Shop after/>
      <div key={draft} className={css.front} style={{clipPath:'inset(0 '+cut+'% 0 0)'}}>{drafts[draft].page}</div>
      <i style={{right:cut+'%'}}/>
    </div>
    <label>Reveal the final page · {cut}%<input type="range" min="0" max="100" value={cut} onChange={e=>reveal(Number(e.target.value))}/></label>
    <p role="status">{cut===0?'Early draft. ':cut===100?'Final page. ':''}{drafts[draft].why} {['One lamp gives your eye a place to land.','The chair shows how large the lamp is.','The pool of light shows what you’re buying.'][draft]}</p>
  </section>;
}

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
