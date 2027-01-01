'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { arrow, drag } from '@/components/drag';
import { studies } from '@/data/work';
import { useDrawings } from '@/samples/useDrawings';
import { given } from '@/samples/word';
import { useChoice } from '../studio/table/session';
import { glide } from '@/scenes/glide';
import css from './Slats.module.css';

const count = 18, ten = studies.map((s) => ({ name: s.name as string, question: s.question as string, image: `/work/${s.slug}.webp`, href: '/work/' + s.slug, go: 'See ' + s.name }));
const keep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** One wall of turning slats. Each carries a strip of two projects, so halfway between them you see both. */
export function Slats() {
  // The visitor’s own word, if they gave one, hangs in front of the ten.
  const own = given(useChoice('own')[0]), Picture = useDrawings(!!own)?.Picture, [image, ready] = useState(''), wall = own && image ? [{ name: own, question: 'Your word hangs first. Keep walking and our work turns in behind it.', image, href: '/poster', go: 'See the poster' }, ...ten] : ten, last = wall.length - 1;
  const [at, set] = useState(0.46), stop = useRef(() => {}), frame = useRef<HTMLDivElement>(null);
  useEffect(() => () => stop.current(), []);
  const go = (to: number, ms = 1100) => { stop.current(); const from = at; stop.current = glide(ms, (k) => set(k === 1 ? to : from + (to - from) * k)); };
  const first = Math.min(last - 1, Math.floor(at)), part = at - first, near = Math.round(at), still = Math.abs(at - near) < 0.02;
  const a = wall[first], b = wall[first + 1], one = wall[near];
  const pull = (e: PointerEvent<HTMLDivElement>) => {
    stop.current();
    const from = at, wide = frame.current!.clientWidth;
    let now = from, moved = false;
    drag(e, (dx) => { moved ||= Math.abs(dx) > 6; if (moved) set(now = keep(from - dx / wide * 1.3, 0, last)); }, () => { if (moved) { const to = Math.round(now); stop.current = glide(500, (k) => set(k === 1 ? to : now + (to - now) * k)); } });
  };
  const next = () => (still ? (near === last ? 0 : near + 1) : first + 1), back = () => (still ? near - 1 : first);
  const dragged = useRef(0);
  const keys = (e: KeyboardEvent) => { const to = arrow(e); if (to) go(keep((to[0] || -to[1]) > 0 ? (still ? near + 1 : first + 1) : back(), 0, last)); };
  return <section className={css.walk} aria-label="Ten projects on one wall">
    {own && Picture && <Picture slug="website" word={own} W={1120} H={1000} onReady={ready} />}
    {/* Everything here can be done with the slider and the two buttons. */}
    <div ref={frame} className={css.sign} aria-hidden="true" onPointerDown={(e) => { dragged.current = e.clientX; pull(e); }} onClick={(e) => { if (Math.abs(e.clientX - dragged.current) < 7) go(next()); }}>
      <div style={{ '--count': count } as CSSProperties}>
        {Array.from({ length: count }, (_, i) => {
          const v = keep(part * 1.9 - 0.9 * i / (count - 1), 0, 1), turn = -120 * v * v * (3 - 2 * v);
          return <div key={i} className={css.slat} style={{ '--turn': turn + 'deg', '--x': i / (count - 1) * 100 + '%' } as CSSProperties}>
            {[a, b].map((s, k) => <i key={k} style={{ backgroundImage: `url(${s.image})`, '--dim': keep(Math.abs(turn + k * 120) / 110, 0, 0.75) } as CSSProperties} />)}
          </div>;
        })}
      </div>
    </div>
    <div className={css.foot}>
      <div role="status"><h2>{still ? one.name : `${a.name} and ${b.name}`}</h2><p>{still ? one.question : a.href === '/poster' ? 'Your word and our work on one wall. Keep walking to see one.' : 'Two projects on one wall. Keep walking to see one.'}</p></div>
      <div className={css.steps}>
        <label>Where you’re standing<input type="range" min={0} max={last} step={0.01} value={at} aria-valuetext={still ? one.name : `Between ${a.name} and ${b.name}`} onKeyDown={keys} onChange={(e) => { stop.current(); set(e.target.valueAsNumber); }} /></label>
        <div>
          <button type="button" className="btn" disabled={at <= 0} onClick={() => go(back())}>Walk back</button>
          <button type="button" className="btn" onClick={() => go(next())}>{still && near === last ? 'Back to the start' : 'Keep walking'}</button>
          {still && <Link className="btn decide" href={one.href}>{one.go}</Link>}
        </div>
      </div>
    </div>
  </section>;
}
