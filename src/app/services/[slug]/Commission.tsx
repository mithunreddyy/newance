'use client';

import { useEffect, useRef, useState } from 'react';
import { Adjust } from '@/components/Range';
import { Restore, Showcase, download } from './Showcase';
import { allocate, batch, lookup, pitch } from './logic';
import {Supper, Drift} from './Experiences';
import {Model} from './Model';
import * as objects from './objects';
import s from './Commission.module.css';

function Choices({names,active,onPick}:{names:string[];active:number;onPick:(i:number)=>void}) {
  return <div className="picks">{names.map((name,i)=>
    <button key={name} aria-pressed={i===active} onClick={()=>onPick(i)}>{name}</button>)}</div>;
}

function Current() {
  const [i,set]=useState(1);
  const [units,install]=useState(4), [power,rate]=useState(25);
  const slides=pitch(units,power);
  const pages=useRef<HTMLDivElement>(null);
  const [present,project]=useState(false);
  const notes=['A predictable cycle brings water through the inlet.','Start with one inlet and measure each rotor.','Rated capacity before losses. Field measurements come next.'];
  function save() {
    // Only numeric controls and fixed slide artwork enter this editable document.
    const body=Array.from(pages.current!.children,el=>'<section>'+el.innerHTML+'</section>').join('');
    download('Current.html','<!doctype html><meta charset="utf-8"><title>Current</title><style>body{margin:0;background:#153d48;color:#fff5da;font:3vmin system-ui;scroll-snap-type:y mandatory}section{page-break-after:always;scroll-snap-align:start;height:100vh;padding:6vmin;box-sizing:border-box}b{display:block;font-size:9vmin}svg{width:100%;height:60vh}</style><main contenteditable="true">'+body+'</main>','text/html');
  }
  const art=<div className={s.deck} ref={pages} data-present={present}>
    {slides.map((line,j)=><div key={j} hidden={i!==j} className={s.slide}>
      <span>Current / Tidal pilot <em>0{j+1} of 03</em></span>
      <b>{line}</b>
      <p>{notes[j]}</p>
      <svg viewBox="0 0 400 200">
        {j===0 ? Array.from({length:12},(_,k)=><path key={k} fill="none" stroke="#c6e5d8" strokeWidth="2"
          d={`M0 ${90+k*8} q50 -120 100 0t100 0t100 0t100 0`}/>) :
        Array.from({length:units},(_,k)=><g key={k} transform={`translate(${(k+.5)*400/units} 180)`}>
          <rect x="-18" width="36" y={-power*3} height={power*3} fill={k===units-1?'#ff8553':'#c6e5d8'}/>
          {j===1 && <g transform={`translate(0 ${-power*3})`} fill="#fff5da">
            {[0,120,240].map(a=><path key={a} transform={`rotate(${a})`} d="M0 0Q-12 -9 0 -24Q9 -14 0 0"/>)}
          </g>}
        </g>)}
      </svg>
    </div>)}
  </div>;
  return <Showcase name="Current" niche="Tidal energy" art={art} description="Pitch a pilot installation. Set the number and rating of the turbines, then take the three slides into a meeting." result={slides.join(' ')}>
    <Choices names={['Tide','Proposal','Capacity']} active={i} onPick={set}/>
    <button className="btn" onClick={()=>project(!present)}>{present?'Edit slides':'Present slides'}</button>
    {!present && <><Adjust label="Turbines" min={1} max={8} value={units} onValue={v=>{install(v);set(1)}}/>
    <Adjust label="Power per turbine" min={10} max={50} step={5} value={power} display={power+' kW'} onValue={v=>{rate(v);set(2)}}/></>}
    <button className="btn decide" onClick={save}>Download editable deck</button>
  </Showcase>;
}

const halls = [
  ['Gallery','A','Sculpture','←','#f3cf72','#282113'],
  ['Theater','B','Film room','↑','#c5deca','#16382f'],
  ['Library','C','Reading room','→','#efd2ce','#652636'],
];

