'use client';
import { useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { Shop } from '@/app/studio/Shop';
import { arrow, drag } from '@/components/drag';
import { keep, lamp, sees } from './reach';
import css from './Table.module.css';

const rest = { x: 0.84, y: 0.74 };

/** The old page under a magnifying glass. The one thing everyone missed is marked, and only the glass shows it. */
export function Glass() {
  const [at, setAt] = useState(rest), [held, setHeld] = useState(false), [found, setFound] = useState(false), page = useRef<HTMLDivElement>(null);
  const put = (x: number, y: number) => {
    const to = { x: keep(x, 0, 1), y: keep(y, 0, 1) }, p = page.current!;
    setAt(to); if (sees(to.x, to.y, p.offsetHeight / p.offsetWidth)) setFound(true);
  };
  const grab = (e: PointerEvent<HTMLDivElement>) => { const r = page.current!.getBoundingClientRect(), from = at; setHeld(true); drag(e, (dx, dy) => put(from.x + dx / r.width, from.y + dy / r.height), () => setHeld(false)); };
  const key = (e: KeyboardEvent) => { const to = arrow(e); if (to) put(at.x + to[0] * 0.04, at.y + to[1] * 0.06); };
  const press = (e: MouseEvent) => { if ((e.target as Element).closest('[role=group]')) return; const r = page.current!.getBoundingClientRect(); put((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
  return (
    <div tabIndex={-1} className={`${css.stop} ${css.look}`}>
      <h2>What did we miss?</h2>
      <div ref={page} className={css.page} onClick={press}>
        <div role="img" aria-label="The lamp shop’s old page. It says welcome to our store, quality lighting for everyone. A floor lamp stands in the middle."><div aria-hidden="true"><Shop /></div></div>
        <div role="group" tabIndex={0} aria-label="Magnifying glass. Move it with the arrow keys." className={css.glass} data-held={held || undefined} style={{ '--x': at.x, '--y': at.y } as CSSProperties} onPointerDown={grab} onKeyDown={key}>
          <div className={css.lens} aria-hidden="true"><div className={css.big}><Shop /><span className={css.tag}>Off</span></div></div>
        </div>
      </div>
      <div className={css.foot}>
        <p role="status">{found ? 'It’s a lamp shop, and the lamp is off.' : 'Move the glass over the page.'}</p>
        {found
          ? <button type="button" className={'btn ' + css.plain} onClick={() => { setAt(rest); setFound(false); }}>Put the glass back</button>
          : <button type="button" className={'btn ' + css.plain} onClick={() => put(lamp.x, lamp.y)}>Find the lamp</button>}
      </div>
    </div>
  );
}
