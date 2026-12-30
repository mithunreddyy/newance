'use client';
import Link from 'next/link';
import { useChoice } from '../table/session';
import { Activity, useRef, useState } from 'react';
import { Adjust } from '@/components/Range';
import { contrast } from './logic';
import { blades, easing, original, palette, shapes, stylesheet, type Identity } from './identity';
import { Press } from './Press';
import css from './Press.module.css';
import s from './Workshop.module.css';

const stations = ['Mark','Palette','Easing','Poster'] as const;
const colours = ['ink','paper','spot'] as const;
const presets = { Studio: [28,18], Drift: [45,55], Rush: [12,5] };
const viewBox = '-100 -100 200 200';

function Mark({design}: {design:Identity}) {
  return <svg className="mark" xmlns="http://www.w3.org/2000/svg" viewBox={viewBox} fill={design.ink} role="img"
    aria-label={design.shape + ' mark with ' + design.count + ' repeats'}>
    {blades(design).map((transform,i) => <path key={i} d={shapes[design.shape]} transform={transform} />)}
  </svg>;
}

export function Workshop() {
  const [station, choose] = useState<typeof stations[number]>('Mark');
  const [design, set] = useChoice('design');
  const [,stamp]=useChoice('stamp');
  const [past, remember] = useState<Identity[]>([]);
  const [message, report] = useState('');
  const proof = useRef<HTMLDivElement>(null);
  const ratio = contrast(design.ink,design.paper);
  const tones = palette(design);
  function edit(patch:Partial<Identity>) {
    remember(items => [...items.slice(-49),design]);
    set({...design,...patch});
    report('');
  }
  function play() {
    const mark = proof.current!;
    const box = mark.getBoundingClientRect();
    if (box.bottom < 110 || box.top > innerHeight) mark.scrollIntoView({block:'center',behavior:'instant'});
    mark.getAnimations().forEach(a => a.cancel());
    mark.animate([{transform:'rotate(-90deg) scale(.35)',opacity:0},{transform:'none',opacity:1}],
      {duration:design.duration, easing:easing(design)});
  }
  function save(svg:boolean) {
    const link = document.createElement('a');
    const text = svg ? proof.current!.querySelector('svg')!.outerHTML : stylesheet(design);
    link.download = svg ? 'Newance-mark.svg' : 'Newance-identity.css';
    link.href = URL.createObjectURL(new Blob([text],{type:svg ? 'image/svg+xml' : 'text/css'}));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),30000);
    report(link.download + ' is ready.');
  }
  return <section className={s.lab} data-solid data-first data-form="wall-clay">
    <header className={s.header}>
      <h1>Studio tools</h1>
      <Link href="/studio#editions" onNavigate={()=>stamp(true)}>Print this mark and palette</Link>
      <div className={s.stations} role="group" aria-label="Choose a tool">
        {stations.map(name => <button key={name} aria-pressed={name===station} onClick={() => {choose(name);report('');}}>{name}</button>)}
      </div>
    </header>
    <Activity mode={station==='Poster'?'visible':'hidden'}><Press /></Activity>
    {station!=='Poster' && <div className={css.room}>
      <div className={s.proof} style={{background:design.paper}}>
        <div ref={proof} className={s.mark}><Mark design={design} /></div>
        {station==='Easing' ? <svg className={s.plot} viewBox="-8 -8 216 116" role="img" aria-label={easing(design)}>
          <path d="M0 100H200V0H0ZM100 0V100M0 50H200" fill="none" stroke="var(--edge)" />
          <path d={`M0 100C${design.start*2} 100 ${design.end*2} 0 200 0`} fill="none" stroke="var(--ink)" strokeWidth="3" />
          <path d={`M0 100H${design.start*2}M200 0H${design.end*2}`} stroke="var(--flame)" strokeWidth="4" />
          <circle cx={design.start*2} cy="100" r="5" /><circle cx={design.end*2} cy="0" r="5" />
        </svg> : <div className={s.scale}>
          {Object.entries(tones).map(([key,tone]) => <span key={key} style={{background:tone,color:contrast('#000000',tone)>=4.5?'black':'white'}}>
            {station==='Palette' ? tone : key}
          </span>)}
        </div>}
      </div>
      <div className={css.panel}>
        <p>{station==='Mark' ? 'Turn one shape around a point. Save the mark as a transparent SVG.' :
          station==='Palette' ? 'Pick three colors. The two shades in between update as you mix.' :
          'Set how the mark arrives. Play it once, then save the curve for your site.'}</p>
        <div className={css.bench}>
          {station==='Mark' && <>
            <div className={css.samples}>
              {(Object.keys(shapes) as (keyof typeof shapes)[]).map(shape => <button key={shape} aria-pressed={shape===design.shape} onClick={() => edit({shape})}>
                <svg viewBox="-26 -68 52 72" aria-hidden="true"><path fill="currentColor" d={shapes[shape]} /></svg>{shape}
              </button>)}
            </div>
            <Adjust label="Repeats" min={3} max={32} value={design.count} onValue={count => edit({count})} />
            <Adjust label="Tilt" min={-70} max={70} value={design.tilt} display={design.tilt+'°'} onValue={tilt => edit({tilt})} />
            <Adjust label="Opening" min={0} max={32} value={design.opening} onValue={opening => edit({opening})} />
          </>}
          {station==='Palette' && <>
            {colours.map(name => <label key={name} className={s.ink}>
              {name}<code>{design[name]}</code><input type="color" value={design[name]} onChange={e => edit({[name]:e.target.value})} />
            </label>)}
            <button className="btn" onClick={() => edit({ink:design.paper,paper:design.ink})}>Swap ink and paper</button>
            <p role="status">Ink on paper · {ratio.toFixed(2)} to 1. {ratio>=4.5?'Meets':'Below'} the 4.5 to 1 target for text.</p>
          </>}
          {station==='Easing' && <>
            <div className="picks">{Object.entries(presets).map(([name,[start,end]]) =>
              <button key={name} aria-pressed={start===design.start && end===design.end} onClick={() => edit({start,end})}>{name}</button>)}</div>
            <Adjust label="First handle" min={0} max={100} value={design.start} display={design.start+'%'} onValue={start => edit({start})} />
            <Adjust label="Last handle" min={0} max={100} value={design.end} display={design.end+'%'} onValue={end => edit({end})} />
            <Adjust label="Duration" min={100} max={2000} step={50} value={design.duration} display={design.duration+' ms'} onValue={duration => edit({duration})} />
            <button className="btn" onClick={play}>Play arrival</button>
          </>}
        </div>
        <div className={css.actions}>
          <button disabled={!past.length} onClick={() => {set(past[past.length-1]);remember(past.slice(0,-1));report('');}}>Undo</button>
          <button onClick={() => edit(original)}>Reset identity</button>
        </div>
        <div className={css.save}>
          <button className="btn decide" onClick={() => save(true)}>Save mark</button>
          <button className="btn" onClick={() => save(false)}>Save CSS</button>
        </div>
        <p className="small" role="status">{message || 'CSS includes all five colors and the .mark animation.'}</p>
      </div>
    </div>}
  </section>;
}
