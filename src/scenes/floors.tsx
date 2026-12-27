'use client';
import { useEffect, useRef, useState } from 'react';
import { useNext } from '@/components/useNext';
import { apply, order, settle, start, type End, type House } from '@/demos/floors/logic';
import { Ask, Room } from './Room';
import css from './floors.module.css';

type State = { h: House; says: string; busy?: boolean; ask?: boolean; /** As it was before you decided. */ before?: State };
const fresh: State = { h: start, says: 'One order touches all three floors.' };
const ends: Record<End, string> = {
  paid: 'Three floors, one order. Every number agrees.',
  short: 'The rules said no before anything was charged or kept.',
  ask: 'The lamps are kept, the money isn’t there. Someone has to decide.',
};
const rules = ['Enough in stock', 'Card accepted'];

function Count({ value, label, what, least, most, off, set }: { value: number; label: string; what: string; least: number; most: number; off?: boolean; set: (to: number) => void }) {
  return (
    <div className={css.count} role="group" aria-label={label}>
      <button type="button" aria-label={`One fewer ${what}`} disabled={off || value <= least} onClick={() => set(value - 1)}>−</button>
      <output>{value}</output>
      <button type="button" aria-label={`One more ${what}`} disabled={off || value >= most} onClick={() => set(value + 1)}>+</button>
    </div>
  );
}

/** One order, followed from the screen through the rules to the data and back. When it fails halfway, a person decides and every floor agrees. */
export default function Floors() {
  const house = useRef<HTMLDivElement>(null), slip = useRef<HTMLElement>(null), run = useRef(0), next = useNext();
  const [s, set] = useState(fresh), [lit, setLit] = useState<number>();
  const { h, busy, ask } = s, off = busy || ask;
  useEffect(() => () => { run.current++; }, []);

  const change = (to: Partial<House>) => set({ ...fresh, h: { ...h, marks: [], twice: false, told: '', ...to } });
  const go = (floor: number) => {
    const all = house.current!.getBoundingClientRect(), r = house.current!.children[2 - floor].getBoundingClientRect();
    slip.current!.style.translate = `${r.left - all.left + Math.min(r.width * 0.5, r.width - 70)}px ${r.top - all.top + r.height / 2 - 27}px`;
    setLit(floor);
  };
  async function place() {
    const me = ++run.current, { steps, end } = order(h), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /** Waits, then says whether this order is still the one being watched. */
    const wait = async (ms: number) => { await new Promise((r) => setTimeout(r, calm ? 0 : ms)); return me === run.current; };
    slip.current!.style.transition = 'none'; go(0); slip.current!.getBoundingClientRect(); slip.current!.style.transition = '';
    set({ h: { ...h, marks: [], twice: false }, busy: true, says: 'The order is on its way through.' });
    for (const step of steps) {
      if (!await wait(100)) return;
      go(step.floor);
      if (!await wait(430)) return;
      set((o) => ({ ...o, h: apply(o.h, step) }));
      if (!await wait(step.again ? 300 : 160)) return;
    }
    // Pressing Order switched it off, so focus fell away. Give it back, unless you have gone somewhere else.
    const at = document.activeElement;
    if (at === document.body || at?.id === 'order') next(end === 'ask' ? 'hold' : 'order');
    setLit(undefined);
    set((o) => ({ h: o.h, says: ends[end], ask: end === 'ask' }));
  }
  const decide = (keep: boolean) => { next('order'); set({ h: settle(h, keep), says: keep ? 'Kept aside in the data, and the screen says so.' : 'Undone on every floor. The lamps are back on sale.', before: s }); };

  return (
    <Room name="Floors" ground="var(--honey)" ink="var(--pine)" says={s.says}
      text="Press Order and follow it through. Change the stock or the card first, and it ends another way."
      note="A made-up shop. All three floors run in your browser: there is no server, no real card, and nothing is ordered."
      tools={<>
        {s.before && <button type="button" className="btn" onClick={() => { next('hold'); set(s.before!); }}>Choose again</button>}
        <button type="button" className="btn" disabled={s === fresh} onClick={() => { run.current++; setLit(undefined); set(fresh); }}>Put it back</button>
      </>}>
      <div className={css.house} ref={house} data-busy={busy || undefined} data-ask={ask || undefined}>
        <section className={css.data} aria-label="Data" data-lit={lit === 2 || undefined}>
          <h3>Data</h3>
          <div className={css.shelf}>
            <div className={css.lamps} aria-hidden="true">{Array.from({ length: h.stock + h.held }, (_, i) => <i key={i} data-held={i >= h.stock || undefined} />)}</div>
            <p>{[`${h.stock} on sale`, h.held && `${h.held} kept aside`, h.sold && `${h.sold} sold`].filter(Boolean).join(', ')}</p>
          </div>
          <div className={css.set}><span>Brass lamps</span><Count value={h.stock} label="Lamps on sale" what="on sale" least={0} most={9} off={off} set={(stock) => change({ stock })} /></div>
        </section>
        <section className={css.rules} aria-label="Rules" data-lit={lit === 1 || undefined}>
          <h3>Rules</h3>
          <ul>{rules.map((r, i) => <li key={r} data-ok={h.marks[i]}>{r}{h.marks[i] === undefined ? '' : h.marks[i] ? <span className="sr">: yes</span> : i ? (h.twice ? ': refused twice' : ': refused') : ': no'}</li>)}</ul>
          <div className={css.set}><span>Their card</span><div className={css.two} role="group" aria-label="Their card">{[true, false].map((card) => <button key={String(card)} type="button" aria-pressed={h.card === card} disabled={off} onClick={() => h.card !== card && change({ card })}>{card ? 'Works' : 'Refused'}</button>)}</div></div>
        </section>
        <section className={css.screen} aria-label="Screen" data-lit={lit === 0 || undefined}>
          <h3>Screen</h3>
          <div className={css.buy}>
            <b>Brass lamp</b>
            <Count value={h.n} label="How many" what="lamp" least={1} most={6} off={off} set={(n) => change({ n })} />
            <button type="button" id="order" className={css.order} disabled={off} onClick={place}>Order</button>
          </div>
          <p>{h.told}</p>
        </section>
        {ask && <div className={css.ask}><Ask title="The card was refused twice">
          <button type="button" id="hold" onClick={() => decide(true)}>Keep the lamps for them</button>
          <button type="button" onClick={() => decide(false)}>Put them back on sale</button>
        </Ask></div>}
        <i className={css.slip} ref={slip} aria-hidden="true" />
      </div>
    </Room>
  );
}
