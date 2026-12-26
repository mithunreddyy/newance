'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { Price } from '@/components/Price';
import { groups, services } from '@/data/services';
import { flatten, formOf, useFont } from '@/stage/forms';
import css from './page.module.css';

/** The picture from the stage, printed flat. It is drawn the first time its folder opens. */
function Print({ form, on }: { form: string; on: boolean }) {
  const box = useRef<HTMLCanvasElement>(null), [done, setDone] = useState(false);
  useEffect(() => {
    if (!on || done) return;
    let gone = false;
    const family = getComputedStyle(document.documentElement).getPropertyValue('--bricolage') || getComputedStyle(document.body).fontFamily;
    Promise.all([500, 700].map((w) => document.fonts.load(`${w} 20px ${family}`))).catch(() => {}).then(() => {
      const c = box.current;
      if (gone || !c) return;
      useFont(family);
      const full = flatten(form);
      c.width = 900; c.height = Math.round((900 * full.height) / full.width);
      c.getContext('2d')!.drawImage(full, 0, 0, c.width, c.height);
      setDone(true);
    });
    return () => { gone = true; };
  }, [form, on, done]);
  return <span className={css.picture} style={{ background: formOf(form).ground }}><canvas ref={box} aria-hidden="true" data-done={done || undefined} /></span>;
}

/** Six folders in a drawer. One comes open at a time, and the ones in front slide down to make room. */
export default function Folders() {
  const [open, setOpen] = useState(groups[0].id), box = useRef<HTMLDivElement>(null);

  /** Opens a folder and brings it into view. It works out where the folder will rest once the one above it has closed. */
  const show = (id: string, was: string) => {
    setOpen(id);
    if (!id) return;
    const all = [...box.current!.children], me = document.getElementById(id)!, old = was && was !== id && document.getElementById(was);
    const slide = (el: Element) => el.querySelector<HTMLElement>(`.${css.slide}`)!, lip = parseFloat(getComputedStyle(slide(me).parentElement!).paddingBottom);
    const top = me.getBoundingClientRect().top - (old && all.indexOf(old) < all.indexOf(me) ? slide(old).offsetHeight - lip : 0);
    const over = top + me.offsetHeight + slide(me).firstElementChild!.scrollHeight - lip - innerHeight, by = top < 90 ? top - 90 : Math.max(0, Math.min(top - 90, over));
    if (by) scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  // A link like /services#growth arrives with that folder already open, so nothing moves while the browser finds its place.
  useEffect(() => {
    const go = () => {
      const id = location.hash.slice(1), all = box.current!;
      if (!groups.some((g) => g.id === id)) return;
      all.dataset.still = '';
      flushSync(() => setOpen(id));
      document.getElementById(id)!.scrollIntoView({ behavior: 'instant' });
      requestAnimationFrame(() => { delete all.dataset.still; });
    };
    const first = requestAnimationFrame(go);
    addEventListener('hashchange', go); return () => { cancelAnimationFrame(first); removeEventListener('hashchange', go); };
  }, []);

  return (
    <div className={css.drawer} ref={box} data-solid>
      {groups.map((g, i) => {
        const on = open === g.id, kinds = services.filter((s) => g.slugs.includes(s.slug));
        return (
          <section key={g.id} id={g.id} className={css.folder} data-open={on || undefined} style={{ '--i': i } as CSSProperties}>
            <h2><button type="button" aria-expanded={on} aria-controls={`${g.id}-in`} onClick={() => show(on ? '' : g.id, open)}>{g.name}</button></h2>
            <div className={css.body}>
              <div className={css.slide} id={`${g.id}-in`} inert={!on}>
                <div className={css.inside}>
                  <div className={css.about}>
                    <p>{g.text}</p>
                    {!kinds.length && <><p className={css.none}>There’s no set price for this yet. Tell us what you have, and we’ll price what it&nbsp;needs.</p><Link className="btn" href={`/start?service=${g.id}`}>Write to us about {g.name.toLowerCase()}</Link></>}
                  </div>
                  <ul data-many={kinds.length > 2 || undefined}>
                    {kinds.map((s, k) => <li key={s.slug} style={{ '--k': k } as CSSProperties}><Link href={`/services/${s.slug}`}><b>{s.name}</b><Price s={s} /><Print form={s.slug} on={on} /></Link></li>)}
                    {!kinds.length && <li className={css.lone}><Print form={g.form} on={on} /></li>}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