function Concourse() {
  const [i,set]=useState(0);
  const [name,letter,room,direction,ground,ink]=halls[i];
  const [radius,round]=useState(12);
  const [state,change]=useState(0);
  const states=['Open','Selected','Closed'];
  const tokens=`--paper: ${ground}; --ink: ${ink}; --radius: ${radius}px;`;
  const rules=`.ticket { ${tokens} border-radius: var(--radius); padding: 12px 18px; font: 600 18px system-ui; border: 2px solid var(--ink); color: var(--ink); background: var(--paper); }
.ticket[aria-pressed=true] { background: var(--ink); color: var(--paper); }
.ticket:disabled { border-style: dashed; }`;
  const art=<div className={s.signs} style={{color:ink,background:ground}}>
    <div key={name}><b>{letter}</b><span>{direction}</span></div>
    <strong>{room}</strong>
    <footer><span>Level 0{i+1}</span><span>{name} / {letter}</span></footer>
    <section style={{borderRadius:radius,background:state===1?ink:ground,color:state===1?ground:ink,border:'2px '+(state===2?'dashed':'solid')}}>
      {['Admit one','Reserved','Sold out'][state]}<span>{room}</span>
    </section>
  </div>;
  return <Showcase name="Concourse" niche="Arts center" art={art} description="Build a ticket button from the venue’s sign colors. Test its states below and take the same rules into code." result={room+' · '+tokens}>
    <Choices names={halls.map(row=>row[0])} active={i} onPick={set}/>
    <Adjust label="Corner radius" min={0} max={30} value={radius} display={radius+' px'} onValue={round}/>
    <Choices names={states} active={state} onPick={change}/>
    <button aria-pressed={state===1} disabled={state===2} onClick={()=>change(1-state)}
      style={{borderRadius:radius,padding:'12px 18px',font:'600 18px system-ui',border:'2px '+(state===2?'dashed':'solid')+' '+ink,color:state===1?ground:ink,background:state===1?ink:ground}}>
      {state===0?'Select ticket':state===1?'Remove ticket':'Sales closed'}
    </button>
    <details className={s.source}><summary>Inspect CSS</summary><pre>{rules}</pre></details>
    <button className="btn decide" onClick={()=>download('ticket.css' ,rules,'text/css')}>Download button CSS</button>
  </Showcase>;
}

const pots = [
  ['Jug','M74 12H126V64Q195 99 147 186H53Q5 99 74 64Z','#914831'],
  ['Bowl','M9 79H191Q188 153 131 171V186H69V171Q12 153 9 79Z','#244c44'],
  ['Vase','M53 15H147L127 71Q205 140 132 186H68Q-5 140 73 71Z','#343d61'],
];

