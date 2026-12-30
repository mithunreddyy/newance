import { useEffect, useId, useState } from 'react';
import { Adjust } from '@/components/Range';
import { useChoice } from '../studio/table/session';
import { Spread, type Props } from './Spread';
import s from './Projects.module.css';

const stars = Array.from({length:108},(_,i) =>
  <circle key={i} cx={(i*177)%600} cy={(i*i*23+57*i)%536} r={i%5===0?2:1} />);
const rays = Array.from({length:160},(_,i) =>
  <path key={i} transform={`rotate(${i*2.25})`} d={`M0 -131V-${150+(i*13)%27+(i%5===0?26:0)}`} />);

export function Umbra(props:Props) {
  const [frame, seek] = useChoice('frame');
  const [from, play] = useState<number|null>(null);
  const playing = from!==null;
  const [intro, enter] = useState(!!props.detail && frame===49);
  useEffect(() => {
    if (from===null) return;
    let id = 0;
    const start = performance.now()-from*32;
    function tick(now:number) {
      const next = Math.min(120,Math.max(0,Math.round((now-start)/32)));
      seek(next);
      if (next<120) id=requestAnimationFrame(tick);
      else play(null);
    }
    id=requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  },[from]);
  const cover = <div className={s.umbra} aria-hidden="true">
    <svg viewBox="0 0 600 536">
      <g fill="#fff" opacity={1-Math.abs(frame-60)/86}>{stars}</g>
      <g transform="translate(300 300)">
        <ellipse rx="376" ry="160" transform="rotate(-24)" stroke="#b4abd1" fill="none"/>
        <g stroke="#ffeac4" opacity={1-Math.abs(frame-60)/62}>{rays}</g>
        <circle r="130" fill="#fff1c3"/>
        <circle className={intro?s.moon:undefined} r="128" fill="#14132d" transform={`translate(${(frame-60)*4.5} ${(60-frame)*1.1})`} />
        <circle r="128" stroke="#fff1c3" strokeWidth="2" fill="none"/>
        <circle r="8" cx="52" cy="-183" fill="var(--flame)" />
      </g>
    </svg>
    <strong>Umbra</strong>{!props.detail && <small>Solar eclipse &nbsp; / &nbsp; {String(frame).padStart(3,'0')}</small>}
  </div>;
  return <Spread {...props} variant={frame} cover={cover} result={playing?'Playing the eclipse':frame===60?'Totality':frame<60?'Approaching totality':'Leaving totality'}>
    <Adjust label="Moon position" min={0} max={120} value={frame} display={'Frame '+frame} onValue={v=>{enter(false);play(null);seek(v);}} />
    <div className="picks">
      <button onClick={()=>{enter(false);play(playing?null:frame===120?0:frame);}}>{playing?'Pause eclipse':'Play eclipse'}</button>
      <button onClick={()=>{enter(false);play(null);seek(60);}}>Show totality</button>
    </div>
  </Spread>;
}

const flavors = [
  ['Lime','#daec87','#315d31','#b4cc74'],
  ['Peach','#ffac89','#772637','#f0c7ae'],
  ['Berry','#dbbde9','#402856','#ac93bb'],
];
function Fruit({index}:{index:number}) {
  return <svg viewBox="-50 -50 100 100" fill="currentColor">
    {index===0 ? Array.from({length:8},(_,i)=>
      <path key={i} transform={`rotate(${45*i})`} d="M2 -6V-45A45 45 0 0 1 30 -34Z"/>) :
      index===1 ? <><path d="M0 -24C54 -50 64 22 0 45C-64 22 -54 -50 0 -24M0 -13Q-21 7 0 30Q21 7 0 -13" fillRule="evenodd"/><path d="M0 -26Q-26 -24 -30 -48Q-5 -48 0 -26"/></> :
      [[0,-31],[-17,-15],[17,-15],[-32,4],[0,4],[32,4],[-15,25],[15,25],[0,39]].map(([x,y])=>
        <circle key={x+','+y} cx={x} cy={y} r="13"/>)}
  </svg>;
}

