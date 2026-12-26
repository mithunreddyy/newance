'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { services, type Service } from '@/data/services';
import { look } from '@/stage/Stage';
import css from './page.module.css';

const cost = (s: Service) => Number(s.from.slice(1));
const priced = [...services].sort((a, b) => cost(a) - cost(b));

/** A price is four boards: a dollar sign and three figures. Under each figure is one thing that changes it. */
export default function Quote({ first }: { first: string }) {
  const [slug, setSlug] = useState(first), [notes, setNotes] = useState<Record<string, string>>({}), router = useRouter();
  const s = services.find((v) => v.slug === slug)!;
  useEffect(look, [slug]);
  // On a phone the names are one sliding row. Start with the chosen one in view.
  const row = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    const el = row.current!, on = el.querySelector(':checked')!.parentElement!;
    el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, []);

  // What you wrote stays in this tab. It never goes in the address.
  function carry(e: FormEvent) {
    e.preventDefault();
    const text = s.price.flatMap((p) => (notes[slug + p]?.trim() ? `${p}: ${notes[slug + p].trim()}` : [])).join('\n');
    try { if (text) sessionStorage.setItem('brief', text); } catch { /* storage is off: the brief opens empty */ }
    router.push(`/start?service=${slug}`);
  }

  return (
    <form className={css.page} action="/start" onSubmit={carry} data-form={`price-${slug}`} data-first>
      <div className={css.pick}>
        <h1>Pricing</h1>
        <fieldset ref={row}>
          <legend>Starts at</legend>
          {priced.map((v) => <label key={v.slug}><input type="radio" name="service" value={v.slug} checked={v.slug === slug} onChange={() => setSlug(v.slug)} /><span>{v.name}</span><span className="num">{v.from}</span></label>)}
        </fieldset>
      </div>
      <div className={css.quote}>
        <h2 aria-live="polite">{s.name} from&nbsp;{s.from}</h2>
        <div className={css.spot} data-spot />
        <div className={css.under}>
          <p>Three things change the&nbsp;price. Write what you know so&nbsp;far.</p>
          {s.price.map((p) => <label key={slug + p}><span>{p}</span><textarea className="ruled" rows={2} value={notes[slug + p] ?? ''} onChange={(e) => setNotes({ ...notes, [slug + p]: e.target.value })} /></label>)}
        </div>
        <div className={css.end}>
          <button className="btn decide">Put this in a brief</button>
          <p className="small">In US dollars. Hosting and other companies’ fees are&nbsp;separate.</p>
        </div>
      </div>
    </form>
  );
}
