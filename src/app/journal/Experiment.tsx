'use client';

import { useState } from 'react';
import css from './Experiment.module.css';

const trials:Record<string,string[][]> = {
  'website-cost': [
    ['Catalogue','One lamp left','Two people can ask about it. The shop confirms who gets it.'],
    ['Live stock','Sold out','The first order reserves the last lamp. The second buyer sees a restock option.'],
  ],
  'repair-or-rebuild': [
    ['Original','Continue','Will I be charged today?'],
    ['Rewrite','Request a quote','No charge today. We’ll email the price first.'],
  ],
  'ai-agent-cost': [
    ['Care question','Product sheet','The sheet says to use a dry cloth.'],
    ['Change delivery','Order on hold','Verify the buyer and check dispatch before changing the address.'],
  ],
  'choosing-a-build': [
    ['Campaign','Framer','Change the headline. Does the phone layout still hold?'],
    ['Catalogue','Webflow','Add a lamp. Does the collection template show its dimensions?'],
    ['Checkout','Custom code','Try reserving the last lamp from two accounts at once.'],
  ],
  'first-release': [
    ['Remove wishlist','Order possible','The hotel can still request a quote for twelve lamps.'],
    ['Remove quantity','Order blocked','The shop can’t price the order until it knows how many lamps.'],
    ['Remove stock check','Order at risk','The buyer can request twelve lamps even if only six are available.'],
  ],
};

function Illustration({slug,choice}:{slug:string;choice:number}) {
  if(slug==='website-cost')return <div className={css.lot}>
    <span>Buyer 01</span>
    <svg viewBox="0 0 260 116" aria-hidden="true">
      <path d="M0 58H260" stroke="currentColor" strokeDasharray="4 7"/>
      <g style={{transform:'translateX('+(choice?-68:0)+'px)'}}>
        <circle cx="130" cy="58" r="56" fill="var(--sheet)"/>
        <path d="M86 62L108 18H152L174 62Z M130 62V99M103 99H157" fill="var(--pine)" stroke="var(--pine)" strokeWidth="5"/>
      </g>
    </svg>
    <span>{choice?'Waitlist':'Buyer 02'}</span>
  </div>;
  if(slug==='ai-agent-cost')return <div className={css.files}>
    {['Care guide','Customer ID','Order record'].map((label,i)=>
      <span key={label} data-off={choice===1&&i!==0}>{label}<b>{!i?'Available':choice?'Missing':'Unused'}</b></span>)}
  </div>;
  if(slug==='choosing-a-build')return <div className={css.pages} data-type={choice} aria-hidden="true">
    {Array.from({length:[1,6,3][choice]},(_,i)=><i key={i}/>)}
  </div>;
  if(slug==='first-release')return <div className={css.order}>
    {['Wishlist','Quantity','Stock check','Request'].map((label,i)=>
      <span key={label} data-removed={choice===i}>{label}</span>)}
  </div>;
  return null;
}

export function Experiment({slug}:{slug:string}) {
  const [choice,pick] = useState(0);
  const [exceptions,change] = useState(10);
  const [label,write] = useState('Request a quote');
  const trial = trials[slug];
  if (slug==='what-to-automate') {
    const minutes = 100 + 5*exceptions;
    return <div className={css.test}>
      <label>Items that still need a person · {exceptions} of 100
        <input type="range" min="0" max="100" value={exceptions} onChange={e=>change(Number(e.target.value))}/>
      </label>
      <div className={css.meter} aria-hidden="true"><i style={{transform:'scaleX('+minutes/600+')'}}/></div>
      <p role="status">{minutes} minutes · {600-minutes} minutes saved</p>
    </div>;
  }
  if (slug==='when-a-button-runs-out-of-room') return <div className={css.test}>
    <label>Button wording<input value={label} maxLength={50} onChange={e=>write(e.target.value)}/></label>
    <div className={css.phone}><span role="status">{label.trim() || 'Missing label'}</span></div>
  </div>;
  if (!trial) return null;
  const [,title,result] = trial[choice];
  return <div className={css.test}>
    <div className="picks">{trial.map(([name],i)=>
      <button key={name} aria-pressed={i===choice} onClick={()=>pick(i)}>{name}</button>)}</div>
    <Illustration slug={slug} choice={choice}/>
    <div role="status" data-cta={slug==='repair-or-rebuild'}><strong key={title}>{title}</strong>{result}</div>
    {slug==='ai-agent-cost' && <small>Example replies. No model runs or orders change.</small>}
  </div>;
}
