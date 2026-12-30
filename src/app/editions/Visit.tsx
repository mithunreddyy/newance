'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useRef } from 'react';
import { remember, useStudio, useChoice } from '../studio/table/session';
import { fresh, keys, plates, type Plate, type Print as Edition } from './model';
import { Print } from './Print';
import css from './edition.module.css';

import { Arrival, liftPrint } from './Travel';
import { Materials, useEdition } from './Finish';
import { Save } from './Save';

export function Fan() {
  const router = useRouter();
  const { active,editions }=useStudio();
  const prints={fell:useEdition('fell'),umbra:useEdition('umbra'),zest:useEdition('zest')};
  const front=active?keys.indexOf(active):0;
  const pick=(i:number)=>remember({active:keys[(i+keys.length)%keys.length]});
  const drag=useRef<{x:number;time:number;node:HTMLElement}|null>(null);
  const swiped=useRef(false);
  const plate = keys[front];
  return <section className={css.room} data-solid id="studies">
    <div className={css.copy}>
      <h2>What stays<br/>with you?</h2>
      <p>Pick a piece of work. We’ll show you the decision behind it.</p>
      <div className={css.actions}>
        <Link className="btn decide" onNavigate={()=>{pick(front);liftPrint()}} href={'/work/'+plate}>Open {plates[plate].name}</Link>
        <button className="btn" onClick={()=>pick((front+1)%keys.length)}>Next study</button>
      </div>
      <span role="status">Studio study {front+1} of 3 · {plates[plate].name}</span>
    </div>
    <div data-spot className={css.fan}
      onPointerDown={e=>{
        const node=e.currentTarget.querySelector<HTMLElement>('[data-slot="0"]')!;
        swiped.current=false;
        drag.current={x:e.clientX,time:e.timeStamp,node};
        (e.target as HTMLElement).closest('button')?.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        const d=drag.current;
        if(!d)return;
        const x=e.clientX-d.x;
        if(Math.abs(x)>7)swiped.current=true;
        if(swiped.current&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
          d.node.style.translate=x*.65+'px';
          d.node.style.rotate=x*.046+'deg';
        }
      }}
      onPointerUp={e=>{
        const d=drag.current;
        if(!d)return;
        const x=e.clientX-d.x;
        if(Math.abs(x)>45 || (Math.abs(x)>12 && Math.abs(x)/(e.timeStamp-d.time)>.45))pick(front+(x<0?1:-1));
        d.node.style.translate=d.node.style.rotate='';
        drag.current=null;
      }}
      onPointerCancel={()=>{
        if(drag.current)drag.current.node.style.translate=drag.current.node.style.rotate='';
        drag.current=null;
      }}>
      {keys.map((key,i)=><button key={key} data-slot={(i-front+3)%3} aria-label={(front===i?'Read ':'Select ')+plates[key].name}
        onClick={e=>{
          if(e.detail && swiped.current)return;
          if (front!==i) return pick(i);
          pick(front);
          liftPrint();
          router.push('/work/'+key);
        }}>
        <Print value={{...prints[key],title:editions[key]?.title??plates[key].name}}/>
      </button>)}
    </div>
  </section>;
}

export function MakePrint({plate,variant,mono}:{plate:Plate;variant:number;mono?:boolean}) {
  const { editions } = useStudio();
  function make() {
    liftPrint();
    const print = {...(editions[plate] ?? fresh(plate)),variant,mono};
    remember({active:plate, editions:{...editions,[plate]:print}});
  }
  return <Link href="/studio#editions" onNavigate={make}>Make a print</Link>;
}

const treatments = {
  fell:['Website','Crop the artwork to fit a wide screen.'],
  umbra:['Animation','Spread the frames to see how the angle changes.'],
  zest:['Brand identity','Check the mark on a round label.'],
};

