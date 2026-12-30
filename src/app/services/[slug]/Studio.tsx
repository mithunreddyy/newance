import { useEffect, useRef, useState } from 'react';
import { letters, sortMail, type Evidence } from './logic';
import css from './studio.module.css';

const sky = [
  {name:'The Kite', stars:[[88,290],[190,271],[246,192],[319,65],[461,113],[437,240],[246,192],[461,113]]},
  {name:'The Heron', stars:[[63,243],[185,99],[268,208],[372,137],[446,52],[491,78],[443,86],[381,199],[268,208],[331,279],[414,297]]},
  {name:'The Cove', stars:[[70,128],[134,223],[248,278],[394,228],[486,97],[382,138],[301,60],[190,147],[70,128]]},
];

const dust = Array.from({length:235},(_,i)=>
  <circle key={i} cx={(i*293)%920-180} cy={(i*i*11+173*i)%401-35}
    r={i%7===0?1.6:.85} opacity={.32+(i%8)*.08}/>);

export function Observatory() {
  const [index,setIndex] = useState(0);
  const [charted,mark]=useState<string[]>([]);
  const start = useRef<number|null>(null);
  const {name,stars}=sky[index];
  function shift(n:number) {
    setIndex(i=>(i+n+sky.length)%sky.length);
  }
  return <div className={css.sky}>
    <div className={css.horizon} aria-hidden="true">
      <svg viewBox="0 0 1200 265" preserveAspectRatio="none">
        <path fill="#436474" d="M-150 165L52 72 197 134 389 23 453 75 516 54 663 145 854 65 928 108 1014 20 1370 137V280H-150Z" style={{transform:'translateX('+(-index*60)+'px)'}}/>
        <path fill="#294553" d="M-300 131L-18 25 240 145 410 107 566 180 772 61 930 149 1213 60 1470 160V300H-300Z" style={{transform:'translateX('+(-index*110)+'px)'}}/>
        <path fill="#101e28" d="M0 117L228 188 427 149 731 206 1067 122 1200 148V270H0Z"/>
      </svg>
    </div>
    <div className={css.chart}
      onPointerDown={e=>{start.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerMove={e=>{
        if(start.current===null) return;
        const drag=Math.max(-60,Math.min(60,(e.clientX-start.current)*.4));
        e.currentTarget.style.setProperty('--drag',drag+'px');
      }}
      onPointerCancel={e=>{start.current=null;e.currentTarget.style.removeProperty('--drag');}}
      onPointerUp={e=>{
        e.currentTarget.style.removeProperty('--drag');
        if(start.current!==null && Math.abs(e.clientX-start.current)>32) shift(e.clientX<start.current?1:-1);
        start.current=null;
      }}>
      <svg viewBox="0 0 560 340" aria-hidden="true" fill="currentColor">
        <g className={css.dust} style={{transform:'translateX('+(-index*70)+'px)'}}>{dust}</g>
        <g fill="none" stroke="currentColor" opacity=".25">
          {[104,150,196,242,288].map(r=><circle key={r} cx="280" cy="174" r={r}/>)}
          {Array.from({length:72},(_,i)=><path key={i} transform={'rotate('+i*5+' 280 174)'} d={'M280 -22v'+(i%3?5:12)}/>)}
        </g>
        <g key={name}>
          <polyline className={css.trace} points={stars.join(' ')} stroke="var(--sheet)" fill="none" strokeWidth="2" pathLength="1"/>
          {stars.map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}>
            <path className={css.star} style={{animationDelay:i*58+'ms'}} fill={i?'currentColor':'var(--flame)'}
              d="M0 -16Q1 -1 15 0Q1 1 0 16Q-1 1 -15 0Q-1 -1 0 -16"/>
          </g>)}
        </g>
      </svg>
    </div>
    <label className={css.record}>
      <input type="checkbox" checked={charted.includes(name)}
        onChange={e=>mark(e.target.checked?[...charted,name]:charted.filter(x=>x!==name))}/>
      Record {name} · {charted.length} of 3 found
    </label>
    <div className={css.skyNav}>
      <button onClick={()=>shift(-1)}>Previous</button>
      <div role="status"><h2>{name}</h2><span>{charted.length===3?'Atlas complete':'Swipe the sky · '+(index+1)+' of 3'}</span></div>
      <button onClick={()=>shift(1)}>Next</button>
    </div>
  </div>;
}



