'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { arrow, drag } from '@/components/drag';
import { days, isTaken, nearest, plan, smallest, start, times, type Box } from '@/demos/stretch/logic';
import { Room } from './Room';
import css from './stretch.module.css';

type Size = { w: number; h: number };
const first: Size = { w: 264, h: 320 };
const sizes: [string, (most: Size) => Size][] = [
  ['Button', () => ({ w: 150, h: 68 })],
  ['Strip', (m) => ({ w: m.w, h: 72 })],
  ['Card', (m) => ({ w: Math.min(340, m.w), h: 330 })],
  ['Page', (m) => m],
];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Past the edge it gives a little, then stops. */
const soft = (v: number, a: number, b: number) => { const c = clamp(v, a, b); return c + clamp((v - c) * 0.12, -14, 14); };
const at = (b: Box): CSSProperties => ({ transform: `translate(${b.x}px, ${b.y}px)`, width: b.w, height: b.h });

function House() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path fill="#bcc9c1" d="M0 0h400v300H0z" /><path fill="#a9bcb0" d="M0 190 110 130l90 40 120-60 80 50v140H0z" /><path fill="#6f8a7b" d="M0 215h400v85H0z" />
      <path fill="#fbfaf6" d="M110 138h190v14H110z" /><path fill="#21392f" d="M124 152h162v62H124z" /><path fill="#e3b98f" d="M136 162h44v52h-44z" /><path fill="#d9cdbd" d="M136 214h44l40 86H80z" />
      <path stroke="#21392f" strokeWidth="4" d="M84 130v90M330 120v100" /><ellipse cx="84" cy="120" rx="15" ry="36" fill="#3f5d50" /><ellipse cx="330" cy="112" rx="15" ry="36" fill="#3f5d50" />
    </svg>
  );
}