export function Press() {
  const {active, editions} = useStudio();
  const plate = active ?? 'fell';
  const print=useEdition(plate);
  const proof=useRef<HTMLDivElement>(null);
  const { service, name } = plates[plate];
  function takePrint() {
    liftPrint();
    change({});
  }
  function change(patch:Partial<Edition>) {
    remember({active:plate, editions:{...editions,[plate]:{...print,...patch}}});
  }
  return <section id="editions" data-solid className={css.room}>
    <div className={css.copy}>
      <Arrival/>
      <span>Studio editions · {name} · Kept until you reload</span>
      <h2>Give it <br/>your name.</h2>
      <div className="picks">{keys.map(key=><button key={key} aria-pressed={key===plate}
        onClick={()=>remember({active:key})}>{plates[key].name}</button>)}</div>
      <label>Project name<input value={print.title} maxLength={14} onChange={e=>change({title:e.target.value})}/></label>
      <label>Turn the printing plate · {print.angle}°
        <input type="range" min="-30" max="30" value={print.angle} onChange={e=>change({angle:Number(e.target.value)})}/>
      </label>
      <Materials/>
      <label>What should we keep?<textarea rows={2} maxLength={320} value={print.note} onChange={e=>change({note:e.target.value})}/></label>
      <div className={css.actions}>
        <Link className="btn decide" href={'/pricing?service='+service+'#pricing-brief'} onNavigate={takePrint}>Explore the scope</Link>
        <Save proof={proof}/>
        <button className="btn" onClick={()=>change(fresh(plate))}>Reset print</button>
      </div>
      <div className={css.actions}>
        <Link href="/#line">Draw a line</Link>
        <Link href="/studio/lab">Mix a palette</Link>
        <Link href="/studio/table#press" onNavigate={()=>change({})}>Print other formats</Link>
        <Link href={'/work/'+plate} onNavigate={()=>liftPrint()}>See the {name} study</Link>
        <Link href={'/services/'+service+'#your-print'} onNavigate={takePrint}>Try it in {treatments[plate][0]}</Link>
      </div>
    </div>
    <div ref={proof} data-flight className={css.proof} key={plate}><Print value={print}/></div>
  </section>;
}

export function Related({slug}:{slug:string}) {
  const {active}=useStudio();
  const print=useEdition(active??'fell');
  const [amount,adjust]=useState(90);
  const [apart,inspect]=useState(false);
  const mode = keys.find(k=>plates[k].service===slug);
  if (!mode || !active) return null;

  return <section className={css.room} data-solid id="your-print">
    <div className={css.copy}>
      <Arrival/>
      <span>Your print in {treatments[mode][0]}</span>
      <h2>{print.title.trim() || 'Untitled'}</h2>
      <p>{treatments[mode][1]}</p>
      <label>{{fell:'Screen width',umbra:'Frame separation',zest:'Label size'}[mode]} · {amount}%
        <input type="range" min="35" max="100" value={amount} onChange={e=>adjust(+e.target.value)}/>
      </label>
      <button className="btn" aria-pressed={apart} onClick={()=>inspect(!apart)}>{apart?'Face the print':'See the layers'}</button>
      <div className={css.actions}>{keys.filter(k=>k!==mode).map(k=>
        <Link className="btn" key={k} onNavigate={()=>liftPrint()} href={'/services/'+plates[k].service+'#your-print'}>{treatments[k][0]}</Link>)}</div>
      <Link onNavigate={()=>liftPrint()} href="/studio#editions">Edit the print</Link>
    </div>
    <div data-flight className={css.sample} data-mode={mode} data-inspect={apart}
      style={{width:mode==='umbra'?'100%':amount+'%',justifySelf:'center'}}>
      {Array.from({length:mode==='umbra'?3:1},(_,i)=><Print key={i} value={mode==='umbra'?{...print,angle:print.angle+(i-2)*(amount-35)*.55}:print}/>)}
    </div>
  </section>;
}

export function Enclosure({value,full=false}:{value:Edition;full?:boolean}) {
  return <span data-flight className={full?css.full:css.mini} role="img" aria-label={'Studio print · '+(value.title.trim()||'Untitled')}>
    <Arrival/><Print value={value}/>
  </span>;
}

export function Collection() {
  const {active,line,editions}=useStudio();
  const [stamp]=useChoice('stamp');
  const print=useEdition(active??'fell');
  if(!active&&!line&&!stamp)return null;
  return <div className={css.collection}>
    <Link href="/studio#editions">
      <span><Print value={print}/></span>
      <span>Made during your visit<br/><strong>{print.title.trim()||'Untitled'}</strong></span>
    </Link>
    <div>{keys.filter(k=>k!==active&&editions[k]).map(k=>
      <Link key={k} href="/studio#editions" onNavigate={()=>remember({active:k})}>Revisit {plates[k].name}</Link>)}</div>
  </div>;
}

export function Secret() {
  const [angle,turn]=useState(0);
  return <div className={css.secret}>
    <button aria-label="Turn the lost print" onClick={()=>turn((angle+45)%360)}>
      <Print value={{...fresh('umbra'),title:'404',angle,variant:angle/3}}/>
    </button>
    <Link className={'btn '+css.reveal} href="/#studies">Pick a studio print</Link>
  </div>;
}
