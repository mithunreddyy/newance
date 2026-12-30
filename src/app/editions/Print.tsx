import { blades, shapes } from '../studio/lab/identity';
import { type Print as Impression } from './model';
import css from './edition.module.css';

const terrain=['#b4c1aa','#8b9e87','#577961','#395e4d','#21392f'];
function Fell({walk}:{walk:number}) {
  return <>
    <circle cx={420-90*walk} cy="313" r="94" fill="var(--flame)"/>
    {terrain.map((fill,j)=>{
      const y=392+j*82;
      return <path key={fill} fill={fill} d={`M-260 ${y} L-60 ${y-70} 45 ${y-30} 135 ${y-106+j*14} 201 ${y-72} 272 ${y-110+j*23-walk*25} 345 ${y-45} 417 ${y-70} 543 ${y-128+j*16} 705 ${y-23} 900 ${y-80}V1200H-260Z`}/>;
    })}
    {Array.from({length:46},(_,j)=><path key={j} transform={'translate(0 '+j*13+')'} d="M-260 414Q115 302 232 413T480 413T900 401" fill="none" stroke="var(--sheet)" strokeWidth="2" opacity=".43"/>)}
    <path d="M112 1200C540 733 16 748 353 599S161 533 372 446Q483 420 347 354" stroke="var(--sheet)" strokeWidth="9" fill="none"/>
    <circle cx="347" cy="354" r="13" fill="var(--sheet)"/>
  </>;
}

function Umbra({frame}:{frame:number}) {
  return <>
    <g fill="var(--sheet)" opacity={.28+.72*Math.max(0,1-Math.abs(frame-60)/24)}>
      {Array.from({length:112},(_,i)=><circle key={i} cx={(i*283)%790-90} cy={(i*i*113)%850} r={1+i%4}/>)}
    </g>
    {Array.from({length:15},(_,i)=><circle key={i} cx="300" cy="466" r={208+i*13} stroke="var(--sheet)" opacity=".35" fill="none"/>)}
    <circle cx="300" cy="466" r="198" fill="#efb46d"/>
    <circle cx={300+(frame-60)*4} cy="466" r="188" fill="#18232a"/>
  </>;
}

function Zest({flavor}:{flavor:number}) {
  return <>{Array.from({length:6},(_,i)=>{
    const kind=(flavor+i)%3;
    return <g key={i} transform={`translate(${i%2?473:122} ${352+Math.floor(i/2)*265}) rotate(${i*63})`} fill={['var(--pine)','var(--flame)','var(--sheet)'][kind]}>
      {kind===0?<><circle r="159"/>{Array.from({length:8},(_,j)=><path key={j} transform={'rotate('+j*45+')'} d="M0 -12L-35 -125Q0 -139 35 -125Z" fill="var(--paper)"/>)}</>:
        kind===1?<><ellipse rx="145" ry="167"/><ellipse rx="57" ry="98" fill="var(--paper)"/></>:
        [[-68,-59],[68,-59],[0,60]].map(([cx,cy])=><circle key={cx} cx={cx} cy={cy} r="87"/>)}
    </g>;
  })}</>;
}

export function Print({value}:{value:Impression}) {
  const {plate,angle,variant,finish}=value;
  const title=value.title.trim()||'Untitled';
  const {line,identity,offset=0,spacing=-2,depth,coverage=100,paper=0}=finish??{};
  const paperColor=identity?.paper??['','#d9cdbd','#21392f'][paper];
  const ink=identity?.ink??(paper===2?'#fdfcf6':paper===1?'#18211d':undefined);
  const accent=identity?.spot??'#ee6038';
  const size=Math.min(164,520/Array.from(title).reduce((w,c)=>w+(/[WM@]|[^\x00-\xff]/.test(c)?1:.68),0));
  const lettering={x:300,y:46+size*.72,fontSize:size,fontWeight:600,letterSpacing:spacing*.45,
    textLength:Math.max(32,Math.min(535,Array.from(title).length*(size*.58+spacing*.45))),lengthAdjust:'spacingAndGlyphs'};
  return <span className={css.print} data-plate={plate} data-mono={value.mono} style={{backgroundColor:paperColor,color:ink}} aria-hidden="true">
    <svg viewBox="0 0 600 850" preserveAspectRatio="xMidYMid slice">
      <g opacity={coverage/100} transform={'rotate('+angle+' 300 425)'}>
        {plate==='fell'?<Fell walk={variant}/>:plate==='umbra'?<Umbra frame={variant}/>:<Zest flavor={variant}/>}
      </g>
      <g textAnchor="middle">
        {depth && <text {...lettering} transform="translate(2 3)" fill="#fff" opacity=".55">{title}</text>}
        {!!offset && <text {...lettering} fill={accent} transform={'translate('+offset+' '+(-offset)+')'}>{title}</text>}
        <text {...lettering} fill="currentColor">{title}</text>
      </g>
      {identity && <g transform="translate(498 744) scale(.76)">
        <circle r="102" fill={identity.paper}/>
        {blades(identity).map((transform,i)=><path key={i} fill={i?identity.ink:identity.spot} d={shapes[identity.shape]} transform={transform}/>)}
      </g>}
      {line && <g transform="translate(28 708)">
        <rect width="214" height="112" fill="#fdfcf6"/>
        <svg x="15" y="12" width="184" height="88" viewBox={[-4,-4,line.w+8,line.h+8].join(' ')}>
          <path d={line.d} fill="none" stroke="#18211d" strokeWidth={Math.max(line.w,line.h)/27} strokeLinecap="round"/>
        </svg>
      </g>}
    </svg>
  </span>;
}