function Kiln() {
  const [i,set]=useState(0);
  const [live,publish]=useState(pots.map(([title],glaze)=>({title,glaze})));
  const [drafts,edit]=useState(live);
  const [featured,feature]=useState(0);
  const [history,remember]=useState<{live:typeof live;featured:number}[]>([]);
  const draft=drafts[i], entry=live[featured];
  const name=entry.title;
  const [view,inspect]=useState<number|null>(null);
  const selected=view??featured;
  const path=pots[selected][1],ink=pots[live[selected].glaze][2];
  const valid=draft.title.trim().length>0;
  function update(value:typeof draft) {edit(drafts.map((d,j)=>i===j?value:d))}
  function apply() {
    remember([...history,{live,featured}]);
    publish(live.map((d,j)=>i===j?{...draft,title:draft.title.trim()}:d));
    feature(i);inspect(null);
  }
  const fallback=<div className={s.kiln}>
    <header>Kiln<span>Collection / 0{selected+1}</span></header>
    <div key={history.length} style={{color:ink}}>
      <svg viewBox="0 0 200 200" fill="currentColor">
        {selected===0 && <ellipse cx="144" cy="100" rx="36" ry="44" fill="none" stroke="currentColor" strokeWidth="10"/>}
        <path d={path}/>
        {[0,1,2].map(k=><path key={k} d={`M64 ${111+k*11}q18 -12 36 0t36 0`} fill="none" stroke="#f4e6c7" strokeWidth="4"/>)}
      </svg>
      <b style={{fontSize:Math.min(15,63/live[selected].title.length)+'cqw'}}>{live[selected].title}</b>
    </div>
    <footer>{live.map((d,j)=><span key={j}>{d.title}</span>)}</footer>
  </div>;
  const art=<div className={s.catalog}>
    <header>Kiln <span>Stoneware / Collection 01</span></header>
    <Model key={selected} build={()=>objects.kiln(selected,pots[live[selected].glaze][2],live[selected].title)}>{fallback}</Model>
    <div>{live.map((d,j)=><button key={j} aria-label={'View '+d.title} aria-pressed={selected===j} onClick={()=>inspect(j)}>{d.title}</button>)}</div>
  </div>;
  const previous=history.at(-1);
  return <Showcase name="Kiln" niche="Ceramics" art={art} description="Edit a collection entry. Publish it to both the home page and the catalog below it. This CMS preview runs here only." result={!valid?'Enter a piece name.':'On the page · '+name+' in '+['rust','pine','cobalt'][entry.glaze]}>
    <strong>Collection editor</strong>
    <Choices names={pots.map(row=>row[0])} active={i} onPick={set}/>
    <label>Piece name<input maxLength={12} value={draft.title} onChange={e=>update({...draft,title:e.target.value})}/></label>
    <Choices names={['Rust','Pine','Cobalt']} active={draft.glaze} onPick={glaze=>update({...draft,glaze})}/>
    <button className="btn decide" disabled={!valid || (featured===i && name===draft.title.trim() && draft.glaze===entry.glaze)} onClick={apply}>Publish to preview</button>
    {previous && <button className="btn" onClick={()=>{publish(previous.live);feature(previous.featured);inspect(null);remember(history.slice(0,-1))}}>Undo publish</button>}
  </Showcase>;
}

const stops=[[71,72],[120,48],[180,82],[256,54],[314,118],[288,178],[325,254],[224,275],[166,224],[60,261],[96,181]];
const routes=['#163931','#ae3e1c','#494480'];

function Relay() {
  const [riders,set]=useState(2);
  const [done,record]=useState<number[]>([]);
  const [held,hold]=useState(true);
  const pending=stops.map((_,i)=>i).filter(i=>!done.includes(i) && (!held || i!==6));
  const rounds=allocate(pending.length,riders);
  const [focus,follow]=useState<number|null>(null);
  const art=<div className={s.relay}>
    <header>Relay<span>{done.length} / 11 delivered</span></header>
    <div className={s.map}>
    <svg viewBox="0 0 380 330">
      <path d="M-20 139 Q68 78 170 114 T410 50" stroke="#abcac5" strokeWidth="22" fill="none"/>
      <path d="M-20 300 L156 211 L420 185 M200 0 L244 330 M0 33 L370 211" fill="none" stroke="#faf9e9" strokeWidth="8"/>
      {rounds.map((count,i)=>{
        const start=rounds.slice(0,i).reduce((a,b)=>a+b,0);
        const points=pending.slice(start,start+count).map(id=>stops[id]);
        return <g opacity={focus===null||focus===i?1:.2} key={i+"-"+points.join()} fill={routes[i]}>
          <polyline points={'190,155 '+points.join(' ')+' 190,155'} fill="none" stroke={routes[i]} strokeWidth="4" pathLength="1"/>
          {points.map(([x,y],j)=><g key={j}><circle cx={x} cy={y} r="15"/><text x={x} y={y+6} fontSize="17" textAnchor="middle" fill="#fff">{pending[start+j]+1}</text></g>)}
        </g>;
      })}
      {done.map(id=><g key={id} transform={`translate(${stops[id]})`}><circle r="14" fill="#fff"/><path d="M-7 0l5 6 10 -12" stroke="#163931" fill="none" strokeWidth="3"/></g>)}
      {held && <g transform="translate(325 254)"><rect x="-16" y="-16" width="32" height="32" fill="#ff8855"/><text y="6" textAnchor="middle">7</text></g>}
      <rect x="177" y="142" width="26" height="26" fill="#18211d"/>
    </svg>
    </div>
    <div className={s.routes}>{rounds.map((n,i)=><button key={i} aria-pressed={focus===i} onClick={()=>follow(focus===i?null:i)}
      style={{color:routes[i]}}>Rider {i+1} · {n}</button>)}</div>
  </div>;
  return <Showcase name="Relay" niche="Cycle couriers" art={art} description="Run a dispatch shift. Mark a delivery and the map redistributes the remaining stops. Stop 7 needs a gate code." result={done.length+' delivered · '+pending.length+' on route'+(held?' · 7 on hold':'')}>
    <Choices names={['One rider','Two riders','Three riders']} active={riders-1} onPick={i=>{set(i+1);follow(null)}}/>
    {rounds.map((count,i)=>{
      if (!count) return null;
      const id=pending[rounds.slice(0,i).reduce((a,b)=>a+b,0)];
      return <button key={i} className={s.dispatch} onClick={()=>record([...done,id])}>
        <span>Rider {i+1} · Deliver stop {id+1}</span>
        <small aria-hidden="true">{count} left</small>
      </button>
    })}
    {!done.includes(6) && <button className="btn decide" onClick={()=>hold(!held)}>{held?'Confirm code and route stop 7':'Hold stop 7'}</button>}
    {!!done.length && <button className="btn" onClick={()=>record(done.slice(0,-1))}>Undo last delivery</button>}
  </Showcase>;
}

