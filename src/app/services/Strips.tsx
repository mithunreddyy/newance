'use client';
import Link from 'next/link';
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { arrow, drag } from '@/components/drag';
import { Price } from '@/components/Price';
import { services } from '@/data/services';
import css from './Strips.module.css';

const cost = (i: number) => +services[i].from.slice(1), costs = services.map((_, i) => cost(i)), least = Math.min(...costs), most = Math.max(...costs), middle = (services.length - 1) / 2;
/** Short enough to print on a strip. The full name is under the fan. */
const short = (name: string) => name.replace(/ \(.*/, '').replace('High stakes presentation, pitch', 'Pitch').replace('Production-ready design', 'Design').replace(' development', '').replace('software/app', 'app');

/** Twelve strips on one pin, like a book of paint colours. A strip is as long as its starting price is high. */
export function Strips() {
  const [at, pick] = useState(services.findIndex((s) => s.slug === 'website')), pin = useRef<HTMLElement>(null), deck = useRef<HTMLDivElement>(null), s = services[at];
  const aim = (x: number, y: number) => {
    const r = pin.current!.getBoundingClientRect(), angle = Math.atan2(x - r.left - r.width / 2, r.top + r.height / 2 - y) * 180 / Math.PI, step = parseFloat(getComputedStyle(deck.current!).getPropertyValue('--step'));
    pick(Math.max(0, Math.min(services.length - 1, Math.round(angle / step + middle))));
  };
  // A swipe up or down scrolls the page. Across the fan, it picks.
  const sweep = (e: PointerEvent<HTMLDivElement>) => { const { clientX: x, clientY: y } = e; let on = false; drag(e, (dx, dy) => { on ||= Math.abs(dx) > 6; if (on) aim(x + dx, y + dy); }, () => {}); };
  const walk = (e: KeyboardEvent<HTMLDivElement>) => {
    const to = arrow(e);
    if (!to) return;
    const next = Math.max(0, Math.min(services.length - 1, at + (to[0] || -to[1])));
    pick(next); deck.current!.querySelectorAll('button')[next].focus();
  };
  return <section className={css.fan} data-solid>
    <div className={css.say}><h1>Services</h1><p>Twelve strips on one pin. The longer the strip, the higher it starts.</p></div>
    <div ref={deck} className={css.deck} role="group" aria-label="Choose a service" onPointerDown={sweep} onKeyDown={walk} onClick={(e) => { if (e.detail) aim(e.clientX, e.clientY); }}>
      <div>
        {services.map((v, i) => <button key={v.slug} type="button" aria-pressed={i === at} aria-label={`${v.name}, from ${v.from}`} onClick={(e) => { if (!e.detail) pick(i); }}
          style={{ '--turn': i - middle, '--part': Math.sign(i - at), '--long': (costs[i] - least) / (most - least), zIndex: i === at ? 20 : 12 - Math.abs(i - at) } as CSSProperties}>
          <b>{v.from}</b><span>{short(v.name)}</span>
        </button>)}
        <i ref={pin} aria-hidden="true" />
      </div>
    </div>
    <div className={css.foot}>
      <div role="status"><h2>{s.name}</h2><p>{s.line}</p><p className={css.price}><Price s={s} /></p></div>
      <Link className="btn decide" href={`/services/${s.slug}`} aria-label={`See what you get: ${s.name}`}>See what you get</Link>
    </div>
  </section>;
}
