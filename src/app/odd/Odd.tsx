'use client';
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { Adjust } from '@/components/Range';
import { choices, headline, orders, said, sort } from './odd';
import css from './Odd.module.css';

const usual = 5;
/** You clear the first payment. The rule does the rest, and stops at the one it shouldn't decide. */
export function Odd() {
  const [going, go] = useState(false), [allow, set] = useState(usual), [made, decide] = useState<Record<number, number>>({});
  const { cleared, waiting } = sort(orders, allow), open = waiting.filter((o) => made[o.id] === undefined), done = waiting.filter((o) => made[o.id] !== undefined), one = open[0];
  const undo = (id: number) => decide(Object.fromEntries(Object.entries(made).filter(([k]) => +k !== id)));
  return <section id="odd" className={css.odd} data-solid data-tone="light" aria-labelledby="odd-title">
    <h2 id="odd-title" role="status">{!going ? 'Twelve payments came in. Clear the first.' : waiting.length && !open.length ? 'You decided. Nothing is waiting.' : headline(cleared.length, open.length)}</h2>
    <ul className={css.pile} data-going={going || undefined}>{orders.map((o, i) => {
      const wait = going && waiting.includes(o), own = made[o.id];
      return <li key={o.id} data-wait={wait || undefined} style={{ '--i': i, '--tilt': ((i * 37) % 9 - 4) * .45 + 'deg', '--push': ((i * 53) % 11 - 5) * .12 + 'rem' } as CSSProperties}><span>Order {o.id}</span><span>{going || i === 0 ? `$${o.paid} of $${o.due}` : `$${o.due} due`}</span><b>{!going ? (i ? '' : said(o)) : !wait ? (said(o) === 'Matched' ? 'Cleared' : `Cleared, ${said(o)}`) : own === undefined ? 'Waiting' : choices(o)[own][1]}</b></li>;
    })}</ul>
    <div className={css.side}>
      {!going ? <div className={css.case} data-calm><p>Order 1041</p><strong>$90 of $90</strong><p>The payment matches the order. Clear it, and the rule does the other eleven.</p><div><button type="button" className="btn decide" onClick={() => go(true)}>Clear order 1041</button></div></div> :
        one ? <div key={one.id} className={css.case}><p>Order {one.id}</p><strong>{said(one)}</strong><p>{one.note}</p><div>{choices(one).map(([label], i) => <button key={label} type="button" className="btn" onClick={() => decide({ ...made, [one.id]: i })}>{label}</button>)}</div></div> :
        <div className={css.case} data-calm><p>{waiting.length ? 'Recorded' : 'No case for you'}</p><strong>{waiting.length ? 'All settled' : 'All cleared'}</strong><p>{waiting.length ? 'The rule did the ordinary ones. You did the rest.' : `The rule let order 1047 through, $12 short. Lower it to see what it was hiding.`}</p></div>}
      {going && <div className={css.rule}>
        <Adjust label="Clear it when it’s out by no more than" min={0} max={15} value={allow} display={'$' + allow} onValue={set} />
        <div>
          {done.map((o) => <button key={o.id} type="button" className="btn" onClick={() => undo(o.id)}>Undo order {o.id}</button>)}
          <button type="button" className="btn" onClick={() => { go(false); set(usual); decide({}); }}>Start again</button>
        </div>
      </div>}
      <p className={css.small}>Simulated. No money moves and no AI model runs. <Link href="/work/on-balance">See On balance</Link></p>
    </div>
  </section>;
}
