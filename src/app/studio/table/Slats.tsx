'use client';
import { Adjust } from '@/components/Range';
import { useState } from 'react';
import css from './table.module.css';

export function Slats() {
  const [text, set] = useState('Newance'), [space, track] = useState(4);
  return <section className={css.panel}>
    <div className={css.lead}>
      <h2>Newance Slats</h2>
      <p>Edition 02. Five upright strips make each letter. Try a word, then change the space between its letters.</p>
    </div>
    <div className={css.split}>
      <div className={css.sign}><div className={css.specimen} style={{ letterSpacing: space / 100 + 'em' }} role="img" aria-label={text || 'Newance'}>{text || 'Newance'}</div></div>
      <div className={css.controls + ' ' + css.sheet}>
        <label>Try the alphabet<input maxLength={24} value={text} onChange={e => set(e.target.value)} /></label>
        <Adjust label="Letter spacing" min={0} max={25} value={space} display={space / 100 + ' em'} onValue={track} />
        <p role="status">Capital letters A to Z, digits, ampersand, full stop and hyphen. Other characters use your usual font.</p>
        <a className="btn decide" href="/editions/newance-slats.ttf" download>Download typeface</a>
      </div>
    </div>
  </section>;
}
