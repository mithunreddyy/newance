import { useEffect, useState } from 'react';
import { useChoice } from '../studio/table/session';
import { Spread, type Props } from './Spread';
import type { findBerths } from './berths/logic';
import s from './Projects.module.css';

export function Nightline(props:Props) {
  const [size,choose] = useChoice('size');
  const [match,set] = useState<ReturnType<typeof findBerths>>(null);
  const [state,status] = useState<'ready'|'waiting'|'error'>('waiting');
  const [attempt,retry] = useState(0);
  useEffect(()=>{
    const controller = new AbortController();
    async function check() {
      try {
        const response = await fetch('/work/berths?size='+size,{signal:controller.signal});
        if (!response.ok) throw Error();
        const result = await response.json();
        if (!controller.signal.aborted) { set(result); status('ready'); }
      } catch {
        if (!controller.signal.aborted) status('error');
      }
    }
    check();
    return ()=>controller.abort();
  },[size,attempt]);
  const result = state==='waiting'?'Checking both trains…':state==='error'?'Couldn’t check the timetable.':
    match ? match.day+' · Cabin '+(match.index+1)+' · '+(size===1?'Berth '+(match.first+1):'Berths '+(match.first+1)+' to '+(match.first+size)):
    'No cabin fits five. Ask the conductor about splitting the group.';
  const cover = <div className={s.rail} aria-hidden="true">
    <strong>Nightline</strong>
    <svg viewBox="0 0 600 260">
      <circle fill="#f3d799" cx="458" cy="94" r="71"/>
      <path fill="#536891" d="M0 126L72 81L141 136L293 50L452 139L600 89V260H0Z"/>
      <path fill="#19294c" d="M0 150L87 127L157 153L377 91L538 155L600 127V260H0Z"/>
      <g className={s.train} key={size}>
      <g fill="#e2e7ee">
        <path d="M0 155H431Q541 155 596 232H0Z"/>
        <path fill="#253653" d="M453 170Q505 170 555 203H472Z"/>
        <path fill="#7994b6" d="M0 219H582L600 234H0Z"/>
      </g>
      {Array.from({length:16},(_,i)=>{
        const row=Math.floor(i/4),col=i%4;
        const booked=match?.cabins[row][col]==='X';
        const selected=match && row===match.index && col>=match.first && col<match.first+size;
        return <rect key={i} x={10+row*110+col*24} y="173" width="19" height="30" rx="4"
          fill={selected?'var(--flame)':booked?'#142544':'#a9b6cf'}/>;
      })}
      </g>
    </svg>
    <div><span>21:40 &nbsp; / &nbsp; Coast express</span><b>{size} {size===1?'traveler':'travelers'}</b></div>
    {props.detail ? <div className={s.cabins}>{[0,1,2,3].map(i=>
      <span key={i} data-selected={match?.index===i}>{match?.index===i?'✓ ':''}Cabin {i+1}</span>)}</div> : <small>{result}</small>}
  </div>;
  return <Spread {...props} cover={cover} result={result}>
    <div role="group" aria-label="Travelers" className="picks">
      {[1,2,3,4,5].map(n=><button key={n} aria-label={n+(n===1?' traveler':' travelers')} aria-pressed={size===n} onClick={()=>{
        if (n!==size) { set(null);status('waiting');choose(n); }
      }}>{n}</button>)}
      {state==='error' && <button onClick={()=>{status('waiting');retry(attempt+1);}}>Try again</button>}
    </div>
  </Spread>;
}
