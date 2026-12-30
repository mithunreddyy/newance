import { useState } from 'react';
import { reconcile, seats } from './logic';
import css from './machines.module.css';

function Projection({ seat }: { seat: string }) {
  const side = seat ? Number(seat[1]) - 2.5 : 0;
  const row = seat ? 'ABC'.indexOf(seat[0]) : 1;
  return <div className={css.screen} aria-hidden="true">
    <svg viewBox="0 0 900 300" preserveAspectRatio="xMidYMid slice">
      <rect width="900" height="300" fill="#edd6af"/>
      <circle className={css.sun} cx="650" cy="131" r="99" fill="var(--flame)"/>
      <g stroke="#edd6af" strokeWidth="3">
        {[100,111,124,139,157,176].map(y=><path key={y} d={'M546 '+y+'h212'}/>)}
      </g>
      <g style={{transform:'translateX('+(-side*19)+'px)'}}>
        <path fill="#be8364" d="M-80 126L88 161 213 123 310 152 419 103 469 126 498 117 624 178 830 80 980 122V310H-80Z"/>
        <path fill="#815449" d="M-80 133L49 102 176 160 240 139 408 198 505 168 580 190 723 146 769 154 980 65V312H-80Z"/>
        <path fill="#51453e" d="M-80 96L81 135 153 172 262 184 385 215 640 196 740 172 980 162V310H-80Z"/>
        <path fill="#e4ac7f" d="M418 211H694Q481 222 573 228T772 300H250Q226 269 497 244T418 211"/>
        <path fill="#ffdfaa" d="M538 214h51l-30 4h-41ZM485 228h63l27 5h-56ZM459 251h95l-56 5h-77Z"/>
      </g>
      <g style={{transform:'translate('+(-side*61)+'px,'+((row-1)*22)+'px)'}}>
        <path fill="#192e2a" d="M-160 141L68 185 153 213 338 242 429 252 239 284 210 342H-160ZM1050 129L786 187 711 221 602 232 782 276 820 342H1050Z"/>
        {Array.from({length:36},(_,i)=>{
          const x = i<18 ? i*22-120 : 1040-(i-18)*21;
          const y = 163+(i%18)*5.2;
          const h = 18+((i*31)%53);
          return <path key={i} fill="#192e2a" d={'M'+x+' '+y+'l-13 0 13 -'+h+' 13 '+h+'Z'}/>;
        })}
      </g>
    </svg>
    <span>Afterglow</span>
  </div>;
}

export function Cinema() {
  const [race,setRace]=useState(false);
  const [taken,hold]=useState('');
  const [seat,setSeat] = useState('');
  return <div className={css.cinema}>
    <div className={css.auditorium}>
      <Projection seat={seat}/>
      <div className={css.rows} role="group" aria-label="Choose a cinema seat">
        {seats.map(id=><button key={id} disabled={id==='B3'||taken===id} aria-pressed={seat===id}
          aria-label={id==='B3'||taken===id?id+' taken':(id===seat?'Release ':'Book ')+id}
          onClick={()=>{
            if(race&&id!==seat){hold(id);setRace(false);}
            else setSeat(id===seat?'':id);
          }}>
          <span>{id}</span>
        </button>)}
      </div>
    </div>
    <div className={css.booth}>
      <h2>{seat?'Your seat':'Pick a seat'}</h2>
      <p>{seat?'Pick another or tap '+seat+' to release it.':'B3 is taken. Choose any open seat.'}</p>
      <label className={css.race}><input type="checkbox" checked={race} onChange={e=>{hold('');setRace(e.target.checked)}}/> Another buyer gets the next pick</label>
      {taken && <button className={css.release} onClick={()=>hold('')}>Release {taken} for both buyers</button>}
      <div className={css.slot} role="status">
        {taken && <p>{taken} just sold. {seat?'You still have '+seat+'.':'Pick an open seat.'}</p>}
        <div key={seat} className={css.ticket} data-issued={!!seat}>
          <span>Afterglow <span>19:30</span></span>
          <strong>{seat||'Open'}</strong>
          <span>{seat?seat+' booked':'Awaiting selection'}</span>
          <svg viewBox="0 0 240 42" aria-hidden="true">
            {Array.from({length:48},(_,n)=><rect key={n} x={5*n} width={1+(n*(seats.indexOf(seat)+2)+Math.floor(n/3))%4} height="42"/>)}
          </svg>
        </div>
      </div>
    </div>
  </div>;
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

export function Balance() {
  const [paid,setPaid] = useState(78);
  const [review,resolve]=useState(false);
  const orders = reconcile([90,90,paid,90]);
  const matched = orders.filter(order=>order.balance===0).length;
  return <div className={css.balance}>
    <div className={css.weigh}>
      <Scale paid={paid}/>
      <label>Order 1047 <span>Paid ${paid}</span>
        <input type="range" min="60" max="100" value={paid} aria-label="Payment for order 1047"
          aria-valuetext={'$'+paid} onChange={e=>{resolve(false);setPaid(e.target.valueAsNumber)}}/>
      </label>
      <div className={css.actions}>
        <button disabled={paid===78} onClick={()=>{resolve(false);setPaid(78)}}>Restore $78</button>
        <button disabled={paid===90} onClick={()=>{resolve(false);setPaid(90)}}>Pay exactly $90</button>
      </div>
    </div>
    <div className={css.ledger}>
      <h2>On balance</h2>
      <div role="status">
        <p>{matched} of 4 matched</p>
        <ul>{orders.map(({id,status,balance})=>
          <li key={id} data-review={balance!==0}><span>{id}</span><span>{status}</span></li>)}</ul>
        <strong key={matched}>{review?'Held for review':matched===4?'All clear':'Review 1047'}</strong>
        {paid!==90 && <button className={css.release} aria-pressed={review} onClick={()=>resolve(!review)}>
          {review?'Undo review decision':paid<90?'Flag for collection':'Flag for a refund'}
        </button>}
        {review && <p>1047 · {paid<90?'Collect':'Return'} ${Math.abs(paid-90)} before closing.</p>}
      </div>
    </div>
  </div>;
}
