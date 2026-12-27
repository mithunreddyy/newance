'use client';
import { useState } from 'react';
import { useNext } from '@/components/useNext';
import { follow, kinds, made, screens, settle, type Button } from '@/demos/same/logic';
import { Ask, Room } from './Room';
import css from './same.module.css';

type State = { now: Button[]; chosen?: number; left?: boolean; /** As it was before you answered. */ before?: State };
const fresh: State = { now: made };

/** Eight buttons drawn by three people. Press the best one and the rest follow, except the one that may be different for a reason. */
export default function Same() {
  const [s, set] = useState(fresh), next = useNext();
  const { now, chosen, left } = s, asked = s.before ? [] : now.filter((b) => b.state === 'ask'), one = asked.length === 1;
  const fixed = now.filter((b) => b.state === 'fixed').length, count = kinds(now);
  const answer = (keep: boolean) => { next(`same-${chosen}`); set({ now: settle(now, chosen!, keep), chosen, left: keep, before: s }); };

  const says = chosen === undefined ? `${made.length} buttons, and no two are the same.`
    : asked.length ? (one ? `${fixed} fell into line. One might be different for a reason.` : `${asked.length} might be different for a reason, so nothing has changed yet.`)
    : count === 1 ? `${made.length} buttons, one kind.`
    : count === 2 ? `${made.length} buttons, two kinds, and both are on purpose.`
    : `${made.length} buttons in one shape, and still ${count} colours.`;

  return (
    <Room name="Same" ground="#d9d7cd" ink="var(--pine)" says={says}
      text="Three screens, made by three people. Press the button you like best and the others follow it."
      note="Made-up screens. The buttons only change each other. Nothing is paid, saved or deleted."
      tools={<>
        {s.before && <button type="button" className="btn" onClick={() => { next('leave'); set(s.before!); }}>Choose again</button>}
        <button type="button" className="btn" disabled={s === fresh} onClick={() => set(fresh)}>Put it back</button>
      </>}>
      <div className={css.screens}>
        {screens.map(([name, text], screen) => (
          <section key={name} className={css.screen} aria-label={name}>
            <h3>{name}</h3>
            <p>{text}</p>
            {now.map((b, i) => b.screen === screen && (
              <div key={b.label} className={css.one} data-asked={one && b.state === 'ask' || undefined}>
                <button type="button" id={`same-${i}`} aria-label={`${b.label}. Make the others match this one`} aria-pressed={i === chosen} onClick={() => set({ now: follow(made, i), chosen: i })}
                  style={{ height: b.h, borderRadius: b.r, background: b.bg, fontWeight: b.w, transitionDelay: chosen === undefined ? undefined : `${Math.abs(i - chosen) * 60}ms, ${Math.abs(i - chosen) * 60}ms, ${Math.abs(i - chosen) * 60}ms, 0ms` }}>{b.label}</button>
                <small>{i === chosen ? <b>The one you chose</b> : left && b.state === 'ask' ? 'Different on purpose' : `${b.h} high, ${b.r} round, weight ${b.w}`}</small>
              </div>
            ))}
          </section>
        ))}
      </div>
      {asked.length > 0 && <div className={css.ask}>
        <Ask title={one ? `“${asked[0].label}” is another colour. On purpose?` : `${asked.length} buttons are another colour. Change them all?`}>
          <button type="button" id="leave" onClick={() => answer(true)}>{one ? 'Yes, leave it' : 'Leave the colours'}</button>
          <button type="button" onClick={() => answer(false)}>{one ? 'No, match it' : 'Match them all'}</button>
        </Ask>
      </div>}
    </Room>
  );
}
