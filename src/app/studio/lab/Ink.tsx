'use client';
import { Adjust } from '@/components/Range';
import { useRouter } from 'next/navigation';
import { keepNotes } from '../../start/notes';
import { useState } from 'react';
import { useStudio } from '../table/session';
import { inks, plan } from '../table/project';
import { contrast } from './logic';
import css from './lab.module.css';

export function Ink({ palette = [] }: { palette?: string[] }) {
  const { job } = useStudio();
  const paper = palette[0] ?? '#fdfcf6', type = palette[1] ?? '#21392f';
  const [fg, ink] = useState(type), [bg, stock] = useState(paper), [size, scale] = useState(28), [gap, space] = useState(16);
  const [sample, write] = useState('Request a quote');
  const router = useRouter();
  const ratio = contrast(fg,bg);
  const text = 'Text ' + fg + ' on ' + bg + ' · ' + ratio.toFixed(2) + ' to 1. ' + (ratio >= 4.5 ? 'Meets the 4.5 to 1 target.' : 'Below the 4.5 to 1 target.');
  const tokens = ':root { --text: ' + fg + '; --paper: ' + bg + '; --size: ' + size + 'px; --space: ' + gap + 'px; }';
  return <div className={css.specimen}>
    <div className={css.controls}>
      <div className={css.fields}>
        <label>Type<input type="color" value={fg} onChange={e => ink(e.target.value)} /></label>
        <label>Paper<input type="color" value={bg} onChange={e => stock(e.target.value)} /></label>
        <Adjust label="Size" min={16} max={72} value={size} display={size + 'px'} onValue={scale} />
        <Adjust label="Space" min={4} max={40} value={gap} display={gap + 'px'} onValue={space} />
      </div>
      <label>Test words<input maxLength={80} value={sample} onChange={e => write(e.target.value)} /></label>
    </div>
    <div className={css.swatch} aria-hidden="true" style={{ color: fg, background: bg, fontSize: size, padding: gap }}>{sample || 'Aa'}</div>
    <div><p role="status">{text}</p>
    <p className="small">This checks the chosen pair only. It can’t identify which colours touch in a screenshot.</p></div>
    <div className="picks">
      {!palette.length && <button type="button" className="btn" onClick={() => {
        ink('#fdfcf6'); stock(inks[job.ink]); write(plan(job).action); scale(job.size); space(job.gap);
      }}>Try the worktable button</button>}
      <button type="button" className="btn" onClick={() => ink(contrast('#000000',bg) > contrast('#ffffff',bg) ? '#000000' : '#ffffff')}>Try stronger contrast</button>
      <button type="button" className="btn" onClick={() => { ink(type); stock(paper); write('Request a quote'); scale(28); space(16); }}>Reset colours and type</button>
      <button type="button" className="btn" onClick={() => { keepNotes([text,tokens].join('\n')); router.push('/start?service=design-system'); }}>Add type and colour to brief</button>
      <a className="btn" download="Newance.css" href={'data:text/css;charset=utf-8,' + encodeURIComponent('/* ' + text + ' */\n' + tokens)}>Save CSS tokens</a>
    </div>
  </div>;
}
