'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { HIDING } from '@/stage/forms';
import { look, pick } from '@/stage/Stage';
import { Big, Scene } from '@/stage/Scene';
import css from './page.module.css';

const ask = 'One of these cards isn’t an n. Find it.';

/** Twenty-five cards. Find the one that is different and it turns over: new, then newance. */
export function Notice() {
  const [round, setRound] = useState(0), [step, setStep] = useState(''), [say, setSay] = useState(ask), timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const form = step || `notice-${round % HIDING.length}`;
  useEffect(look, [form]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const found = () => {
    setSay('That’s the one. It’s an n turned over, and one small turn makes something new.');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setStep('name-newance');
    setStep('name-new');
    timers.current = [setTimeout(() => setStep('name-newance'), 2100)];
  };
  const again = () => { timers.current.forEach(clearTimeout); setRound(round + 1); setStep(''); setSay(ask); };

  // The cards are drawn on the canvas behind the page, so ask it what was pressed.
  useEffect(() => {
    if (step) return;
    const on = (e: MouseEvent) => {
      const t = e.target as Element; if (!t.closest('[data-form^="notice-"]') || t.closest('a, button')) return;
      const i = pick(e.clientX, e.clientY); if (i === 1) found(); else if (i >= 0) setSay('That one’s an n. Keep looking.');
    };
    const over = (e: PointerEvent) => { const s = (e.target as Element).closest?.<HTMLElement>('[data-form^="notice-"]'); if (s) s.style.cursor = pick(e.clientX, e.clientY) < 0 ? '' : 'pointer'; };
    document.addEventListener('click', on); document.addEventListener('pointermove', over);
    return () => { document.removeEventListener('click', on); document.removeEventListener('pointermove', over); document.querySelector<HTMLElement>('[data-form^="n"][data-first]')?.style.removeProperty('cursor'); };
  }, [step]);

  return (
    <Scene form={form} first solid>
      <Big as="h1" lines={['Notice', 'what others', 'miss.']} />
      <p role="status" className={css.say}>{say}</p>
      <div className={css.do}>
        {step ? <button type="button" className="btn" onClick={again}>Hide it again</button> : <button type="button" className="btn" onClick={found}>Show me</button>}
        <Link className="btn decide" href="/start">Start a project</Link>
      </div>
    </Scene>
  );
}
