'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type FocusEvent } from 'react';
import { groups, services } from '@/data/services';
import css from './Rooms.module.css';
import { useNow } from './Stage';

const name = (slug: string) => services.find((s) => s.slug === slug)!.name.replace(' (front-end engineering)', '').replace('High stakes presentation, pitch', 'Pitch');

/** A room on Home for each group that has services. The group's name hangs in it, with one picture in front. */
export function Rooms() {
  const steps = groups.filter((g) => g.slugs.length).map((g) => ({ g, slug: g.form }));
  const now = useNow(), [i, set] = useState(0), { g } = steps[i];
  // Past the last room, or before the first: the words and cards leave with it.
  const away = !!now && steps.every((s) => s.slug !== now);
  useEffect(() => { const n = steps.findIndex((s) => s.slug === now); if (n < 0 || n === i) return; set(n); }, [now]); // eslint-disable-line react-hooks/exhaustive-deps
  const rail = useRef<HTMLElement>(null);
  useEffect(() => { const r = rail.current!, a = r.children[groups.indexOf(g)] as HTMLElement; r.scrollTo({ left: a.offsetLeft - (r.clientWidth - a.offsetWidth) / 2 }); }, [g]);
  // Straight there: rolling past every room would build each one on the way.
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  const reach = (e: FocusEvent, slug: string) => { if ((away || slug !== steps[i].slug) && e.target.matches(':focus-visible')) go(slug); };
  return (
    <div className={css.rooms}>
      <div className={css.over}>
        <div className={css.hold} data-away={away || undefined}>
          {steps.map(({ g, slug }, k) => (
            <article key={slug} className={css.about} data-on={k === i || undefined} onFocus={(e) => reach(e, slug)}>
              <h2>{g.name}</h2>
              <p>{g.text}</p>
              <Link className="btn" href={`/services#${g.id}`}>See {g.name.toLowerCase()}</Link>
            </article>
          ))}
          <ul className={css.list} key={g.id}>{g.slugs.map((v) => <li key={v}><Link href={`/services/${v}`}>{name(v)}</Link></li>)}</ul>
          <nav ref={rail} className={css.rail} aria-label="Kinds of work">{groups.map((v) => { const to = steps.find((s) => s.g === v); return to ? <a key={v.id} href={`#${v.id}`} aria-current={v === g || undefined} onClick={(e) => { e.preventDefault(); go(to.slug); }}><span>{v.name}</span></a> : <Link key={v.id} href={`/services#${v.id}`}><span>{v.name}</span></Link>; })}</nav>
        </div>
      </div>
      {steps.map(({ g, slug }, k) => (
        <div key={slug} id={slug} className={css.step} data-form={`${g.id}/${slug}`} data-tall={`tall:${g.id}/${slug}`} data-room data-entry={!k || undefined}><span id={g.id} /></div>
      ))}
    </div>
  );
}
