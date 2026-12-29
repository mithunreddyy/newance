'use client';
import { Book } from '@/components/Book';
import Link from 'next/link';
import { Scope } from '@/app/studio/table/Controls';
import { scopeText } from '@/app/studio/table/project';
import { useStudio } from '@/app/studio/table/session';
import { keepNotes } from '@/app/start/notes';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { services } from '@/data/services';
import { formOf } from '@/stage/forms';
import { look } from '@/stage/Stage';
import css from './page.module.css';

const cost = (slug: string) => Number(services.find((s) => s.slug === slug)!.from.slice(1));
const most = Math.max(...services.map((s) => cost(s.slug)));
/** How the sheet is cut: rows, then pairs, then pieces with their colour. On a phone every pair is a row. */
const cuts: [slug: string, colour: string][][][] = [
  [[['web-app', 'pine'], ['ai-agents', 'sheet']], [['website', 'honey'], ['animation', 'ink']]],
  [[['framer-webflow', 'sage'], ['automations', 'sheet']], [['mobile-app', 'flame'], ['design-system', 'ink']]],
  [[['brand-identity', 'honey'], ['full-stack', 'moss']], [['design-engineering', 'sheet'], ['pitch-deck', 'pine']]],
];
const sum = (slugs: string[]) => slugs.reduce((n, s) => n + cost(s), 0);
const grow = (n: number, extra = {}) => ({ '--grow': n, ...extra }) as CSSProperties;

/** One sheet cut into twelve. A piece takes as much of it as it costs. Lift one out and the work stands in the gap. */
export default function Quote({ first }: { first?: string }) {
  const { job } = useStudio();
  const [open, setOpen] = useState(first), [notes, setNotes] = useState<Record<string, string>>({});
  const picture = open ? formOf(open) : null;
  const router = useRouter(), spot = useRef<HTMLDivElement>(null);

  // The picture follows its gap while the gap changes size.
  useEffect(() => {
    look(); if (!spot.current) return;
    const watch = new ResizeObserver(look); watch.observe(spot.current); return () => watch.disconnect();
  }, [open]);

  function lift(slug: string, piece: HTMLElement) {
    const change = () => {
      flushSync(() => setOpen(open === slug ? undefined : slug));
      const { top } = piece.getBoundingClientRect();
      if (top < 80 || top > innerHeight * 0.6) piece.scrollIntoView({ behavior: 'instant' });
    };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(change); else change();
  }

  // What you wrote stays in this tab. It never goes in the address.
  function carry(e: FormEvent, slug: string, asks: string[]) {
    e.preventDefault();
    const text = asks.flatMap((p) => (notes[slug + p]?.trim() ? `${p}: ${notes[slug + p].trim()}` : [])).join('\n');
    const include = slug === 'website' && (job.pages > 1 || job.features.length > 0);
    keepNotes(include ? [scopeText(job), text].filter(Boolean).join('\n') : text);
    router.push(`/start?service=${slug}`);
  }

  const piece = ([slug, colour]: [string, string]) => {
    const s = services.find((v) => v.slug === slug)!, out = open === slug;
    return (
      <section key={slug} className={css.piece} data-colour={colour} data-out={out || undefined} data-solid={out ? undefined : true} style={grow(cost(slug), { '--part': cost(slug) / most, viewTransitionName: `piece-${slug}`, viewTransitionClass: out ? undefined : colour })}>
        <h2>
          <button type="button" aria-expanded={out} onClick={(e) => lift(slug, e.currentTarget.closest('section')!)}>
            <span>{s.name}</span> <b className="num">{s.from}</b>{out && <i>Put it back</i>}
          </button>
        </h2>
        {out && (
          <div className={css.gap}>
            <div className={css.spot} data-spot ref={spot} style={{ '--picture': picture && picture.w / picture.h } as CSSProperties} />
            <form id="pricing-brief" className={css.paper} action="/start" onSubmit={(e) => carry(e, slug, s.price)} data-solid>
              <p>That is where it starts. Three things change&nbsp;it.</p>
              {slug === 'website' && <details><summary>Build a picture of the site</summary><Scope preview /></details>}
              {s.price.map((p) => <label key={p}>{p}<textarea className="ruled" rows={1} value={notes[slug + p] ?? ''} onChange={(e) => setNotes({ ...notes, [slug + p]: e.target.value })} /></label>)}
              <div><button className="btn decide">Put this in a brief</button><Link href={`/services/${slug}`}>See what you&nbsp;get</Link></div>
            </form>
          </div>
        )}
      </section>
    );
  };

  return (
    <div className={css.page} data-form={open ? `price-${open}` : 'wall'} data-first>
      <div className={css.head}>
        <h1>Pricing</h1>
        <p>The bigger the piece, the higher it starts. Lift one out to see what changes its price.</p>
      </div>
      <div className={css.wall} data-open={open ? true : undefined}>
        {cuts.map((row, i) => (
          <div key={i} className={css.row} data-out={row.flat().some(([s]) => s === open) || undefined} style={grow(sum(row.flat().map(([s]) => s)))}>
            {row.map((pair, j) => <div key={j} className={css.pair} data-out={pair.some(([s]) => s === open) || undefined} style={grow(sum(pair.map(([s]) => s)))}>{pair.map(piece)}</div>)}
          </div>
        ))}
      </div>
      <p className={css.foot}><Link href="/studio/table/order#scope">Plan a first release</Link>. Prices are in US dollars. Hosting and other companies’ fees are separate. Growth and Evolution have no set price yet. <Link href="/start">Tell us what you&nbsp;need</Link>. <Book /></p>
    </div>
  );
}
