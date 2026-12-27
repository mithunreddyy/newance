'use client';
import { useState } from 'react';
import { useStay } from '@/components/useStay';
import { changed, days, join, people, settled, show, start, type Key, type Order, type Sides } from '@/demos/two-desks/logic';
import { Room } from './Room';
import css from './two-desks.module.css';

const words: Record<Key, string> = { day: 'day', count: 'number of lamps', note: 'note' };
type State = {
  base: Order; sides: Sides; joined: boolean; clashes: Key[]; last: string;
  /** The two copies as they were, so joining can be taken back. */
  before?: State;
  /** The last change that crossed the line. */
  sent?: { from: number; n: number };
};
const fresh: State = { base: start, sides: [start, start], joined: true, clashes: [], last: 'Joined. Change one side and watch the other.' };
const count = (n: number) => `${n} ${n === 1 ? 'change' : 'changes'}`;

/** One order, open on two desks. Cut the line, change both, and join them. Only a real clash comes to you. */
export default function TwoDesks() {
  const [s, set] = useState(fresh);
  const { base, sides, joined, clashes } = s, ask = clashes[0];
  const wire = useStay<HTMLDivElement>(clashes.length);

  const edit = (i: number, to: Partial<Order>) => set((o) => {
    const next = { ...o.sides[i], ...to }, k = Object.keys(to)[0] as Key;
    if (o.joined) return { ...fresh, base: next, sides: [next, next], last: `${people[i]} changed the ${words[k]}. ${people[1 - i]} has it too.`, sent: { from: i, n: (o.sent?.n ?? 0) + 1 } };
    return { ...o, sides: o.sides.with(i, next) as Sides };
  });
  const cut = (o: State): State => ({ ...o, joined: false, clashes: [], before: undefined, sent: undefined });
  const connect = () => {
    const { order, clashes: open } = join(base, sides);
    set({ base: order, sides: settled(order, open, sides), joined: !open.length, clashes: open, before: s, last: 'Joined. No two changes met, so nobody had to choose.' });
  };
  const settle = (k: Key, from: number) => set((o) => {
    const order = { ...o.base, [k]: o.sides[from][k] }, open = o.clashes.filter((c) => c !== k);
    return { ...o, base: order, sides: settled(order, open, o.sides), joined: !open.length, clashes: open, last: `Joined. You kept ${people[from]}’s ${words[k]}. Nothing else was touched.` };
  });
  const differ = () => {
    const others = days.filter((d) => d !== base.day);
    set({ ...cut(s), sides: [{ ...base, day: others[0], count: base.count > 8 ? 8 : base.count + 1 }, { ...base, day: others[1], note: base.note === 'Leave it next door' ? 'Ring twice' : 'Leave it next door' }] });
  };

  const says = ask ? `${clashes.length === 1 ? 'One thing needs' : `${clashes.length} things need`} a person. The rest is already joined.`
    : joined ? s.last : `The line is cut. ${people[0]} has made ${count(changed(base, sides[0]).length)}, ${people[1]} ${changed(base, sides[1]).length}.`;

  return (
    <Room name="Two desks" ground="var(--fern)" ink="var(--ink)" says={says}
      text="One order, open on two screens. Cut the line, change it on both sides, then join them."
      note="A made-up order. The joining is real, runs in your browser, and sends nothing."
      tools={<>
        {s.before && <button type="button" className="btn" onClick={() => set(s.before!)}>Take them apart again</button>}
        {!s.before && <button type="button" className="btn" onClick={differ}>Make a clash for me</button>}
        <button type="button" className="btn" disabled={s === fresh} onClick={() => set(fresh)}>Start again</button>
      </>}>
      <div className={css.desks} data-cut={!joined || undefined}>
        {sides.map((o, i) => {
          const mine = joined || ask ? [] : changed(base, o), mark = (k: Key) => mine.includes(k) && <span>changed here</span>;
          return (
            <fieldset key={people[i]} className={css.desk} disabled={!!ask}>
              <legend className="sr">{people[i]}’s screen</legend>
              <h3 aria-hidden="true"><span>{people[i]}’s screen</span>Order 1047</h3>
              <div role="group" aria-label="Deliver on">
                <p>Deliver on {mark('day')}</p>
                <div className={css.days}>{days.map((d) => <button key={d} type="button" aria-pressed={o.day === d} onClick={() => o.day !== d && edit(i, { day: d })}>{d}</button>)}</div>
              </div>
              <div role="group" aria-label="Lamps">
                <p>Lamps {mark('count')}</p>
                <div className={css.count}>
                  <button type="button" aria-label="One lamp fewer" disabled={o.count < 2} onClick={() => edit(i, { count: o.count - 1 })}>−</button>
                  <output>{o.count}</output>
                  <button type="button" aria-label="One lamp more" disabled={o.count > 8} onClick={() => edit(i, { count: o.count + 1 })}>+</button>
                </div>
              </div>
              <div>
                <label htmlFor={`note-${i}`}>Note {mark('note')}</label>
                <input id={`note-${i}`} maxLength={28} autoComplete="off" value={o.note} onChange={(e) => edit(i, { note: e.target.value })} />
              </div>
            </fieldset>
          );
        })}
        <div className={css.wire} ref={wire}>
          {s.sent && <i key={s.sent.n} className={css.slip} data-from={s.sent.from} aria-hidden="true" />}
          {ask ? (
            <div key={ask} className={css.ask} role="group" aria-labelledby="clash" data-now>
              <h3 id="clash">You both changed the {words[ask]}</h3>
              {sides.map((o, i) => <button key={people[i]} type="button" onClick={() => settle(ask, i)}><b>{show(ask, o)}</b><span className="sr">, </span><span>from {people[i]}</span></button>)}
            </div>
          ) : <button type="button" className={`btn decide ${css.plug}`} onClick={() => joined ? set(cut) : connect()}>{joined ? 'Cut the line' : 'Join them'}</button>}
        </div>
      </div>
    </Room>
  );
}
