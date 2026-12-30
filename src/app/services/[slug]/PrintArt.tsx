import { useChoice } from '@/app/studio/table/session';
import { useEffect, useState } from 'react';
import css from './print.module.css';

function Rill() {
  const [petals]=useChoice('petals'), [tilt]=useChoice('tilt');
  return <svg viewBox="-150 -150 300 300" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4">
    {Array.from({length:petals},(_,i)=>
      <path key={i} pathLength="1" transform={'rotate('+i*360/petals+')'}
        d={'M0 -22C-62 -33 '+(-105+tilt)+' -125 0 -138C31 -68 '+(73+tilt)+' -60 0 -22Z'}/>)}
  </svg>;
}

export function Identity() {
  const [petals,count]=useChoice('petals'), [tilt,bend]=useChoice('tilt');
  const [printed, setPrinted] = useState(false);
  return <div className={css.rill} data-printed={printed}>
    <div>
      <h2>Rill</h2>
      <p>One petal. {petals} rotations.</p>
      <label>Petals · {petals}<input type="range" min="6" max="32" value={petals} onChange={e=>count(+e.target.value)}/></label>
      <label>Curve · {tilt}<input type="range" min="-42" max="42" value={tilt} onChange={e=>bend(+e.target.value)}/></label>
      <button aria-pressed={printed} onClick={()=>setPrinted(!printed)}>
        {printed?'See the drawing':'Print the packaging'}
      </button>
    </div>
    <div className={css.proof} aria-hidden="true">
      <svg viewBox="0 0 500 500" fill="none" stroke="currentColor">
        {[49,132,213].map(r=><circle key={r} cx="250" cy="250" r={r}/>)}
        {Array.from({length:11},(_,i)=><path key={i} d="M250 2V498" transform={'rotate('+i*180/11+' 250 250)'}/>)}
        <path d="M37 0V500 M463 0V500 M0 37H500 M0 463H500"/>
      </svg>
      <div className={css.carton}><strong>Rill</strong><span>Wild iris</span></div>
      <div className={css.seal}><Rill/></div>
      <div className={css.bottle}><div>Rill<Rill/><span>50 ml</span></div></div>
    </div>
  </div>;
}

const slides = [
  ['Night rail','The last train leaves at nine.'],
  ['12 min','One train keeps the line open after dark.'],
  ['6 min','Add a second train and halve the wait.'],
];
function Train({second=false}:{second?:boolean}) {
  return <g className={second?css.second:css.train}>
    <path fill="var(--sheet)" d="M0 0V-22Q0 -33 12 -33H276Q303 -33 324 -7L321 0Z"/>
    <path fill="var(--ink)" d="M284 -28H296L314 -12H284Z"/>
    {Array.from({length:16},(_,i)=><rect key={i} fill="#244140" x={9+i*17} y="-25" width="12" height="12" rx="2"/>)}
    <path d="M0 -5H318" stroke="var(--flame)" strokeWidth="5"/>
    <path d="M94 -33V0 M193 -33V0" stroke="#244140" strokeWidth="4"/>
  </g>;
}

