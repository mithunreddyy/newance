import { useRef } from 'react';
import { Adjust } from '@/components/Range';
import { useChoice } from '../../studio/table/session';
import { Spread, type Props } from '../Spread';
import { crossesRiver, deliveries, depot, letters, planRun, reconcile, sortMail, type Evidence } from './logic';
import css from './Studies.module.css';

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

/** Pick the stops and the shortest run is worked out again. */
export function City(props:Props) {
  const [selected,select]=useChoice('stops'), [closed,close]=useChoice('closed');
  const {order,blocks}=planRun(selected,closed);
  let route='M'+point(depot.x,depot.y);
  order.forEach(({x,y},i)=>{
    const previous=order[i-1] ?? depot;
    if(closed && crossesRiver(previous.x,x)) route+='L'+point(previous.x,5)+'L'+point(x,5)+'L'+point(x,y);
    else route+='L'+point(x,previous.y)+'L'+point(x,y);
  });
  const cover=<div className={css.city} aria-hidden="true">
    <strong>City run</strong>
    <svg viewBox="0 0 800 600">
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
          <g className={css.pin}>
            <path d="M0 0V-44" stroke="var(--ink)" strokeWidth="5"/>
            {i===0?<rect x="-63" y="-86" width="126" height="56" fill="var(--ink)"/>:
              <circle cy="-58" r="31" fill="var(--flame)" stroke="var(--ink)" strokeWidth="3"/>}
            <text textAnchor="middle" y="-46" fontWeight="600" fontSize="36" fill={i?'var(--ink)':'var(--sheet)'}>{i||'Depot'}</text>
          </g>
        </g>)}
    </svg>
  </div>;
  return <Spread {...props} cover={cover} result={blocks?(blocks/10).toFixed(1)+' km · Depot, '+order.map(stop=>stop.name).join(', '):'Add a stop to plan a route.'}>
    <div className="picks" role="group" aria-label="Delivery stops">{deliveries.map(({name})=>{
      const on=selected.includes(name);
      return <button key={name} aria-pressed={on} onClick={()=>select(on?selected.filter(item=>item!==name):[...selected,name])}>{name}</button>;
    })}</div>
    <div className="picks">
      <button aria-pressed={closed} onClick={()=>close(!closed)}>Close the bridge</button>
      <button onClick={()=>select(selected.length?[]:['Print shop','Flower market','Museum'])}>{selected.length?'Clear route':'Restore route'}</button>
    </div>
  </Spread>;
}

const sky = [
  {name:'The Kite', stars:[[88,290],[190,271],[246,192],[319,65],[461,113],[437,240],[246,192],[461,113]]},
  {name:'The Heron', stars:[[63,243],[185,99],[268,208],[372,137],[446,52],[491,78],[443,86],[381,199],[268,208],[331,279],[414,297]]},
  {name:'The Cove', stars:[[70,128],[134,223],[248,278],[394,228],[486,97],[382,138],[301,60],[190,147],[70,128]]},
];

const dust = Array.from({length:235},(_,i)=>
  <circle key={i} cx={(i*293)%920-180} cy={(i*i*11+173*i)%401-35}
    r={i%7===0?1.6:.85} opacity={.32+(i%8)*.08}/>);

