'use client';
import { useState, type CSSProperties } from 'react';
import { arrow, drag } from '@/components/drag';
import { useStay } from '@/components/useStay';
import { KEY, actions, heights, lengths, phone, place, point, room, start, swing, type Grip } from '@/demos/thumb/logic';
import { Room } from './Room';
import css from './thumb.module.css';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Millimetres to shares of the phone or of the button, so both are right from the first frame, at any size. */
const spot = (x: number, y: number): CSSProperties => ({ left: `${(x / phone.w) * 100}%`, top: `${(y / phone.h) * 100}%` });
const keySpot = (x: number, y: number): CSSProperties => ({ transform: `translate(${(x / KEY) * 100 - 50}%, ${(y / KEY) * 100 - 50}%)` });
const numbers = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
const n2 = (v: number) => v.toFixed(2);

/** The band the thumb sweeps. */
function band(g: Grip) {
  const [a, b] = swing(g), pad = 0.17, r = KEY * 0.68, flip = g.side === 'right' ? 1 : 0;
  const p = (angle: number, radius: number) => { const { x, y } = point(g, angle, radius); return `${n2(x)} ${n2(y)}`; };
  return `M${p(a - pad, g.length + r)}A${g.length + r} ${g.length + r} 0 0 ${flip} ${p(b + pad, g.length + r)}L${p(b + pad, g.length - r)}A${g.length - r} ${g.length - r} 0 0 ${1 - flip} ${p(a - pad, g.length - r)}Z`;
}

/** A phone whose buttons come to your thumb. Ask for more than it can reach, and you say which one waits. */
export default function Thumb() {
  const [grip, setGrip] = useState(start.grip), [on, setOn] = useState(start.on), [waiting, setWaiting] = useState<string[]>([]), [marks, setMarks] = useState<string[]>([]);
  const [free, setFree] = useState<{ x: number; y: number }>();
  const { spots, top, ask } = place(on, waiting, grip), side = grip.side, chosen = spots.map((s) => s.name).concat(top.filter((a) => !waiting.includes(a)));
  const box = useStay<HTMLDivElement>(ask);
  const flip = (list: string[], a: string) => list.includes(a) ? list.filter((x) => x !== a) : actions.filter((x) => x === a || list.includes(x));
  const press = (a: string) => setMarks(flip(marks, a));
  const joint = free ?? { x: side === 'right' ? phone.w : 0, y: grip.y };

  const says = ask ? `${numbers[chosen.length]} buttons, and this thumb reaches ${numbers[room(grip)].toLowerCase()}. ${ask === 1 ? 'One has' : `${numbers[ask]} have`} to wait.`
    : !on.length ? 'No buttons yet. Turn one on.'
    : `${side === 'right' ? 'Right' : 'Left'} hand. ${spots.length === 1 ? 'The button is' : `${numbers[spots.length]} buttons, each`} ${grip.length} mm from the thumb’s joint.${top.length ? ` ${top.join(' and ')} ${top.length === 1 ? 'waits' : 'wait'} at the top.` : ''}`;

  return (
    <Room name="Thumb" ground="var(--pine)" ink="var(--fern)" dark stacked says={says} moving={!!free}
      text="Slide the thumb to where you hold your phone. The buttons come to it."
      note="A made-up delivery. The reach is our estimate, and nothing is called, photographed or sent."
      tools={<button type="button" className="btn" disabled={grip === start.grip && on === start.on && !marks.length && !waiting.length} onClick={() => { setGrip(start.grip); setOn(start.on); setMarks([]); setWaiting([]); }}>Put it back</button>}>
      <div className={css.bench}>
        <div className={css.stand}>
          <div className={css.phone} data-side={side} role="group" aria-label="The phone">
            <svg viewBox={`0 0 ${phone.w} ${phone.h}`} aria-hidden="true"><path d={band(grip)} /></svg>
            <div className={css.order}>
              <h3>Order 1047</h3>
              <p>{marks.length ? marks.join(', ') : 'Two brass lamps'}</p>
              {top.length > 0 && <div>{top.map((a) => <button key={a} type="button" aria-pressed={marks.includes(a)} onClick={() => press(a)}>{a}</button>)}</div>}
            </div>
            {spots.map((s) => <button key={s.name} type="button" className={css.key} data-main={s.name === 'Done' || undefined} aria-pressed={marks.includes(s.name)} style={keySpot(s.x, s.y)} onClick={() => press(s.name)}>{s.name}</button>)}
            <button type="button" className={css.joint} data-held={free ? '' : undefined} data-quiet={ask ? '' : undefined} style={spot(joint.x, joint.y)} aria-label={`Your thumb, on the ${side}. Use the arrow keys to move it`}
              onPointerDown={(e) => {
                const mm = phone.w / e.currentTarget.parentElement!.clientWidth, from = joint;
                drag(e, (dx, dy) => {
                  const x = from.x + dx * mm, y = from.y + dy * mm;
                  setFree({ x: clamp(x, -6, phone.w + 6), y: clamp(y, heights.min - 6, heights.max + 6) });
                  setGrip((g) => ({ ...g, side: x > phone.w / 2 ? 'right' : 'left', y: clamp(y, heights.min, heights.max) }));
                }, () => setFree(undefined));
              }}
              onKeyDown={(e) => { const a = arrow(e); if (a) setGrip((g) => ({ ...g, side: a[0] ? (a[0] > 0 ? 'right' : 'left') : g.side, y: clamp(g.y + a[1] * 4, heights.min, heights.max) })); }}>Thumb</button>
          </div>
        </div>
        <div className={css.panel} ref={box}>
          <fieldset><legend>Buttons it needs</legend><div className={css.set}>{actions.map((a) => <button key={a} type="button" className="btn" aria-pressed={on.includes(a)} onClick={() => { setOn(flip(on, a)); setWaiting(waiting.filter((x) => x !== a)); setMarks(marks.filter((x) => x !== a)); }}>{a}</button>)}</div></fieldset>
          <fieldset><legend>Your hand</legend><div className={css.set}>{(['left', 'right'] as const).map((s) => <button key={s} type="button" className="btn" aria-pressed={side === s} onClick={() => setGrip({ ...grip, side: s })}>{s === 'left' ? 'Left' : 'Right'}</button>)}</div></fieldset>
          <fieldset><legend>Your thumb</legend><div className={css.set}>{lengths.map(([name, length]) => <button key={name} type="button" className="btn" aria-pressed={grip.length === length} onClick={() => setGrip({ ...grip, length })}>{name}</button>)}</div></fieldset>
          {waiting.some((a) => top.includes(a)) && !ask && <button type="button" className="btn compact" onClick={() => setWaiting([])}>Choose again what waits</button>}
          {ask > 0 && (
            <div className={css.ask} role="group" aria-labelledby="wait" data-now>
              <h3 id="wait">Which one can wait?</h3>
              <p>It moves to the top of the phone, where a slip can’t press it.</p>
              <div>{chosen.map((a) => <button key={a} type="button" onClick={() => setWaiting([...waiting, a])}>{a}</button>)}</div>
            </div>
          )}
        </div>
      </div>
    </Room>
  );
}
