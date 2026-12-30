'use client';

import { useChoice, useStudio } from '../studio/table/session';
import { fresh, type Plate, type Finish } from './model';

export function useFinish(): Finish {
  const { line }=useStudio();
  const [paper]=useChoice('paper'), [spacing]=useChoice('spacing'), [offset]=useChoice('offset');
  const [coverage]=useChoice('coverage'), [depth]=useChoice('depth');
  const [design]=useChoice('design'), [stamp]=useChoice('stamp');
  return {paper,spacing,offset,coverage,depth,line,identity:stamp?design:null};
}

export function useEdition(plate:Plate) {
  const {editions}=useStudio();
  const [walk]=useChoice('walk'), [frame]=useChoice('frame'), [flavor]=useChoice('flavor'), [mono]=useChoice('mono');
  return {...(editions[plate]??fresh(plate)),finish:useFinish(),
    variant:{fell:walk,umbra:frame,zest:flavor}[plate],mono:plate==='zest'&&mono};
}

export function Materials() {
  const [paper,stock]=useChoice('paper'), [spacing,track]=useChoice('spacing'), [offset,shift]=useChoice('offset');
  const [coverage,ink]=useChoice('coverage'), [depth,emboss]=useChoice('depth'), [stamp,apply]=useChoice('stamp');
  return <details>
    <summary>Paper, ink and registration</summary>
    <div className="picks">{['Bone','Sand','Pine'].map((name,i)=>
      <button key={name} aria-pressed={paper===i} onClick={()=>stock(i)}>{name}</button>)}</div>
    <label>Registration · {offset}<input type="range" min="-30" max="30" value={offset} onChange={e=>shift(+e.target.value)}/></label>
    <label>Letter spacing · {spacing}<input type="range" min="-10" max="24" value={spacing} onChange={e=>track(+e.target.value)}/></label>
    <label>Ink · {coverage}%<input type="range" min="40" max="100" value={coverage} onChange={e=>ink(+e.target.value)}/></label>
    <div className="picks">
      <button aria-pressed={depth} onClick={()=>emboss(!depth)}>Emboss</button>
      <button aria-pressed={stamp} onClick={()=>apply(!stamp)}>Use studio mark and palette</button>
      <button onClick={()=>{stock(0);shift(0);track(-2);ink(100);emboss(true);apply(false)}}>Reset press</button>
    </div>
  </details>;
}
