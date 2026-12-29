'use client';
import { Book } from '@/components/Book';
import { Signature } from '@/app/studio/table/session';
import Link from 'next/link';
import { keepNotes } from '@/app/start/notes';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FocusEvent, type FormEvent } from 'react';
import { Shop } from '@/app/studio/Shop';
import { Drafts } from './Drafts';
import { Glass } from './Glass';
import { reach } from './reach';
import css from './Table.module.css';

/** The same words as the media query in Table.module.css. Anywhere else the table runs down the page. */
const LONG = '(min-width: 1001px) and (min-height: 700px) and (min-aspect-ratio: 5/4) and (prefers-reduced-motion: no-preference)';

/** One job on one long table. The page scrolls down as usual, and the table goes by from right to left. */
export function Table() {
  const outer = useRef<HTMLElement>(null), table = useRef<HTMLDivElement>(null), router = useRouter();
  const [lit, setLit] = useState(false), [job, setJob] = useState('');

  useEffect(() => {
    const long = matchMedia(LONG);
    const go = () => {
      const o = outer.current; if (!o) return; // a last scroll can arrive as the page is left
      const far = o.offsetHeight - innerHeight;
      table.current!.style.transform = long.matches ? `translate3d(${-Math.min(far, Math.max(0, -o.getBoundingClientRect().top))}px, 0, 0)` : '';
    };
    go();
    addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); long.addEventListener('change', go);
    return () => { removeEventListener('scroll', go); removeEventListener('resize', go); long.removeEventListener('change', go); };
  }, []);

  // The browser can’t scroll sideways to what has the focus here, so the page does.
  const show = (e: FocusEvent) => {
    const el = e.target;
    if (!matchMedia(LONG).matches || !el.matches(':focus-visible')) return; // a mouse is already on it, and the table must not move under it
    // A frame later, because Safari does its own scrolling first.
    requestAnimationFrame(() => { const r = el.getBoundingClientRect(), by = reach(r.left, r.right, innerWidth); if (by) scrollBy({ top: by, behavior: 'instant' }); });
  };
  const visit = (index: number) => {
    const stop = table.current!.querySelectorAll<HTMLElement>('.' + css.stop)[index];
    stop.focus({ preventScroll: true });
    if (!matchMedia(LONG).matches) {
      stop.scrollIntoView({ block: 'start' });
      return;
    }
    const o = outer.current!;
    const center = table.current!.offsetLeft + stop.offsetLeft + stop.offsetWidth / 2;
    const offset = Math.max(0, Math.min(center - innerWidth / 2, o.offsetHeight - innerHeight));
    scrollBy({ top: o.getBoundingClientRect().top + offset, behavior: 'instant' });
  };
  const start = (e: FormEvent) => {
    e.preventDefault();
    keepNotes(job.trim());
    router.push('/start');
  };

  return (
    <section ref={outer} className={css.outer} data-form="wall-clay" onFocus={show}>
      <div className={css.window}>
        <nav aria-label="How we work" className={css.index}>
          {['Note', 'Drafts', 'Detail', 'Result', 'Brief'].map((name, i) =>
            <button type="button" key={name} onClick={() => visit(i)}><small aria-hidden="true">0{i + 1}</small>{name}</button>)}
        </nav>
        <div ref={table} className={css.table} data-solid>
          <svg className={css.cord} viewBox="0 0 610 88" aria-hidden="true"><path d="M96 56C98 84 122 78 126 62S150 44 180 46S240 74 258 66S262 40 290 40S362 66 378 58S380 34 396 40S396 70 400 82" /></svg>

          <div tabIndex={-1} className={`${css.stop} ${css.open}`}>
            <h1>One job,<br />start to<br />finish.</h1>
            <p className={css.lead}>Newance is an independent design and technology studio. Follow one made-up lamp shop from its first note to a working page.</p>
            <div className={css.photo} aria-hidden="true" />
            <figure className={css.note}>
              <blockquote>Our page looks like everyone else’s.</blockquote>
              <figcaption><Signature /> Oak &amp; Brass, lamp shop</figcaption>
            </figure>
          </div>

          <Drafts />
          <Glass />

          <div tabIndex={-1} className={`${css.stop} ${css.done}`}>
            <h2>Switch the lamp on.</h2>
            <div className={css.page} data-lit={lit || undefined} role="img" aria-label={lit ? 'The finished page. The lamp is lit beside a chair. It says a lamp for one good chair, and the button says buy it for $90.' : 'The old page. The lamp is off, and it says welcome to our store.'}>
              <div aria-hidden="true"><Shop /></div><div aria-hidden="true" className={css.night}><Shop after /></div>
            </div>
            <button type="button" className={css.switch} aria-pressed={lit} onClick={() => setLit(!lit)}><i className="rocker" aria-hidden="true" /><span>Lamp</span></button>
            <div className={css.judge}>
              <p>Try the working samples for each service.</p>
              <Link href="/services" className={'btn ' + css.plain}>See the services</Link>
            </div>
          </div>

          <form tabIndex={-1} className={`${css.stop} ${css.yours}`} onSubmit={start}>
            <h2>Your turn.</h2>
            <label htmlFor="job">What are you making?</label>
            <textarea id="job" className="ruled" rows={1} value={job} onChange={(e) => setJob(e.target.value)} aria-describedby="job-note" />
            <button className="btn decide">Start a project</button>
            <p id="job-note" className="small">Your words go with you to the brief. Nothing is&nbsp;sent. <Book /></p>
          </form>
        </div>
      </div>
    </section>
  );
}