/** Three imaginary constellations. On its own page you can also swipe the sky. */
export function Atlas(props:Props) {
  const [index,turn]=useChoice('sky'), [charted,mark]=useChoice('charted');
  const start=useRef<number|null>(null);
  const {name,stars}=sky[index], found=charted.includes(name);
  const cover=<div className={css.atlas} aria-hidden="true" data-swipe={props.detail}
    onPointerDown={props.detail?e=>{start.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);}:undefined}
    onPointerCancel={()=>{start.current=null;}}
    onPointerUp={e=>{
      if(start.current!==null && Math.abs(e.clientX-start.current)>32) turn((index+(e.clientX<start.current?1:-1)+sky.length)%sky.length);
      start.current=null;
    }}>
    <svg className={css.hills} viewBox="0 0 1200 265" preserveAspectRatio="none">
      <path fill="#436474" d="M-150 165L52 72 197 134 389 23 453 75 516 54 663 145 854 65 928 108 1014 20 1370 137V280H-150Z" style={{transform:'translateX('+(-index*60)+'px)'}}/>
      <path fill="#294553" d="M-300 131L-18 25 240 145 410 107 566 180 772 61 930 149 1213 60 1470 160V300H-300Z" style={{transform:'translateX('+(-index*110)+'px)'}}/>
      <path fill="#0a151d" d="M0 117L228 188 427 149 731 206 1067 122 1200 148V270H0Z"/>
    </svg>
    <svg className={css.chart} viewBox="0 0 560 340" fill="currentColor">
      <g className={css.dust} style={{transform:'translateX('+(-index*70)+'px)'}}>{dust}</g>
      <g fill="none" stroke="currentColor" opacity=".25">
        {[104,150,196,242,288].map(r=><circle key={r} cx="280" cy="174" r={r}/>)}
        {Array.from({length:72},(_,i)=><path key={i} transform={'rotate('+i*5+' 280 174)'} d={'M280 -22v'+(i%3?5:12)}/>)}
      </g>
      <g key={name}>
        <polyline className={css.trace} points={stars.join(' ')} stroke="var(--sheet)" fill="none" strokeWidth="2.5" pathLength="1"/>
        {stars.map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}>
          <path className={css.star} style={{animationDelay:i*58+'ms'}} fill={i?'currentColor':'var(--flame)'}
            d="M0 -16Q1 -1 15 0Q1 1 0 16Q-1 1 -15 0Q-1 -1 0 -16"/>
        </g>)}
      </g>
    </svg>
    <strong>Atlas</strong><b>{name}{found && ' ✓'}</b>
  </div>;
  return <Spread {...props} cover={cover} result={charted.length===3?'Atlas complete. All three recorded.':name+' · '+charted.length+' of 3 recorded'}>
    <div className="picks" role="group" aria-label="Constellation">{sky.map((one,i)=>
      <button key={one.name} aria-pressed={i===index} onClick={()=>turn(i)}>{one.name}</button>)}
    </div>
    <div className="picks"><button aria-pressed={found} onClick={()=>mark(found?charted.filter(x=>x!==name):[...charted,name])}>Record {name}</button></div>
  </Spread>;
}

const proof:[Evidence,string][]=[['verified','Approved guide'],['missing','Remove the guide'],['conflict','Add a second copy']];
/** The guide answers what it can. Anything else goes in the printer's tray. */
export function Post(props:Props) {
  const [index,open]=useChoice('letter'), [evidence,check]=useChoice('evidence'), [review,hold]=useChoice('tray');
  const {match,question,subject}=sortMail(letters,evidence)[index], guide=sortMail(letters)[index].match;
  const reason=!guide?'The guide has no rush policy. The printer needs to confirm capacity.':
    evidence==='missing'?'No approved source. Ask the printer before answering.':
    'The two copies disagree. Ask the printer which one is current.';
  const cover=<div className={css.post} aria-hidden="true">
    <strong>First post</strong>
    <div className={css.envelope} data-review={review}>
      <i className={css.flap}/>
      <div className={css.paper} key={index+evidence}>
        <div><span>Letter 0{index+1}</span><span>{match?'Draft':'No match'}</span></div>
        <b>{question}</b>
        <p>{match?.reply??reason}</p>
        <em>{match?.source??(review?'In the printer’s tray':'Needs a person')}</em>
      </div>
      <i className={css.fold}/>
      <small data-held={!match}>{match?'Draft ready':review?'Held':'Stop here'}</small>
    </div>
  </div>;
  return <Spread {...props} cover={cover} result={match?'Draft ready from the '+match.source+'.':review?subject+' is in the printer’s tray.':'Needs a person. '+reason}>
    <div className="picks" role="group" aria-label="Letters">{letters.map((letter,i)=>
      <button key={letter.subject} aria-pressed={i===index} onClick={()=>{open(i);hold(false);check('verified');}}>{letter.subject}</button>)}
    </div>
    {guide && <div className="picks" role="group" aria-label="Evidence">{proof.map(([key,label])=>
      <button key={key} aria-pressed={key===evidence} onClick={()=>{check(key);hold(false);}}>{label}</button>)}
    </div>}
    {!match && <div className="picks"><button aria-pressed={review} onClick={()=>hold(!review)}>Put it in the printer’s tray</button></div>}
  </Spread>;
}