function Folio() {
  const [question,type]=useState('What paper was used?');
  const [asked,ask]=useState('');
  const [queue,review]=useState<string[]>([]);
  const facts=lookup(asked);
  const missing=facts.some(f=>!f.source);
  const item=facts.find(f=>!f.source)??facts[0];
  const art=<div className={s.folio}>
    <div><header>Folio<span>Print 08</span></header>
      <svg viewBox="0 0 240 220">
        {Array.from({length:24},(_,k)=><ellipse key={k} cx="120" cy="110" rx="103" ry="42" fill="none" stroke="#293e79" strokeWidth="3" transform={`rotate(${k*7.5} 120 110)`}/>)}
      </svg>
    </div>
    <aside key={asked}><b>{item?.subject??'Print 08'}</b><span>{item?item.source||'Curator review':'Catalog desk'}</span></aside>
  </div>;
  return <Showcase name="Folio" niche="Print archive" art={art} description="Ask about the paper, edition or artist. This simulation searches two catalog records by keyword. No AI model runs." result="">
    <div role="status">{asked && <div className={s.thread} key={asked}>
      <p>{asked}</p>
      {facts.map(f=><div key={f.subject}><p>{f.answer}</p><strong>{f.source||'Needs a curator'}</strong></div>)}
    </div>}</div>
    <form onSubmit={e=>{e.preventDefault();ask(question.trim())}}>
      <label>Question<input value={question} maxLength={140} onChange={e=>type(e.target.value)}/></label>
      <button className="btn decide" disabled={!question.trim()}>Search records</button>
    </form>
    <div className="picks">{['How many copies?','Who made it?'].map(q=><button key={q} onClick={()=>{type(q);ask(q)}}>{q}</button>)}</div>
    {missing && !queue.includes(asked) && <button className="btn" onClick={()=>review([...queue,asked])}>Add to review queue</button>}
    {queue.length>0 && <div><p>Local review queue</p>{queue.map(q=><p key={q}>{q} <button className="btn" onClick={()=>review(queue.filter(x=>x!==q))}>Remove</button></p>)}</div>}
  </Showcase>;
}

