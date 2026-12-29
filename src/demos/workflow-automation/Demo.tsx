'use client';
import { track } from '@/data/events';
import { useMemo, useState } from 'react';
import { DemoFrame } from '@/components/DemoFrame';
import { useStay } from '@/components/useStay';
import { dollars, net, orders, parsePayout, reconcile, samplePayout } from './logic';
import css from './Demo.module.css';

const first = orders[1];

export default function Demo() {
  const [text, setText] = useState(samplePayout);
  const [ran, setRan] = useState(false);
  const [miss, setMiss] = useState('');
  const [done, setDone] = useState<Record<number, string>>({});
  const { matched, nuances } = useMemo(() => reconcile(parsePayout(text)), [text]);
  const waiting = nuances.filter((_, i) => !done[i]);
  const open = waiting.length;
  const work = useStay<HTMLDivElement>(ran ? done : 'ask');

  return (
    <DemoFrame
      title="Match one payout. It matches the rest."
      business="A made-up shop on a messy day. The payment company keeps 2% of each order."
      note="The matching runs in your browser with fixed rules. No AI is involved, and nothing is sent anywhere."
    >
      {!ran ? (
        <div className={css.ask}>
          <p className={css.payout}>{dollars(net(first.total))} <span>arrived for order {first.id}</span></p>
          <p id="which">Which order does it pay for?</p>
          <div className={css.orders} role="group" aria-labelledby="which">
            {orders.slice(0, 3).map((o) => (
              <button key={o.id} type="button" onClick={() => (o.id === first.id ? setRan(true) : setMiss(`Order ${o.id} is due ${dollars(net(o.total))} after the fee. Try another.`))}>
                <b>{o.id}</b><span>{o.item}</span><span className="num">{dollars(o.total)}</span>
              </button>
            ))}
          </div>
          <p role="status" className={css.miss}>{miss}</p>
        </div>
      ) : (
        <div ref={work}>
          <p role="status" className={css.sum}>
            {matched.length} matched without you. {open ? `${open} ${open === 1 ? 'needs' : 'need'} a decision.` : 'Nothing is waiting for you.'}
          </p>
          <ul className={css.nuances}>
            {nuances.map((n, i) => {
              const now = n === waiting[0];
              const name = n.kind === 'unreadable' ? 'Unreadable line' : `Order ${n.order}`;
              if (done[i]) return (
                <li key={i} className={css.row}>
                  <p>{name}: {done[i].toLowerCase()}</p>
                  <button type="button" className="btn" aria-label={`Undo ${name}`} onClick={() => setDone(({ [i]: _, ...rest }) => rest)}>Undo</button>
                </li>
              );
              if (!now) return <li key={i} className={css.row}><p>{name}</p></li>;
              return (
                <li key={i} data-now>
                  <h3 className="waits">{name}{n.amount ? `, ${dollars(n.amount)}` : ''}</h3>
                  <p>{n.text}</p>
                  <div className={css.choices}>{n.choices.map((c, j) => <button key={c} type="button" className={j ? 'btn' : 'btn decide'} onClick={() => { setDone({ ...done, [i]: c }); if (open === 1) track('demo_completed'); }}>{c}</button>)}</div>
                </li>
              );
            })}
          </ul>
          <details className={css.more}>
            <summary>{matched.length} matched orders</summary>
            <table>
              <thead><tr><th scope="col">Order</th><th scope="col">Item</th><th scope="col">Received</th></tr></thead>
              <tbody>{matched.map((m) => <tr key={m.id}><td>{m.id}</td><td>{m.item}</td><td>{dollars(m.amount)}</td></tr>)}</tbody>
            </table>
          </details>
          <details className={css.more}>
            <summary>Change the payout file</summary>
            <label htmlFor="payout">One order and amount on each line</label>
            <textarea id="payout" rows={10} spellCheck={false} value={text} onChange={(e) => { setText(e.target.value); setDone({}); }} />
            <button type="button" className="btn" onClick={() => { setText(samplePayout); setDone({}); }}>Restore the sample</button>
          </details>
        </div>
      )}
    </DemoFrame>
  );
}
