'use client';

import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';

import css from './Showcase.module.css';

export const Restore = createContext(()=>{});

export function Exhibit({name,niche,children}: {
  name:string; niche:string; children:ReactNode;
}) {
  const reset=useContext(Restore);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = box.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.setAttribute('data-entered','');
      observer.disconnect();
    });
    observer.observe(el);
    return () => observer.disconnect();
  },[]);
  return <section ref={box} id="featured" className={css.show} data-project={name} aria-labelledby="featured-title">
    <div className={css.caption}>
      <h2 tabIndex={-1} id="featured-title">{name} <span>/ {niche} · Fictional project</span></h2>
      <button className={css.reset} onClick={reset}>Reset example</button>
    </div>
    {children}
  </section>;
}

export function Showcase({name,niche,description,art,children,result}:{
  name:string; niche:string; description:string; art:ReactNode; children:ReactNode; result:string;
}) {
  return <Exhibit name={name} niche={niche}>
    <div className={css.work}>
      <div className={css.preview}>{art}</div>
      <div className={css.controls}>
        <p>{description}</p>
        {children}
        {result && <p role="status">{result}</p>}
      </div>
    </div>
  </Exhibit>;
}

export function download(name:string,content:string,type:string) {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([content],{type}));
  link.download=name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
