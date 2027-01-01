'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type FocusEvent } from 'react';
import { groups, services } from '@/data/services';
import { Price } from '@/components/Price';
import css from './Rooms.module.css';
import { useNow } from './Stage';

const name = (slug: string) => services.find((s) => s.slug === slug)!.name.replace(' (front-end engineering)', '').replace('High stakes presentation, pitch', 'Pitch');

/** On Home, a room for each group with services. On the services page, all six. A group's name hangs in each one, and the picture in front of it is rebuilt for every piece of work. `short` shows one picture in each room. */
export function Rooms({ short }: { short?: boolean }) {
  const steps = groups.filter((g) => !short || g.slugs.length).flatMap((g) => (short || !g.slugs.length ? [g.form] : g.slugs).map((slug) => ({ g, slug, s: services.find((s) => s.slug === slug) })));
  const now = useNow(), [i, set] = useState(0), { g } = steps[i];
  // Past the last room, or before the first: the words and cards leave with it.
  const away = !!now && steps.every((s) => s.slug !== now);
  // The address keeps up, so going back, or sharing it, returns to the same room.
  useEffect(() => { const n = steps.findIndex((s) => s.slug === now); if (n < 0 || n === i) return; set(n); if (!short) history.replaceState(null, '', `#${now}`); }, [now]); // eslint-disable-line react-hooks/exhaustive-deps
  const rail = useRef<HTMLElement>(null);
  useEffect(() => { const r = rail.current!, a = r.children[groups.indexOf(g)] as HTMLElement; r.scrollTo({ left: a.offsetLeft - (r.clientWidth - a.offsetWidth) / 2 }); }, [g]);
  // Straight there: rolling past every room would build each one on the way.
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  const reach = (e: FocusEvent, slug: string) => { if ((away || slug !== steps[i].slug) && e.target.matches(':focus-visible')) go(slug); };
  return (
    <div className={css.rooms}>
      <div className={css.over}>
        <div className={css.hold} data-away={away || undefined}>
          {steps.map(({ g, slug, s }, k) => (
            <article key={slug} className={css.about} data-on={k === i || undefined} onFocus={(e) => reach(e, slug)}>
              <h2>{short || !s ? g.name : s.name}</h2>
              <p>{short ? g.text : s ? s.line : `${g.text} No set price yet.`}</p>
              {!short && s && <p className={css.price}><Price s={s} /></p>}
              {short ? <Link className="btn" href={`/services#${g.id}`}>See {g.name.toLowerCase()}</Link> : s ? <Link className="btn" href={`/services/${slug}`} aria-label={`See what you get: ${s.name}`}>See what you get</Link> : <Link className="btn" href="/start">Write to us</Link>}
            </article>
          ))}
          {g.slugs.length > 0 && <ul className={css.list} key={g.id}>{g.slugs.map((v) => <li key={v}>{short ? <Link href={`/services/${v}`}>{name(v)}</Link> : <a href={`#${v}`} aria-current={v === steps[i].slug || undefined} onClick={(e) => { e.preventDefault(); go(v); }}>{name(v)}</a>}</li>)}</ul>}
          <nav ref={rail} className={css.rail} aria-label="Kinds of work">{groups.map((v) => { const to = steps.find((s) => s.g === v); return to ? <a key={v.id} href={`#${v.id}`} aria-current={v === g || undefined} onClick={(e) => { e.preventDefault(); go(to.slug); }}><span>{v.name}</span></a> : <Link key={v.id} href={`/services#${v.id}`}><span>{v.name}</span></Link>; })}</nav>
        </div>
      </div>
      {steps.map(({ g, slug }, k) => (
        <div key={slug} id={slug} className={css.step} data-form={`${g.id}/${slug}`} data-tall={`tall:${g.id}/${slug}`} data-room data-entry={!k || undefined}>{steps[k - 1]?.g !== g && g.id !== slug && <span id={g.id} />}</div>
      ))}
    </div>
  );
}