export function Zest(props:Props) {
  const [flavor,pick] = useChoice('flavor');
  const [flat,unroll] = useChoice('flat'), [mono,setMono] = useChoice('mono');
  const cover = <div className={s.zest} data-flat={flat} aria-hidden="true" style={{background:mono?'var(--sage)':flavors[flavor][3]}}>
    {flavors.map(([name,ground,ink],i)=>
      <div className={s.can} key={name} data-slot={(i-flavor+4)%3} style={{backgroundColor:mono?'var(--sheet)':ground,color:mono?'var(--ink)':ink}}>
        <strong>Zest</strong><span>Sparkling juice</span>
        <Fruit index={i} /><b>{name}</b><small>330 ml</small>
      </div>)}
  </div>;
  return <Spread {...props} variant={flavor} mono={mono} cover={cover} result={flavors[flavor][0]+' · '+['Eight wedges','One stone','A cluster of berries'][flavor]}>
    <div className="picks">{flavors.map(([name],i)=>
      <button key={name} aria-pressed={i===flavor} onClick={()=>pick(i)}>{name}</button>)}
      {props.detail && <button aria-pressed={mono} onClick={()=>setMono(!mono)}>One ink</button>}
      {props.detail && <button onClick={()=>unroll(!flat)}>{flat?'Wrap the can':'Unroll label'}</button>}
    </div>
  </Spread>;
}

const walks = [
  ['Pine Pass','8 km','510 m','M0 204L100 114L132 132L245 15L430 220V360H0Z'],
  ['Twin Peaks','14 km','860 m','M0 157L115 39L170 128L263 12L425 165V360H0Z'],
  ['Lake Loop','4 km','70 m','M0 96L95 125L172 202L290 130L400 94V360H0Z'],
];

export function Fell(props:Props) {
  const [walk,choose] = useChoice('walk'), [width,resize] = useChoice('width');
  const [name,length,climb,path] = walks[walk];
  const cover = <div className={s.fell} aria-hidden="true">
    <div className={s.site} data-narrow={width<70} style={{width:width+'%'}}>
      <header><strong>Fell</strong> Field guide / 0{walk+1}</header>
      <div className={s.story}>
        <div><b>{name}</b><span>{length} · ↑ {climb}</span></div>
        <svg key={walk} viewBox="0 0 400 360" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="360" fill="#c7d7cd"/>
          <circle cx="154" cy="84" r="45" fill="var(--flame)"/>
          <path d={path} fill="#799388"/>
          {walk===2 && <path d="M0 177H400V360H0Z" fill="#80a6ac"/>}
          <path d="M0 70L84 160L130 145L245 257L400 127V360H0Z" fill="#406654"/>
          <path d="M0 245Q100 170 182 243T400 200V360H0Z" fill="#a5b999"/>
          <path d="M400 200Q320 177 207 270T0 268V360H400Z" fill="#183b31"/>
          <path d="M302 360C107 287 394 275 244 241Q372 259 323 298T364 360" fill="#fff2ca"/>
        </svg>
      </div>
    </div>
  </div>;
  return <Spread {...props} variant={walk} cover={cover} result={name+' · '+length+' · '+climb+' ascent'}>
    <div className="picks">{walks.map(([title],i)=>
      <button key={title} aria-pressed={i===walk} onClick={()=>choose(i)}>{title}</button>)}</div>
    <Adjust label="Page width" min={50} max={94} step={2} value={width} display={width+'%'} onValue={resize}/>
  </Spread>;
}

export function Weft(props:Props) {
  const id=useId();
  const [threads,lift]=useChoice('threads'), [reverse,turn]=useChoice('reverse');
  const count=threads.filter(Boolean).length;
  const cover=<div className={s.weft} aria-hidden="true">
    <svg width="100%" height="100%">
      <defs><pattern id={id} width="72" height="144" patternUnits="userSpaceOnUse">
        {Array.from({length:32},(_,i)=>{
          const row=Math.floor(i/4), col=i%4;
          const over=threads[(col+(reverse && row>3?8-row:row))%4];
          return <g key={i} transform={`translate(${col*18} ${row*18})`}>
            <rect width="18" height="18" fill={over?'#eed7ab':'#673036'} />
            <path d="M0 2H18M0 6H18M0 10H18M0 14H18" stroke="#301b203d" transform={over?'rotate(90 9 9)':undefined}/>
          </g>;
        })}
      </pattern></defs>
      <rect width="100%" height="100%" fill={`url(#${id})`}/>
    </svg>
    {props.detail && <div className={s.shuttle} key={threads.join('')+reverse} />}
    {props.detail ? <strong className={s.draft}>
      {threads.map((up,i)=><i key={i} data-up={up}>{i+1}</i>)}
    </strong> : <strong>Weft<small>Woven sample / 0{count}</small></strong>}
  </div>;
  return <Spread {...props} cover={cover} result={count===0||count===4?'No crossing. Change one thread.':count+' raised · '+(reverse?'Chevron':'Diagonal')}>
    <div className="picks">{threads.map((up,i)=>
      <button key={i} aria-label={'Lift thread '+(i+1)} aria-pressed={up} onClick={()=>lift(threads.map((v,k)=>i===k?!v:v))}>{i+1} {up?'↑':'↓'}</button>)}
      <button aria-pressed={reverse} onClick={()=>turn(!reverse)}>Reverse weave</button>
    </div>
  </Spread>;
}
