'use client';

import {useState} from 'react';
import {Exhibit,download} from './Showcase';
import {seating} from './logic';
import s from './Experiences.module.css';

const seasons=['Spring','Summer','Autumn'];
const courses=[
  [['Garden peas','Mint, lemon broth'],['Wild garlic risotto','Asparagus, pecorino'],['Poached rhubarb','Buttermilk cream']],
  [['Heirloom tomatoes','Basil, olive oil, sourdough'],['Grilled sea bass','Fennel, capers'],['White peaches','Almond cake, mascarpone']],
  [['Roast squash','Brown butter, sage'],['Porcini tagliatelle','Thyme, parmesan'],['Baked pear','Walnuts, ice cream']],
];
const times=['6 pm','7 pm','8 pm'];
export function Supper() {
  const [page,go]=useState('Home');
  const [season,setSeason]=useState(1);
  const [guests,setGuests]=useState(2);
  const [slot,setSlot]=useState(1);
  const [day,setDay]=useState('Friday');
  const [held,hold]=useState('');
  const fits=seating(guests,slot);
  const visit=day+' at '+times[slot]+' for '+guests;
  return <Exhibit name="Supper" niche="Restaurant website">
    <div className={s.site}>
      <nav aria-label="Supper">
        {['Home','Menu','Visit','Reserve'].map(label=><button key={label} aria-current={page===label?'page':undefined}
          onClick={()=>go(label)}>{label==='Home'?'Supper':label}</button>)}
      </nav>
      <div className={s.spread} key={page}>
        <div className={s.story}>
          {page==='Home' && <>
            <p>West Harbor · Neighborhood kitchen</p>
            <h3>Come hungry.<br/><em>Stay late.</em></h3>
            <p>Three courses, one long table. We cook what comes in from the farms that morning.</p>
            <button className={s.reserve} onClick={()=>go('Menu')}>Explore the menu</button>
          </>}
          {page==='Menu' && <>
            <h3>At the table</h3>
            <div className={s.select}>{seasons.map((label,i)=><button key={label} aria-pressed={season===i} onClick={()=>setSeason(i)}>{label}</button>)}</div>
            <div className={s.courses} key={season}>{courses[season].map(([name,detail])=><div key={name}><strong>{name}</strong>{detail}</div>)}</div>
            <button className={s.reserve} onClick={()=>go('Reserve')}>Find a table</button>
          </>}
          {page==='Visit' && <>
            <h3>Our kitchen</h3>
            <p>12 Fig Lane, West Harbor<br/>Through the courtyard, under the fig tree.</p>
            <p>Friday to Sunday<br/>Seats open at 6, 7 and 8 pm.</p>
            <button className={s.reserve} onClick={()=>go('Reserve')}>Plan your visit</button>
          </>}
          {page==='Reserve' && <>
            <h3>{held?'Table held':'Your table'}</h3>
            {!held && <>
              <label>Day<select value={day} onChange={e=>setDay(e.target.value)}>{['Friday','Saturday','Sunday'].map(d=><option key={d}>{d}</option>)}</select></label>
              <label>Guests<select value={guests} onChange={e=>setGuests(Number(e.target.value))}>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
              <div className={s.select}>{times.map((time,i)=><button key={time} onClick={()=>setSlot(i)} aria-pressed={i===slot}>{time}</button>)}</div>
            </>}
            <p role="status">{held|| (fits?visit:'No table fits at 7 pm. Try 6 or 8 pm.')}</p>
            <button className={s.reserve} disabled={!held&&!fits} onClick={()=>hold(held?'':visit)}>{held?'Release table':'Hold a table'}</button>
            <p>Preview only. No reservation is sent.</p>
          </>}
        </div>
        <div className={s.photo} role="img" aria-label="Heirloom tomatoes with basil and toasted sourdough"/>
      </div>
      <footer><span>12 Fig Lane, West Harbor</span><span>Fri to Sun · 6 to 10 pm</span></footer>
    </div>
  </Exhibit>;
}

const species=['Ray','Turtle','Grouper'];
type Sighting={kind:string;depth:number;habitat:string};
export function Drift(){
  const [depth,dive]=useState(12);
  const [kind,pick]=useState('Ray');
  const [log,save]=useState<Sighting[]>([]);
  const [previous,remember]=useState<Sighting[][]>([]);
  const [journal,open]=useState(false);
  const [filter,show]=useState('All');
  const [editing,edit]=useState<number|null>(null);
  const habitat=depth<8?'Kelp forest':depth<20?'Coral shelf':'Sand channel';
  function record(){
    const item={kind,depth,habitat};
    remember([...previous,log]);
    save(editing===null?[...log,item]:log.map((d,i)=>editing===i?item:d));
    edit(null);show('All');open(true);
  }
  function exportLog(){
    download('Drift.csv',['Species,Depth,Habitat',...log.map(d=>[d.kind,d.depth+' m',d.habitat].join(', '))].join('\n'),'text/csv');
  }
  return <Exhibit name="Drift" niche="Mobile dive journal">
    <div className={s.ocean}>
      <div className={s.intro}><p>Underwater field notes</p><h3>Drift</h3><p>Log the species and depth with one thumb. Open your dive log to edit a sighting or save the trip.</p></div>
      <div className={s.device}>
        <nav aria-label="Drift">
          <button aria-pressed={!journal} onClick={()=>{open(false);edit(null)}}>New sighting</button>
          <button aria-pressed={journal} onClick={()=>open(true)}>Dive log ({log.length})</button>
        </nav>
        {journal?<div className={s.journal}>
          <h4>Dive log</h4>
          {log.length>0 && <label>Species<select value={filter} onChange={e=>show(e.target.value)}>{['All',...species].map(k=><option key={k}>{k}</option>)}</select></label>}
          <div className={s.entries}>
            {log.map((d,i)=>filter==='All'||filter===d.kind?<button key={i} onClick={()=>{pick(d.kind);dive(d.depth);edit(i);open(false)}}>
              <span><b>{d.kind} · {d.depth} m</b>{d.habitat}</span> Edit</button>:null)}
            {!log.some(d=>filter==='All'||filter===d.kind)&&<p>No sightings here yet.</p>}
          </div>
          {log.length>0 && <div className={s.actions}><button onClick={()=>{save(previous[previous.length-1]);remember(previous.slice(0,-1));edit(null);show('All')}}>Undo entry</button><button onClick={exportLog}>Save dive log</button></div>}
          <button className={s.record} onClick={()=>{edit(null);open(false)}}>Add sighting</button>
        </div>:<div className={s.capture}>
          <div className={s.depth} style={{backgroundPosition:'50% '+(25+depth)+'%'}}><span>{habitat}</span><strong>{depth} m</strong></div>
          <label>Depth<input type="range" aria-valuetext={depth+' meters'} min={0} max={30} value={depth} onChange={e=>dive(e.target.valueAsNumber)}/></label>
          <div className={s.species}>{species.map(k=><button key={k} onClick={()=>pick(k)} aria-pressed={kind===k}>{k}</button>)}</div>
          <button className={s.record} onClick={record}>{editing===null?'Log '+kind.toLowerCase():'Save changes'}</button>
        </div>}
        <p className="sr" role="status">{journal?log.length+(log.length===1?' sighting':' sightings')+' in this dive':kind+' · '+depth+' m · '+habitat}</p>
      </div>
    </div>
  </Exhibit>;
}