/** One component, from a button to a page. Its parts are laid out by `plan` for whatever size you pull it to. */
export default function Stretch() {
  const yard = useRef<HTMLDivElement>(null), thing = useRef<HTMLDivElement>(null), look = useRef(false);
  const [most, setMost] = useState<Size>(), [size, setSize] = useState(first), [held, setHeld] = useState(false);
  const [choice, setChoice] = useState(start.choice), [taken, setTaken] = useState(start.taken), [booked, setBooked] = useState(false);
  const { w, h } = size, p = plan(w, h, choice, taken), gone = isTaken(taken, choice), when = `${choice.day} ${times[choice.time]}`;
  const chosen = most && sizes.find(([, of]) => of(most).w === w && of(most).h === h)?.[0];

  // It opens as a page where there is room, and as a card on a phone.
  useEffect(() => {
    let was: Size | undefined;
    const see = new ResizeObserver(() => {
      const m = { w: yard.current!.clientWidth - 24, h: yard.current!.clientHeight - 24 };
      setMost(m);
      if (!was) setSize(m.w > 700 ? { w: Math.min(m.w, 820), h: Math.min(m.h, 420) } : { w: Math.min(340, m.w), h: 330 });
      else if (was.w !== m.w || was.h !== m.h) setSize((s) => ({ w: clamp(s.w, smallest.w, m.w), h: clamp(s.h, smallest.h, m.h) }));
      was = m;
    });
    see.observe(yard.current!);
    return () => see.disconnect();
  }, []);
  // After asking for another time, go to the closest one that is free.
  useEffect(() => {
    if (!look.current) return;
    look.current = false;
    thing.current!.querySelector<HTMLElement>('[data-near]')?.focus({ preventScroll: true });
  });

  const fit = (s: Size) => most ? { w: clamp(s.w, smallest.w, most.w), h: clamp(s.h, smallest.h, most.h) } : s;
  function press() {
    if (!gone) return setBooked(!booked);
    if (!p.times.some(Boolean)) setSize(fit({ w: 340, h: 330 }));
    look.current = true; setChoice({ ...choice });
  }
  const pick = (to: Partial<typeof choice>) => { setChoice({ ...choice, ...to }); setBooked(false); };

  const near = nearest(taken, choice);
  const face = gone ? (p.book.w < 215 ? 'Pick a time' : `${times[choice.time]} is taken. Pick another`) : booked ? (p.book.w < 180 ? 'Undo' : 'Booked. Undo') : !p.head && p.book.w >= 200 ? `Book ${when}` : 'Book';
  const shown = p.times.some((b, i) => b && !isTaken(taken, { ...choice, time: i }));
  const says = gone ? `${when} is taken. Which time instead is up to you.`
    : `${Math.round(w)} by ${Math.round(h)}: ${p.name}.${shown ? (p.hidden ? ` ${p.hidden} more ${p.hidden === 1 ? 'time needs' : 'times need'} more room.` : ' Every free time fits.') : ''}${booked ? ` ${when} is booked, in this sample only.` : ''}`;
  // A part with no room folds into the button it would grow from.
  const fold: Box = { x: p.book.x + p.book.w / 2 - 44, y: p.book.y + p.book.h / 2 - 22, w: 88, h: 44 };
  const part = (b?: Box) => ({ style: at(b ?? fold), 'data-off': b ? undefined : '' });

  return (
    <Room name="Stretch" ground="var(--sage)" ink="var(--pine)" says={says} moving={held}
      text="Pull the corner. A button grows into a page, and every size on the way works."
      note="A made-up house. The layout is worked out as you pull, and nothing is sent."
      tools={<>
        {sizes.map(([name, of]) => <button key={name} type="button" className="btn" aria-pressed={chosen === name} onClick={() => most && setSize(fit(of(most)))}>{name}</button>)}
        {gone || taken !== start.taken || choice !== start.choice || booked
          ? <button type="button" className="btn" onClick={() => { setTaken(start.taken); setChoice(start.choice); setBooked(false); }}>Put it back</button>
          : <button type="button" className="btn" onClick={() => setTaken({ ...taken, [choice.day]: [...taken[choice.day], choice.time] })}>Someone takes {times[choice.time]}</button>}
      </>}>
      <div className={css.yard} ref={yard}>
        <div className={css.thing} ref={thing} data-held={held || undefined} data-small={h < 110 || undefined} style={{ width: w, height: h }}>
          <div className={css.contents}>
            <div className={css.view} {...part(p.view)}><House /></div>
            <div className={css.head} {...part(p.head)}><b>{h < 110 || w < 300 ? when : 'See the house'}</b><span>{h < 110 ? 'See the house' : w < 300 ? 'The house' : `${when}, for an hour`}</span></div>
            {days.map((d, i) => <button key={d} type="button" className={css.slot} {...part(p.days?.[i])} aria-pressed={choice.day === d} onClick={() => pick({ day: d })}>{d}</button>)}
            {times.map((t, i) => <button key={t} type="button" className={css.slot} {...part(p.times[i])} aria-pressed={choice.time === i} data-near={i === near || undefined} disabled={isTaken(taken, { ...choice, time: i })} onClick={() => pick({ time: i })}>{t}</button>)}
            <button type="button" className={css.book} style={at(p.book)} data-ask={gone || undefined} aria-label={gone ? `${when} is taken. Pick another` : booked ? `Booked ${when}. Undo` : `Book ${when}`} onClick={press}>{face}</button>
          </div>
          <button type="button" className={css.grip} data-quiet={gone || undefined} aria-label="Corner. Use the arrow keys to stretch it"
            onPointerDown={(e) => {
              if (!most) return;
              // It grows from its middle, so the corner moves twice as fast as the edge.
              const move = (dx: number, dy: number) => { setHeld(true); setSize({ w: soft(w + dx * 2, smallest.w, most.w), h: soft(h + dy * 2, smallest.h, most.h) }); };
              drag(e, move, () => { setHeld(false); setSize(fit); });
            }}
            onKeyDown={(e) => { const a = arrow(e); if (a) setSize((s) => fit({ w: s.w + a[0] * 24, h: s.h + a[1] * 24 })); }}>
            <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M4 4l12 12M4 10V4h6M16 10v6h-6" /></svg>
          </button>
        </div>
      </div>
    </Room>
  );
}
