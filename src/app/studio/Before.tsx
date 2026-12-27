'use client';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { arrow, drag } from '@/components/drag';
import { calm, ease, once } from '@/scenes/canvas';
import { Shop } from './Shop';
import { Wall } from './Wall';
import css from './Before.module.css';

const keep = (v: number) => Math.min(100, Math.max(0, v)), pages = [<Shop key="0" />, <Shop key="1" after />];

/** One shop page, before and after. The line between them moves across. */
export function Before() {
  const [cut, setCut] = useState(88), pane = useRef<HTMLDivElement>(null), slide = useRef(0), moved = useRef(false);
  const hush = () => cancelAnimationFrame(slide.current);
  useEffect(() => {
    if (calm()) { setCut(50); return; }
    const seen = once(pane.current!, () => { const from = performance.now(), go = (t: number) => { const k = Math.min(1, Math.max(0, (t - from) / 1100)); setCut(88 - 38 * ease(k)); if (k < 1) slide.current = requestAnimationFrame(go); }; slide.current = requestAnimationFrame(go); });
    return () => { seen(); hush(); };
  }, []);
  const grab = (e: PointerEvent<HTMLDivElement>) => { hush(); moved.current = false; const w = e.currentTarget.clientWidth, from = cut; drag(e, (dx) => { if (Math.abs(dx) > 4) moved.current = true; if (moved.current) setCut(keep(from + (dx / w) * 100)); }, () => {}); };
  const key = (e: KeyboardEvent) => {
    const to = arrow(e), end = { Home: 0, End: 100 }[e.key];
    if (end !== undefined) e.preventDefault();
    if (to || end !== undefined) { hush(); setCut(end ?? keep(cut + (to![0] - to![1]) * 5)); }
  };
  return (
    <Wall form="wall-fog" foot={<h2 className={css.line}>Create meaningful differences.</h2>}>
      <div ref={pane} className={css.pane} style={{ '--cut': `${cut}%`, '--lit': 1 - cut / 100 } as CSSProperties} onPointerDown={grab} onClick={(e) => { if (moved.current) return; const r = pane.current!.getBoundingClientRect(); setCut(keep(((e.clientX - r.left) / r.width) * 100)); }}>
        <div role="img" aria-label="A lamp shop’s page before and after. Before, the lamp is off and the page says welcome to our store. After, the lamp is lit beside a chair, the page says a lamp for one good chair, and the button says buy it for $90." className={css.both}>
          <div aria-hidden="true">{pages[0]}</div><div aria-hidden="true" className={css.after}>{pages[1]}</div>
        </div>
        <div role="slider" tabIndex={0} className={css.seam} aria-label="The line between before and after" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(cut)} aria-valuetext={`${Math.round(100 - cut)}% of the new page`} onKeyDown={key} />
      </div>
    </Wall>
  );
}
