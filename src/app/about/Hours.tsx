'use client';
import { useEffect, useState } from 'react';
import { setHour } from '@/stage/Stage';
import css from './page.module.css';

const clock = (h: number) => `${Math.floor(h) % 24}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`.padStart(5, '0');
const now = () => { const d = new Date(); return d.getHours() + Math.floor(d.getMinutes() / 15) / 4; };

/** Move the sun. It goes back to the visitor's own time when they ask, or leave. */
export function Hours() {
  const [hour, set] = useState<number | null>(null), [here, setHere] = useState(12);
  useEffect(() => { setHere(now()); return () => setHour(null); }, []);
  const move = (h: number | null) => { set(h); setHour(h); if (h === null) setHere(now()); };
  return (
    <div className={css.hours}>
      <label htmlFor="hour">Time in the studio</label>
      <output htmlFor="hour">{clock(hour ?? here)}</output>
      <input id="hour" type="range" min={0} max={24} step={0.25} value={hour ?? here} aria-valuetext={clock(hour ?? here)} onChange={(e) => move(+e.target.value)} />
      <button type="button" className="btn" disabled={hour === null} onClick={() => move(null)}>Back to your time</button>
    </div>
  );
}
