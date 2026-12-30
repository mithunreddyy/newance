import { useState } from 'react';
import { crossesRiver, deliveries, depot, planRun } from './logic';
import css from './dispatch.module.css';

const initial = ['Print shop','Flower market','Museum'];

function point(x:number,y:number) {
  return [400+(x-y)*72,110+(x+y)*43];
}

function Building({ floors }: { floors:number }) {
  const h = floors*16+8;
  return <>
    <path fill="#a7b3a5" d={'M-37 0L0 22 37 0V-'+h+'l-37 22 -37 -22Z'}/>
    <path fill="#dfd6bf" d={'M-37 0L0 22v-'+h+'l-37 -22Z'}/>
    <g transform={'translate(0 '+(-h)+')'}>
      <path fill="var(--sheet)" d="M-37 0L0 -22 37 0 0 22Z"/>
      <path fill="#bec7b7" d="M-19 -2l17 -10 17 10 -17 10Z"/>
      {Array.from({length:floors},(_,i)=>
        <path key={i} d={'M-31 '+(12+i*16)+'l28 16M5 '+(26+i*16)+'l28 -16'}
          stroke="#3a574c" strokeWidth="7" strokeDasharray="6 5"/>)}
    </g>
  </>;
}

const heights = [2,4,2,0,1, 1,3,0,2,3, 0,2,5,3,1, 2,0,2,1,0, 1,2,1,0,2];
const district = heights.map((floors,i)=>{
  const row=Math.floor(i/5),col=i%5;
  return <g key={i} transform={'translate('+point(col+.5,row+.5)+')'}>
    <g className={css.block} style={{animationDelay:(col+row)*58+'ms'}}>
      <path d="M-57 0L0 -34 57 0 0 34Z" fill={floors?'#86a193':'#769362'}/>
      {floors ? <Building floors={floors}/> : [-23,0,23].map(x=>
        <g key={x} transform={'translate('+x+' '+(x===0?10:-5)+')'}>
          <path d="M0 0v-23" stroke="var(--ink)" strokeWidth="4"/>
          <ellipse cy="-26" rx="12" ry="20" fill="var(--pine)"/>
        </g>)}
    </g>
  </g>;
});

export function Dispatch() {
  const [selected,setSelected] = useState(initial);
  const [focus,setFocus] = useState('');
  const [closed,close]=useState(false);
  const {order,blocks} = planRun(selected,closed);
  let route = 'M'+point(depot.x,depot.y);
  order.forEach(({x,y},i)=>{
    const previous=order[i-1] ?? depot;
    if(closed && crossesRiver(previous.x,x)) route+='L'+point(previous.x,5)+'L'+point(x,5)+'L'+point(x,y);
    else route+='L'+point(x,previous.y)+'L'+point(x,y);
  });
  return <div className={css.dispatch}>
    <div className={css.desk}>
      <h2>City run</h2>
      <label><input type="checkbox" checked={closed} onChange={e=>close(e.target.checked)}/> Close the central crossing</label>
      <div role="group" aria-label="Delivery stops">
        {deliveries.map(({name})=>{
          const index=order.findIndex(stop=>stop.name===name);
          return <button key={name} aria-pressed={index>=0}
            onPointerEnter={()=>setFocus(name)} onPointerLeave={()=>setFocus('')}
            onFocus={()=>setFocus(name)} onBlur={()=>setFocus('')}
            onClick={()=>setSelected(index<0
            ? [...selected,name] : selected.filter(item=>item!==name))}>
            <span>{index<0?'+':index+1}</span>{name}
          </button>;
        })}
      </div>
      <div role="status">
        {blocks ? <><strong>{(blocks/10).toFixed(1)} km</strong>
          <span>{order.length} {order.length===1?'stop':'stops'}</span></> : 'Add a stop to plan a route.'}
      </div>
      <button className={css.reset} onClick={()=>setSelected(selected.length?[]:initial)}>
        {selected.length?'Clear route':'Restore route'}
      </button>
    </div>
    <svg viewBox="0 0 800 600" className={css.map} role="img"
      aria-label={['Depot',...order.map(stop=>stop.name)].join(' to ')}>
      <path d="M20 325v18l380 227 380 -227v-18" fill="#567462"/>
      <path d="M20 325L400 98 780 325 400 552Z" fill="#cbd6c7"/>
      {district}
      {closed && <path d={'M'+point(2.5,0)+'L'+point(2.5,4.6)} fill="none" stroke="var(--ink)" strokeWidth="9" strokeDasharray="10 7"/>}
      {blocks>0 && <g key={route}>
        <path d={route} stroke="var(--sheet)" strokeWidth="16" strokeLinejoin="round" fill="none"/>
        <path d={route} pathLength="1" className={css.route} stroke="var(--mark)" strokeWidth="10" strokeLinejoin="round" fill="none"/>
      </g>}
      {[depot,...order].map(({x,y,name},i)=>
        <g key={name} transform={'translate('+point(x,y)+')'}>
          <g className={css.pin} data-focus={name===focus}>
            <path d="M0 0V-44" stroke="var(--ink)" strokeWidth="5"/>
            {i===0?<rect x="-63" y="-86" width="126" height="56" fill="var(--ink)"/>:
              <circle cy="-58" r="31" fill="var(--flame)" stroke="var(--ink)" strokeWidth="3"/>}
            <text textAnchor="middle" y="-46" fontWeight="600" fontSize="36" fill={i? 'var(--ink)':'var(--sheet)'}>{i||'Depot'}</text>
          </g>
        </g>)}
      {blocks>0 && <circle key={'courier'+route} className={css.courier} r="13" stroke="var(--sheet)" strokeWidth="5"
        fill="var(--ink)" style={{offsetPath:'path("'+route+'")'}}/>}
    </svg>
  </div>;
}