export function Deck() {
  const [page,setPage] = useState(0);
  return <div className={css.rail}>
    <div role="status" className={css.headline}>
      <h2 key={page}>{slides[page][0]}</h2><p>{slides[page][1]}</p>
    </div>
    <svg viewBox="0 0 1200 345" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle className={css.moon} cx="900" cy="104" r="90" fill="#f5d7a6" style={{transform:'translateX('+(-page*144)+'px)'}}/>
      <g className={css.city} style={{transform:'translateX('+(-page*236)+'px)'}}>
        {Array.from({length:42},(_,i)=>{
          const h=52+(i*107)%146;
          return <g key={i} transform={'translate('+i*43+' '+(311-h)+')'}>
            <rect width="46" height={h} fill={i%3?'#426660':'#345049'}/>
            <path d="M18 0v-18" stroke="#436761" strokeWidth="2"/>
            {Array.from({length:Math.floor(h/21)},(_,j)=><path key={j} d={'M7 '+(14+j*16)+'h30'} stroke={(j+i)%5?'#203737':'#ebcb97'} strokeWidth="6" strokeDasharray="7 4"/>)}
          </g>;
        })}
      </g>
      <g transform="translate(0 246)">
        <rect width="1200" height="99" fill="#162425"/>
        {Array.from({length:10},(_,i)=><path key={i} transform={'translate('+i*120+' 0)'} d="M10 99V72A50 50 0 0 1 110 72V99Z" fill="#345049"/>)}
        <g className={css.carriage} style={{transform:`translateX(${(page-1)*118}px)`}}><Train/>{page===2 && <Train second/>}</g>
        <path d="M0 0H1200" stroke="#82a297" strokeWidth="3"/>
      </g>
    </svg>
    <div key={'times'+page} className={css.times} aria-label="Departures">
      {page===0?'Last departure · 9 pm':Array.from({length:page===1?3:6},(_,i)=>
        <span key={i} style={{animationDelay:i*85+'ms'}}>9:{String(i*(page===1?12:6)).padStart(2,'0')}</span>)}
    </div>
    <div className={css.stops}>
      <button onClick={()=>setPage((page+2)%3)}>Previous slide</button>
      <div role="group" aria-label="Slides">{slides.map(([title],i)=>
        <button key={title} aria-label={'Slide '+(i+1)} aria-pressed={page===i} onClick={()=>setPage(i)}>0{i+1}</button>)}</div>
      <button onClick={()=>setPage((page+1)%3)}>Next slide</button>
    </div>
  </div>;
}

function Fish({striped}:{striped:boolean}) {
  return <svg viewBox="0 0 300 170" aria-hidden="true">
    <path fill="currentColor" d="M19 84Q82 -20 204 55L282 12Q248 84 282 158L204 116Q91 189 19 84"/>
    <circle cx="61" cy="76" r="10" fill="var(--paper)"/>
    <g stroke="var(--paper)" strokeWidth="5" fill="none">
      {Array.from({length:striped?10:4},(_,i)=>
        <path key={i} d={'M'+(84+i*(striped?14:35))+' 31q46 54 0 109'}/>)}
    </g>
  </svg>;
}

export function System() {
  const [dark,setDark] = useState(false);
  const [stripe,setStripe] = useState(true);
  const [broken,breakRule]=useState(false);
  const [apart,setApart] = useState(false);
  return <div className={css.shoal} data-dark={dark} data-apart={apart}>
    <div className={css.prints} aria-hidden="true">
      <div className={css.poster}>
        <strong>Shoal</strong>
        {[0,1,2].map(i=><Fish key={i} striped={stripe}/>)}
        <span>Marine museum</span>
      </div>
      <div className={css.bag}><Fish striped={stripe}/>Shoal</div>
      <div className={css.pass} data-broken={broken}><strong>Shoal</strong><Fish striped={broken?!stripe:stripe}/><span>Day pass</span></div>
    </div>
    <div className={css.rules}>
      <h2>One school<br/> of fish.</h2>
      <p role="status">{broken?'The pass uses a different stripe.':'All three prints share one rule.'}</p>
      <button aria-pressed={broken} onClick={()=>breakRule(!broken)}>{broken?'Repair the pass':'Detach the pass'}</button>
      <button aria-pressed={dark} onClick={()=>setDark(!dark)}>{dark?'Use light paper':'Use dark paper'}</button>
      <button aria-pressed={!stripe} onClick={()=>setStripe(!stripe)}>{stripe?'Widen the stripes':'Narrow the stripes'}</button>
      <button aria-pressed={apart} onClick={()=>setApart(!apart)}>{apart?'Stack the prints':'Line up the prints'}</button>
    </div>
  </div>;
}