function Orchard() {
  const [limit,set]=useState(150);
  const [raw,edit]=useState('160,125,180,?,145,190');
  const [run,sort]=useState('');
  const [reading,weigh]=useState('');
  const items=batch(run,limit);
  const incoming=batch(raw,limit);
  const valid=incoming.length>0 && incoming.length<=6;
  const check=items.findIndex(f=>f.bin==='Check');
  const corrected=batch(reading,limit);
  const bins=['Box','Juice','Check'];
  function resolve() {
    const values=run.split(',');
    values[check]=reading.trim();
    sort(values.join(','));edit(values.join(','));weigh('');
  }
  const art=<div className={s.orchard} data-loaded={!!run}>
    <header>Orchard<span>{limit} g minimum</span></header>
    {!run && valid && <section className={s.belt}>{incoming.map((item,i)=><span key={i}>{item.weight??'?'}</span>)}</section>}
    {bins.map(bin=><div key={bin}>
      <b>{bin}</b>
      {items.map((item,i)=>item.bin===bin && <span key={i} style={{animationDelay:i*65+'ms'}}>{item.weight??'?'}</span>)}
    </div>)}
  </div>;
  return <Showcase name="Orchard" niche="Fruit packing" art={art} description="Paste up to six weights from a scale. Route the batch, correct missing readings and export the packing list." result={!valid?'Enter one to six weights separated by commas.':run!==raw?'Run the batch to fill the trays.':bins.map(bin=>bin+' '+items.filter(f=>f.bin===bin).length).join(' · ')}>
    {run && <div className={s.readings}>
      {items.map((item,i)=><div key={i}><b>Item {i+1}</b><span>{item.weight?item.weight+' g':'No reading'}</span><strong>{item.bin}</strong></div>)}
    </div>}
    <label>Weights in grams<input maxLength={60} value={raw} onChange={e=>{edit(e.target.value);sort('');weigh('')}}/></label>
    <Adjust label="Minimum weight" min={120} max={200} step={5} value={limit} display={limit+' g'} onValue={set}/>
    {!run ? <button className="btn decide" disabled={!valid} onClick={()=>sort(raw)}>Sort batch</button> :
    check>=0 ? <>
      <label>Weigh item {check+1} again<input inputMode="numeric" value={reading} maxLength={3} placeholder="1 to 999 g" onChange={e=>weigh(e.target.value)}/></label>
      <button className="btn decide" disabled={corrected.length!==1 || !corrected[0].weight} onClick={resolve}>Correct and resume</button>
    </> : <button className="btn decide" onClick={()=>download('Packing.csv',['Item,Grams,Tray',...items.map((f,i)=>[i+1,f.weight,f.bin].join(','))].join('\n'),'text/csv')}>Download packing list</button>}
  </Showcase>;
}

export function Commission({slug}:{slug:string}) {
  const [revision,reset]=useState(0);
  return <Restore.Provider value={()=>{
    reset(n=>n+1);
    requestAnimationFrame(()=>document.getElementById('featured-title')?.focus({preventScroll:true}));
  }}><Example key={revision} slug={slug}/></Restore.Provider>;
}

function Example({slug}:{slug:string}) {
  switch(slug) {
    case 'brand-identity': return <Pollen/>;
    case 'animation': return <Updraft/>;
    case 'website': return <Supper/>;
    case 'design-engineering': return <Fanfold/>;
    case 'full-stack': return <Cutline/>;
    case 'pitch-deck': return <Current/>;
    case 'design-system': return <Concourse/>;
    case 'framer-webflow': return <Kiln/>;
    case 'web-app': return <Relay/>;
    case 'mobile-app': return <Drift/>;
    case 'ai-agents': return <Folio/>;
    case 'automations': return <Orchard/>;
    default: return null;
  }
}

