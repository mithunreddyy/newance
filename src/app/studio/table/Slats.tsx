'use client';
import { useState } from 'react';
import css from './table.module.css';

export function Slats() {
  const [text, set] = useState('Newance'), [space, track] = useState(4);
  return <section className={css.panel}>
    <h2>Newance Slats</h2>
    <p>Edition 02. Five upright strips make each letter. Try a word, then change the space between its letters.</p>
    <div className={css.split}>
      <div className={css.specimen} style={{ letterSpacing: space / 100 + 'em' }} role="img" aria-label={text || 'Newance'}>{text || 'Newance'}</div>
      <div className={css.controls}>
        <label>Try the alphabet<input maxLength={24} value={text} onChange={e => set(e.target.value)} /></label>
        <label>Letter spacing · {space / 100} em<input type="range" min="0" max="25" value={space} onChange={e => track(+e.target.value)} /></label>
        <p role="status">Capital letters A to Z, digits, ampersand, full stop and hyphen. Other characters use your usual font.</p>
        <a className="btn decide" href="/editions/newance-slats.ttf" download>Download typeface</a>
      </div>
    </div>
  </section>;
}
