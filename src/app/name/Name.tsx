'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useChoice } from '@/app/studio/table/session';
import { useDrawings, useSettled } from '@/samples/useDrawings';
import { given, long, ours, span } from '@/samples/word';
import css from './Name.module.css';

const pieces = [['brand-identity', 'Brand identity'], ['pitch-deck', 'Pitch deck'], ['design-system', 'Design system'], ['animation', 'Animation'], ['website', 'Website'], ['framer-webflow', 'Framer and Webflow'], ['web-app', 'Web app'], ['mobile-app', 'Mobile app'], ['design-engineering', 'Design engineering'], ['full-stack', 'Full-stack'], ['ai-agents', 'AI agents'], ['automations', 'Automations']];

/** The visitor gives a name once. It is in every drawing here, and then in the rest of the site. */
export function Name() {
  const [word, write] = useChoice('own'), [near, come] = useState(false), box = useRef<HTMLUListElement>(null), empty = !word.trim();
  // The big word answers each key at once. The twelve drawings follow.
  const drawn = useSettled(word), Drawing = useDrawings(near)?.default;
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { watch.disconnect(); come(true); } }, { rootMargin: '200px' });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  return <section id="name" className={css.name} data-solid data-tone="light">
    <h2><label htmlFor="own-word">What do you call it?</label></h2>
    <input id="own-word" value={word} maxLength={long} autoComplete="off" autoCapitalize="off" spellCheck={false} style={{ '--span': span(word) } as CSSProperties} onFocus={(e) => { if (!given(word)) e.currentTarget.select(); }} onChange={(e) => write(e.target.value)} />
    <div className={css.ask}>
      <p role="status">{empty ? 'Type a name, or any word.' : given(word) ? `${given(word)}, made twelve ways. It goes with you round the site.` : 'Type a name, or any word. Twelve services each make something from it.'}</p>
      <div>
        {word !== ours && <button type="button" className="btn" onClick={() => write(ours)}>Put newance back</button>}
        {!empty && <Link className="btn decide" href="/poster">See the poster</Link>}
      </div>
    </div>
    <ul ref={box}>{pieces.map(([slug, name]) => <li key={slug}><Link href={`/services/${slug}#word`}><span className={css.art}>{Drawing && <Drawing slug={slug} word={drawn} W={600} H={460} aria-hidden="true" />}</span>{name}</Link></li>)}</ul>
  </section>;
}
