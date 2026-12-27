'use client';
import { useState } from 'react';
import { arrow, drag } from '@/components/drag';
import { useNext } from '@/components/useNext';
import { drop, headline, holds, least, months, most, rescue, start, type Claim as Words } from '@/demos/claim/logic';
import { Ask, Room } from './Room';
import css from './claim.module.css';

type State = { v: number[]; claim: Words; /** As it was before you settled the headline. */ before?: State; who?: string };
const fresh: State = { v: start, claim: headline(drop(start)) };
const fit = (n: number) => Math.min(most, Math.max(least, Math.round(n)));

/** Four slides on one set of numbers. Pull a bar and they follow, until the headline stops being true. */
export default function Claim() {
  const [s, set] = useState(fresh), [held, setHeld] = useState(false), next = useNext();
  const { v, claim } = s, d = drop(v), ok = holds(claim, d), fewer = v[0] - v[3], to = ok ? undefined : rescue(claim, v), words = headline(d);
  const pull = (i: number, n: number) => set((o) => (o.v[i] === fit(n) ? o : { v: o.v.with(i, fit(n)), claim: o.claim, who: months[i] }));
  const settle = (o: Partial<State>) => { next('last-month'); set({ ...s, who: undefined, ...o, before: s }); };

  const says = !ok ? 'Three slides followed. The headline is a promise, so its words are up to you.'
    : s.before ? 'The headline is true again.'
    : s.who ? `${s.who} moved. Three slides followed, and the headline is still true.`
    : 'Four slides, one set of numbers. The headline is true.';

  return (
    <Room name="Claim" ground="var(--tan)" ink="var(--pine)" says={says} moving={held}
      text="Pull a bar. Every slide that uses the number follows it, and the headline has to stay true."
      note="A made-up shop and made-up numbers. The headline comes from plain rules, with no AI model."
      tools={<>
        {s.before && <button type="button" className="btn" onClick={() => { next('rewrite'); set(s.before!); }}>Choose again</button>}
        <button type="button" className="btn" disabled={s === fresh} onClick={() => set(fresh)}>Put it back</button>
      </>}>
      <div className={css.deck}>
        <article className={css.lead}>
          <h3>{ok ? claim.text : <s>{claim.text}</s>}</h3>
          {!ok && <Ask title={d ? `The numbers say ${Math.round(Math.abs(d) * 100)}% ${d > 0 ? 'down' : 'up'}` : 'The numbers say nothing changed'}>
            <button type="button" id="rewrite" onClick={() => settle({ claim: words })}>Say “{words.text}”</button>
            {to !== undefined && <button type="button" onClick={() => settle({ v: v.with(3, to) })}>Set September to {to}</button>}
          </Ask>}
        </article>
        <article className={css.chart}>
          <h3>Lamps sent back, of every 100 sold</h3>
          <div className={css.bars}>
            {months.map((name, i) => (
              <div key={name} className={css.bar} id={i === 3 ? 'last-month' : undefined} role="slider" tabIndex={0} aria-label={name} aria-orientation="vertical" aria-valuemin={least} aria-valuemax={most} aria-valuenow={v[i]}
                onKeyDown={(e) => { const a = arrow(e); if (a) pull(i, v[i] + a[0] - a[1]); }}>
                <div className={css.grab} onPointerDown={(e) => {
                  const unit = e.currentTarget.lastElementChild!.getBoundingClientRect().height / v[i];
                  drag(e, (_, dy) => { setHeld(true); pull(i, v[i] - dy / unit); }, () => setHeld(false));
                }}><b>{v[i]}</b><i style={{ height: `calc(var(--full) * ${v[i] / most})` }} data-quiet={!ok || undefined} /></div>
                <span>{name.slice(0, 3)}<span>{name.slice(3)}</span></span>
              </div>
            ))}
          </div>
        </article>
        <article className={css.fact}><b>{Math.abs(fewer)}</b>{fewer ? `${fewer > 0 ? 'fewer' : 'more'} come back in every 100 sold` : 'no change in every 100 sold'}</article>
        <article className={css.fact}><b>{Math.abs(fewer * 20).toLocaleString('en-IN')}</b>{fewer < 0 ? 'more' : 'fewer'} parcels a month, at 2,000 lamps</article>
      </div>
    </Room>
  );
}