export function Motion() {
  const [word,write]=useChoice('word'), [timing,delay]=useChoice('timing'), [spring,bounce]=useChoice('spring');
  const [progress,seek]=useState(58), [playing,play]=useState(false);
  const letters=Array.from(word.trim().toUpperCase() || 'TYPE');
  const [spread,space]=useState(6);
  const wide=letters.reduce((w,c)=>w+(/[MW]|[^A-Z ]/.test(c)?1.05:.72)+spread/100,0);
  function pull(el:HTMLElement,x:number) {
    const r=el.getBoundingClientRect();
    space(Math.round(Math.min(36,72*Math.abs((x-r.left)/r.width-.5))));
  }
  useEffect(()=>{
    if (!playing) return;
    let id=0;
    const start=performance.now();
    const tick=(now:number)=>{
      const frame=Math.min(100,(now-start)/18);
      seek(frame);
      if(frame<100) id=requestAnimationFrame(tick);
      else play(false);
    };
    id=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(id);
  },[playing]);
  return <div className={css.instrument}>
    <div className={css.score} aria-hidden="true" style={{fontSize:Math.min(29,95/wide)+'cqw',gap:spread/100+'em'}}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pull(e.currentTarget,e.clientX)}}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))pull(e.currentTarget,e.clientX)}}>
      {letters.map((ch,i)=>{
        const offset=timing*i/Math.max(1,letters.length-1);
        const t=Math.min(1,Math.max(0,(progress-offset)/(100-timing)));
        const travel=spring?Math.pow(1-t,3)*Math.cos(8*t):1-t;
        return <span key={i} style={{transform:'translateY('+travel*(i%2?-.58:.58)+'em) rotateX('+travel*95+'deg)'}}>{ch}</span>;
      })}
    </div>
    <div className={css.mix}>
      <label>Set the type<input maxLength={9} value={word} onChange={e=>write(e.target.value)}/></label>
      <label>Spread · {spread}%<input type="range" min="0" max="36" value={spread} onChange={e=>space(+e.target.value)}/></label>
      <label>Sequence · {timing}%<input type="range" min="0" max="80" value={timing} onChange={e=>delay(+e.target.value)}/></label>
      <label>Frame · {Math.round(progress)}<input type="range" min="0" max="100" value={Math.round(progress)}
        onChange={e=>{play(false);seek(+e.target.value)}}/></label>
      <button aria-pressed={spring} onClick={()=>bounce(!spring)}>{spring?'Use rigid motion':'Use spring motion'}</button>
      <button onClick={()=>{
        if(playing) {play(false);return;}
        if(matchMedia('(prefers-reduced-motion: reduce)').matches){seek(progress===100?0:100);return;}
        seek(0);play(true);
      }}>{playing?'Stop':'Play type'}</button>
      <button onClick={()=>{play(false);write('TURN');space(6);delay(45);bounce(true);seek(58)}}>Reset</button>
    </div>
  </div>;
}

export function Website() {
  const [on,setOn] = useState(false);
  const [open,setOpen] = useState(false);
  const [hour,setHour] = useState(10);
  return <div className={css.room} data-lit={on}>
    <div className={css.photo}>
      <div className={css.night}/>
      <div className={css.blinds} data-open={open} aria-hidden="true"
        style={{rotate:(hour-13)*7+'deg',translate:(hour-13)*2+'% 0'}}>
        {Array.from({length:14},(_,i)=><span key={i} style={{transitionDelay:i*26+'ms'}}/>)}
      </div>
    </div>
    <div className={css.catalog}>
      <h2>Still</h2>
      <p>Reading lamp <span>$90</span></p>
      <small role="status" key={on?'lit':open?'open':Math.floor(hour/3)}>{on?'After dark, the shade keeps the light on the page.':open?'Full daylight reveals the grain of the shade.':hour<12?'Morning light falls across the stem.':hour<15?'At noon, the silhouette comes into focus.':'The last light stretches across the floor.'}</small>
      <label>Daylight <output>{on?'Night':open?'Blind raised':(hour>12?hour-12:hour)+(hour<12?' am':' pm')}</output>
        <input type="range" min="8" max="17" value={hour} disabled={on||open}
          onChange={e=>setHour(e.target.valueAsNumber)}/>
      </label>
      <button disabled={on} aria-pressed={open} onClick={()=>setOpen(!open)}>{open?'Lower the blind':'Raise the blind'}</button>
      <button aria-pressed={on} onClick={()=>setOn(!on)}>Turn {on?'off':'on'} the lamp</button>
    </div>
  </div>;
}
