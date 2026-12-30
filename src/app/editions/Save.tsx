'use client';

import { useState, type RefObject } from 'react';

export function artworkFile(source:SVGSVGElement) {
    const style=getComputedStyle(source.parentElement!);
    const copy=source.cloneNode(true) as SVGSVGElement;
    copy.setAttribute('width','1200');
    copy.setAttribute('height','1700');
    copy.style.background=style.backgroundColor;
    copy.style.color=style.color;
    copy.style.fontFamily=style.fontFamily+', sans-serif';
    for(const key of ['--paper','--flame','--pine','--sheet','--ink','--bone']) {
      const color=style.getPropertyValue(key);
      if(color) copy.style.setProperty(key,color);
    }
    const blob=new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'});
    return blob;
}

export function Save({proof}:{proof:RefObject<HTMLDivElement|null>}) {
  const [message,say]=useState('');
  function save() {
    const source=proof.current?.querySelector('svg');
    if(!source) return;
    const blob=artworkFile(source);
    const link=document.createElement('a');
    link.download='Newance edition.svg';
    link.href=URL.createObjectURL(blob);
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    say('SVG download started.');
  }
  return <><button className="btn" onClick={save}>Save artwork</button><span className="sr" role="status">{message}</span></>;
}