export function PostOffice() {
  const [index,setIndex]=useState(0);
  const [review,setReview]=useState(false);
  const [evidence,check]=useState<Evidence>('verified');
  const inbox=sortMail(letters,evidence);
  const {match,question}=inbox[index];
  const guide=sortMail(letters)[index].match;
  const reason=!guide?'The guide has no rush policy. The printer needs to confirm capacity.':
    evidence==='missing'?'No approved source. Ask the printer before answering.':'The two copies disagree. Ask the printer which one is current.';
  return <div className={css.mail}>
    <div className={css.tray}>
      <h2>First post</h2>
      <p>Open a letter to the print shop.</p>
      {inbox.map(({subject},i)=><button key={subject} aria-pressed={index===i}
        onClick={()=>{setIndex(i);setReview(false);check('verified');}}>
        <span>0{i+1}</span>{subject}
      </button>)}
      {guide && <div className={css.evidence}>
        <label>Evidence
          <select value={evidence} onChange={e=>{check(e.target.value as Evidence);setReview(false)}}>
            <option value="verified">Approved guide</option>
            <option value="missing">Remove the guide</option>
            <option value="conflict">Add a conflicting copy</option>
          </select>
        </label>
        {evidence!=='missing' && <p>{guide.source} · {index?'Weekdays, 9 to 5':'Six samples, free'}</p>}
        {evidence==='conflict' && <p>Other copy · {index?'Weekdays, 10 to 4':'Six samples, $8'}</p>}
      </div>}
    </div>
    <div className={css.envelope} data-review={review}>
      <div className={css.flap}/>
      <div role="status" className={css.paper} key={index+evidence}>
        <div><span>Letter 0{index+1}</span><span>{match?'Draft':'No match'}</span></div>
        <strong>{question}</strong>
        <p>{match?.reply??reason}</p>
        <span>{match?.source??(review?'In the printer’s tray':'Needs review')}</span>
      </div>
      <div className={css.fold}/>
      {match?<div className={css.postmark}>Draft ready</div>:
        <button aria-pressed={review} onClick={()=>setReview(!review)}>{review?'Undo handoff':'Move to printer’s tray'}</button>}
    </div>
  </div>;
}

function Arcade() {
  return <svg viewBox="0 0 600 400" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <rect width="600" height="400" fill="#dfd5bd"/>
    <circle cx="440" cy="90" r="60" fill="var(--flame)"/>
    <path fill="#788976" d="M0 240L145 136 290 222 510 110 600 180V400H0Z"/>
    <path fill="var(--pine)" d="M0 311L190 230 352 260 600 209V400H0Z"/>
    <path fill="var(--honey)" d="M0 317L600 285V400H0Z"/>
    {Array.from({length:6},(_,i)=><g key={i} transform={'translate('+(i*87-52)+' '+(i*31-20)+') scale('+(1-i*.105)+')'}>
      <g className={css.arch} style={{animationDelay:(5-i)*75+'ms'}}>
        <path fill="#814635" d="M0 340V0H310V340H262V181A100 100 0 0 0 62 181V340Z"/>
        <path fill="#b5684c" d="M0 340V0H283V340H244V176A99 99 0 0 0 46 176V340Z"/>
        <path fill="#563e32" opacity=".56" d="M244 340H310L460 420H285Z"/>
      </g>
    </g>)}
  </svg>;
}

export function Pavilion() {
  const [width,setWidth]=useState(92);
  const [inspect,show]=useState(false);
  const [pixels,measure]=useState(0);
  const frame=useRef<HTMLDivElement>(null);
  const drag=useRef<{x:number;width:number;unit:number}|null>(null);
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>measure(Math.round(entry.contentRect.width)));
    observer.observe(frame.current!);
    return ()=>observer.disconnect();
  },[]);
  return <div className={css.pavilion}>
    <div ref={frame} className={css.frame} data-grid={inspect} style={{width:width+'%'}}>
      <div className={css.poster}>
        <h2>Arcade</h2>
        <div className={css.windows}><Arcade/></div>
        <div className={css.program}><strong>Open house</strong><span>Saturday</span><span>10 am to 4 pm</span></div>
      </div>
      <span className={css.grip} aria-hidden="true"
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,width,unit:pixels/width};}}
        onPointerMove={e=>{const d=drag.current;if(d && d.unit) setWidth(Math.min(100,Math.max(42,Math.round(d.width+2*(e.clientX-d.x)/d.unit))))}}
        onLostPointerCapture={()=>{drag.current=null}}/>
    </div>
    <button className={css.inspect} aria-pressed={inspect} onClick={()=>show(!inspect)}>{inspect?'Hide grid':'Inspect grid'} · {pixels} px</button>
    <label>Poster width <output>{width}%</output>
      <input type="range" min="42" max="100" value={width} onChange={e=>setWidth(e.target.valueAsNumber)}/>
    </label>
  </div>;
}