function Pollen() {
  const [i,set]=useState(0);
  const [name,type]=useState('Pollen');
  const [count,draw]=useState(9);
  const [palette,pick]=useState(0);
  const proof=useRef<SVGSVGElement>(null);
  const items=['Shop sign','Gift tag','Letterhead'];
  const ink=['#283f30','#48213b','#233564'][palette],paper='#fff4db';
  const width=[480,220,320][i], height=[360,320,440][i];
  const title=name.trim();
  const size=Math.min(i===2?40:72,width*1.45/Math.max(2,title.length));
  const art=<div className={s.pollen}>
    <header>{items[i]}<span>0{i+1} / 03</span></header>
    <div key={i} data-object={i}>
      <svg ref={proof} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${height}`} fill={i===2?ink:paper}>
        <rect width={width} height={height} fill={i===2?paper:ink}/>
        {i===1 && <circle cx="110" cy="22" r="7" fill={paper}/>}
        <g transform={`translate(${width/2} ${[122,128,62][i]}) scale(${[1.65,1.4,.8][i]})`}>
          {Array.from({length:count},(_,k)=><path key={k} transform={`rotate(${360*k/count})`} d="M0 -9C-34 -46 2 -66 11 -29Z"/>)}
          <circle r="7" fill="#f0723e"/>
        </g>
        <text x="50%" y={[280,267,148][i]} textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="bold" fontSize={size} textLength={Math.min(width*.84,size*title.length*.57)} lengthAdjust="spacingAndGlyphs">{title}</text>
        {i!==1 && <text x="50%" y={i===2?175:314} textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="16">Flowers by the stem</text>}
        {i===2 && Array.from({length:5},(_,k)=><path key={k} d={`M30 ${222+k*40}h260`} stroke={ink} opacity=".45"/>)}
      </svg>
    </div>
    <footer><span>{['Fern','Plum','Iris'][palette]} ink</span><span>{count} petals</span></footer>
  </div>;
  return <Showcase name="Pollen" niche="Florist" art={art} description="Name a flower shop. Cut a bloom, choose an ink and see how the identity fits three different pieces." result={title?title+' · '+count+' petals · '+ink:'Enter a shop name to make the artwork.'}>
    <label>Florist name<input maxLength={16} value={name} onChange={e=>type(e.target.value)}/></label>
    <Adjust label="Petals" min={5} max={12} value={count} onValue={draw}/>
    <Choices names={['Fern','Plum','Iris']} active={palette} onPick={pick}/>
    <div className={s.palette}>{[ink,paper,'#f0723e'].map(color=><span key={color} style={{background:color,color:color===ink?paper:'#18211d'}}>{color}</span>)}</div>
    <Choices names={items} active={i} onPick={set}/>
    <button className="btn decide" disabled={!title} onClick={()=>download(items[i]+'.svg',new XMLSerializer().serializeToString(proof.current!),'image/svg+xml')}>Save {items[i].toLowerCase()} as SVG</button>
  </Showcase>;
}

function Updraft() {
  const [wind,set]=useState(1);
  const [frame,seek]=useState<number|null>(null);
  const [take,replay]=useState(0);
  const movie=useRef<SVGSVGElement>(null);
  const seconds=[3.2,2,1.2][wind];
  function save() {
    const file=movie.current!.cloneNode(true) as SVGSVGElement;
    file.querySelectorAll('[style]').forEach(el=>el.removeAttribute('style'));
    file.setAttribute('data-movie','play');
    download('Updraft.svg',new XMLSerializer().serializeToString(file),'image/svg+xml');
  }
  const timing={animationDelay:-(frame??0)*seconds/100+'s'};
  const art=<div className={s.sky}>
    <svg ref={movie} viewBox="0 0 640 360" data-movie={frame===null?'auto':'inspect'}>
      <style>{`
        @keyframes updraft-glide { from { transform:translate(-520px,90px) scale(.4) } 54% { transform:translate(-65px,-25px) rotate(-6deg) } }
        @keyframes updraft-beat { 50% { transform:scaleY(-.65) } }
        [data-movie] [data-bird] { transform-origin:200px 160px }
        [data-movie] [data-wing] { transform-origin:195px 173px }
        [data-movie=inspect] [data-bird] { animation:updraft-glide ${seconds}s ease-out paused }
        [data-movie=inspect] [data-wing] { animation:updraft-beat ${seconds/4}s ease-in-out 4 paused }
        @media(prefers-reduced-motion:no-preference){
          :is([data-entered] [data-movie=auto],[data-movie=play]) [data-bird] { animation:updraft-glide ${seconds}s ease-out }
          :is([data-entered] [data-movie=auto],[data-movie=play]) [data-wing] { animation:updraft-beat ${seconds/4}s ease-in-out 4 }
        }
      `}</style>
      <rect width="640" height="360" fill="#b6d4d6"/>
      <circle cx="478" cy="117" r="83" fill="#ef6d40"/>
      <path fill="#91b3a8" d="M0 250L91 201L141 212L249 153L389 224L565 130L640 144V360H0Z"/>
      <path fill="#456b62" d="M0 213Q132 188 320 275L640 190V360H0Z"/>
      <path fill="#163d36" d="M0 340Q120 243 360 300T640 245V360H0Z"/>
      <text x="36" y="100" fontFamily="Georgia,serif" fontStyle="italic" fontSize="75" letterSpacing="-5" fill="#153e36">Updraft</text>
      <text x="40" y="136" fontFamily="Arial,sans-serif" fontSize="15" letterSpacing="3" fill="#153e36">BIRD SANCTUARY</text>
      <g transform="translate(175 22)">
      <g key={wind+'-'+take+'-'+(frame===null)} data-bird="" style={timing}>
        <path d="M103 187L196 168L291 120L319 131L291 133L209 207Z" fill="#fff7df"/>
        <path d="M108 188L209 207L245 177Z" fill="#c2cabc"/>
        <path data-wing="" style={timing} d="M165 185L110 68L225 163Z" fill="#fffdf1"/>
        <path data-wing="" style={timing} d="M165 185L110 68L193 175Z" fill="#d6ded3"/>
        <circle cx="290" cy="127" r="2.5" fill="#17251e"/>
      </g>
      </g>
    </svg>
  </div>;
  return <Showcase name="Updraft" niche="Bird sanctuary" art={art} description="Direct a title sequence. Scrub the flight to inspect a wing beat, set the pace and export the animation." result={frame===null?'Flight time · '+seconds+' seconds':'Frame time · '+(seconds*frame/100).toFixed(2)+' s'}>
    <Choices names={['Light','Steady','Strong']} active={wind} onPick={v=>{set(v);seek(null);replay(take+1)}}/>
    <Adjust label="Inspect frame" min={0} max={100} value={frame??100} display={(frame??100)+'%'} onValue={seek}/>
    <div className="picks"><button onClick={()=>{seek(null);replay(take+1)}}>Play flight</button>
      <button onClick={save}>Save animated SVG</button></div>
  </Showcase>;
}

function Fanfold() {
  const [angle,set]=useState(132);
  const fan=useRef<SVGSVGElement>(null);
  function exportFan() {
    const svg=new XMLSerializer().serializeToString(fan.current!);
    download('Fanfold.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Fanfold</title>
<style>body{background:#382235;color:#f7ddaf;font:20px system-ui;margin:auto;max-width:640px;padding:16px}input{width:100%;height:44px}</style>
${svg}<label>Fan opening <output>${angle}°</output><input type="range" min="0" max="180" value="${angle}"></label>
<script>document.querySelector('input').oninput=function(){document.querySelector('output').value=this.value+'°';document.querySelectorAll('svg g g').forEach((rib,i)=>rib.setAttribute('transform','rotate('+(i-12)*this.value/24+')'))}</script>`,'text/html');
  }
  const [study,inspect]=useState(false);
  const component=<div className={s.fan}>
    <svg ref={fan} viewBox="0 0 400 356">
      <g transform="translate(200 258)">
        {Array.from({length:25},(_,k)=>
          <g key={k} transform={`rotate(${(k-12)*angle/24})`}>
            <path d="M0 18L-13 -174Q0 -181 13 -174Z" fill={k%2?'#e5c390':'#fcdfb4'}/>
            <path d="M-13 -174Q0 -181 13 -174L10 -137Q0 -142 -10 -137Z" fill={k%2?'#9f342c':'#d75836'}/>
            <path d="M0 16V-172" stroke="#7a522c" strokeWidth="1.1"/>
          </g>)}
        <circle r="8" fill="#ee6038" stroke="#422413" strokeWidth="3"/>
      </g>
    </svg>
    <b>Fanfold</b>
  </div>;
  const art=<div className={s.hinge}>
    {study?<Model build={()=>objects.fan(angle)}>{component}</Model>:
      <div className={s.playground}>
        {component}
        <input type="range" aria-label="Drag to fold" min={0} max={180} value={angle} onChange={e=>set(e.target.valueAsNumber)}/>
      </div>}
    <button onClick={()=>inspect(!study)}>{study?'Use the component':'Inspect the hinge in 3D'}</button>
  </div>;
  return <Showcase name="Fanfold" niche="Paper craft" art={art} description="Drag across the fan or use the arrow keys. Inspect the hinge, then download the working HTML component." result={'25 ribs · '+(angle/24).toFixed(1)+'° between ribs'}>
    <Adjust label="Fan opening" min={0} max={180} value={angle} display={angle+'°'} onValue={set}/>
    <Choices names={['Fold','Half open','Spread']} active={[0,90,180].indexOf(angle)} onPick={i=>set(i*90)}/>
    <div className={s.formula}><code>rotate((i − 12) × {angle}° / 24)</code>
      <svg viewBox="0 0 308 55" aria-hidden="true">{Array.from({length:25},(_,k)=><path key={k} d={`M${10+k*12} 49v-42`} stroke={k===12?'#e96136':'#422413'} strokeWidth="2" transform={`rotate(${(k-12)*angle/24} ${10+k*12} 49)`}/>)}</svg>
    </div>
    <button className="btn decide" onClick={exportFan}>Download working component</button>
  </Showcase>;
}