function Scale({ paid }: {paid:number}) {
  const angle = (paid-90)*.53;
  return <svg className={css.scale} viewBox="0 0 760 540" aria-hidden="true">
    <path d="M210 126A218 218 0 0 1 550 126" stroke="currentColor" strokeWidth="2" fill="none"/>
    {Array.from({length:61},(_,i)=><path key={i} d={'M380 48v'+(i%5?10:25)} stroke="currentColor"
      strokeWidth={i%5?1.5:3} transform={'rotate('+((i-30)*1.65)+' 380 266)'}/>)}
    <path d="M258 490H502V510H258ZM372 251H388L421 490H339Z" fill="var(--pine)"/>
    <g className={css.arm} style={{transform:'rotate('+angle+'deg)'}}>
      <path d="M122 257H638V275H122Z" fill="currentColor"/>
      <path className={css.needle} d="M373 258L380 31 387 258Z" fill="var(--mark)"
        style={{transform:'rotate('+angle*1.65+'deg)'}}/>
      {[90,paid].map((amount,i)=><g key={i} transform={'translate('+(i?638:122)+' 266)'}>
        <g className={css.pan} style={{transform:'rotate('+(-angle)+'deg)'}}>
          <g transform="translate(0 67)">
          <path d="M-117 121H117L91 140H-91Z" fill="currentColor"/>
          <path d="M-109 122H109V-10H-109Z" fill={i && paid!==90?'var(--flame)':'var(--sheet)'}/>
          <path d="M-109 29H109" stroke="currentColor" strokeDasharray="5 4"/>
          <text y="19" fontSize="29">{i?'Paid':'Due'}</text>
          <text y="105" fontWeight="600" fontSize="82" letterSpacing="-3">${amount}</text>
          <path stroke="currentColor" strokeWidth="4" fill="none" d="M-116 121V-17L0 -67 116 -17V121"/>
          </g>
          <circle r="10" fill="currentColor"/>
        </g>
      </g>)}
    </g>
    <circle cx="380" cy="266" r="34" fill="var(--ink)"/>
    <circle cx="380" cy="266" r="13" fill="var(--honey)"/>
  </svg>;
}

/** Four payments. The ones that match clear themselves and the odd one waits. */
export function Balance(props:Props) {
  const [paid,pay]=useChoice('paid'), [held,hold]=useChoice('held');
  const orders=reconcile([90,90,paid,90]), matched=orders.filter(order=>order.balance===0).length, odd=orders[2];
  const set=(amount:number)=>{hold(false);pay(amount);};
  const cover=<div className={css.balance} aria-hidden="true">
    <strong>On balance</strong>
    <Scale paid={paid}/>
    <ul>{orders.map(({id,status,balance})=><li key={id} data-review={balance!==0}><span>{id}</span><span>{status}</span></li>)}</ul>
  </div>;
  return <Spread {...props} cover={cover} result={matched===4?'All clear. 4 of 4 matched.':
    held?'1047 is held. '+(paid<90?'Collect':'Return')+' $'+Math.abs(paid-90)+' before closing.':matched+' of 4 matched. Order 1047 was paid '+odd.status+'.'}>
    <Adjust label="Payment for order 1047" min={60} max={100} value={paid} display={'$'+paid} onValue={set}/>
    <div className="picks">
      {paid===90?<button onClick={()=>set(78)}>Pay $78 again</button>:<>
        <button onClick={()=>set(90)}>Pay exactly $90</button>
        <button aria-pressed={held} onClick={()=>hold(!held)}>{paid<90?'Hold for collection':'Hold for a refund'}</button></>}
    </div>
  </Spread>;
}
