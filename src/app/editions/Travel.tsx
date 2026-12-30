'use client';

import { useEffect } from 'react';

let departure: DOMRect | undefined;
export function liftPrint(element?:HTMLElement|null) {
  departure=undefined;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const source=element instanceof HTMLElement?element:document.querySelector('[data-slot="0"] [data-plate], [data-arrival], [data-flight] [data-plate]');
  const box=source?.getBoundingClientRect();
  if(box && box.bottom>0 && box.top<innerHeight) departure=box;
}

// The destination owns the animation. Its final size is measured after fragment scrolling.
export function Arrival() {
  useEffect(()=>{
    const from=departure;
    if(!from) return;
    let id=requestAnimationFrame(()=>{
      id=requestAnimationFrame(()=>{
        departure=undefined;
        if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
        const target=document.querySelector<HTMLElement>('#folder [data-plate]') ?? document.querySelector<HTMLElement>('[data-arrival], [data-flight] [data-plate]');
        const to=target?.getBoundingClientRect();
        if(!target || !to?.width || to.bottom<0 || to.top>innerHeight) return;
        const dx=from.left-to.left+(from.width-to.width)/2;
        const dy=from.top-to.top+(from.height-to.height)/2;
        target.animate([
          {transform:'translate('+dx+'px,'+dy+'px) rotate(-6deg) scale('+from.width/to.width+')'},
          {transform:'translate(0,0) rotate(0) scale(1)'}
        ],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
      });
    });
    return ()=>cancelAnimationFrame(id);
  },[]);
  return null;
}