const sizes=[[10,7],[20,14],[28,20]];
function Cutline() {
  const [format,pick]=useState(1), [copies,set]=useState(30);
  const [width,height]=sizes[format];
  const query=`/api/cutline?width=${width}&height=${height}&copies=${copies}`;
  const [result,receive]=useState<{query:string; run:ReturnType<typeof import('./logic').impose>}>();
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    async function load() {
      try {
        const response=await fetch(query,{signal:controller.signal});
        if (!response.ok) throw Error();
        const run=await response.json();
        if (!controller.signal.aborted) receive({query,run});
      } catch {
        if (!controller.signal.aborted) receive({query,run:null});
      }
    }
    load();
    return ()=>controller.abort();
  },[query,attempt]);
  const run=result?.query===query?result.run:undefined;
  const [sheet,inspect]=useState<number|null>(null);
  const current=run?Math.min(sheet??run.sheets,run.sheets):1;
  const printed=run?run.capacity-(current===run.sheets?run.spare:0):0;
  const art=<div className={s.press}>
    <header>Cutline<span>{run?'Sheet '+current+' / '+run.sheets:'Layout'}</span></header>
    <div className={s.stack}>
    <svg key={current} viewBox="0 0 420 600">
      <rect width="420" height="600" fill="#fbf6dc"/>
      {run && Array.from({length:run.capacity},(_,i)=>
        <g key={i} transform={`translate(${i%run.columns*run.w*10} ${Math.floor(i/run.columns)*run.h*10})`}>
          <rect x="2" y="2" width={run.w*10-4} height={run.h*10-4} fill={i<printed?'#24367b':'#cfccc1'}/>
          {i<printed && <circle cx={run.w*5} cy={run.h*5} r={Math.min(run.w,run.h)*3} fill="#f8cc85"/>}
        </g>)}
    </svg>
    </div>
  </div>;
  return <Showcase name="Cutline" niche="Print shop" art={art} description="Choose a print size and quantity. The server tries both paper orientations on a 42 × 60 cm sheet. Gray spaces show unused positions on the last sheet." result={run ? run.capacity+' per sheet · '+run.sheets+(run.sheets===1?' sheet':' sheets')+' · '+run.spare+' unused':run===null?'Couldn’t check the press.':'Checking the layout…'}>
    <Choices names={sizes.map(([w,h])=>w+' × '+h+' cm')} active={format} onPick={i=>{pick(i);inspect(null)}}/>
    <Adjust label="Copies" value={copies} min={1} max={100} onValue={v=>{set(v);inspect(null)}}/>
    {run && run.sheets>1 && <Adjust label="Inspect sheet" min={1} max={run.sheets} value={current} onValue={inspect}/>}
    {run && <a className="btn decide" href={query+'&file=1'} download>Download print sheets</a>}
    {run===null && <button className="btn" onClick={()=>{receive(undefined);retry(n=>n+1);}}>Try again</button>}
  </Showcase>;
}
