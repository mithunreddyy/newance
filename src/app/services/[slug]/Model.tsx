'use client';

import {useEffect,useRef,useState,type ReactNode} from 'react';
import {renderer} from './render';
import type {Mesh} from './mesh';
import css from './Showcase.module.css';

export type Sculpture={build:(progress:number)=>Mesh; duration?:number; motionKey?:string};

export function Model({build,duration=0,motionKey,children}:Sculpture & {children:ReactNode}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const [proof,show]=useState(false);
  const [ready,setReady]=useState(false);
  const view=useRef<{update:(scene:Sculpture)=>void;turn:(delta?:number)=>void}>(null);
  const drag=useRef<number|null>(null);

  useEffect(()=>{
    const el=canvas.current!;
    let gpu:ReturnType<typeof renderer>;
    let scene:Sculpture,model:Mesh|undefined;
    let angle=.34,target=angle,frame=0,start=0,visible=false,playing=false;
    let lastPaint=0;
    const calm=matchMedia('(prefers-reduced-motion: reduce)');
    function draw(now:number) {
      frame=0;
      if(!visible || !gpu || !scene)return;
      const duration=calm.matches?0:scene.duration??0;
      if(!start)start=now;
      const progress=duration?Math.min(1,(now-start)/duration):1;
      if(playing && model && progress<1 && now-lastPaint<30){schedule();return}
      lastPaint=now;
      if(!model || playing) {
        model=scene.build(progress);
        gpu.upload(model);
        playing=progress<1;
      }
      angle+=calm.matches?target-angle:(target-angle)*.22;
      if(Math.abs(angle-target)<.001)angle=target;
      gpu.draw(model,angle);
      if(progress<1 || angle!==target)schedule();
    }
    function schedule(){if(visible && !frame)frame=requestAnimationFrame(draw)}
    function resize(){
      const width=Math.min(1200,Math.round(el.clientWidth*Math.min(2,devicePixelRatio)));
      if(width && el.width!==width){el.width=width;el.height=Math.round(width/1.12);schedule()}
    }
    view.current={
      update(next){
        if(next.motionKey===undefined || next.motionKey!==scene?.motionKey)start=0;
        scene=next;model=undefined;schedule();
      },
      turn(delta){target+=delta??Math.atan2(Math.sin(.34-target),Math.cos(.34-target));schedule()}
    };
    function init(){
      gpu=renderer(el);
      model=undefined;
      setReady(!!gpu);resize();schedule();
    }
    function lost(e:Event){e.preventDefault();gpu=undefined;setReady(false)}
    el.addEventListener('webglcontextlost',lost);
    el.addEventListener('webglcontextrestored',init);
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible && !gpu)init();
      schedule();
    });
    observer.observe(el);
    const size=new ResizeObserver(resize);
    size.observe(el);
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();size.disconnect();
      el.removeEventListener('webglcontextlost',lost);
      el.removeEventListener('webglcontextrestored',init);
      gpu?.dispose();
    };
  },[]);
  useEffect(()=>{view.current?.update({build,duration,motionKey})},[build,duration,motionKey]);

  return <div className={css.visual}>
    <div className={css.lens} aria-hidden="true">
      <div className={css.model} hidden={ready&&!proof}>{children}</div>
      <canvas ref={canvas} className={css.canvas} hidden={proof} style={{opacity:ready?1:0,pointerEvents:ready?'auto':'none'}}
        onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
        onLostPointerCapture={()=>{drag.current=null}}
        onPointerMove={e=>{
          if(drag.current===null || !e.currentTarget.hasPointerCapture(e.pointerId))return;
          view.current?.turn((drag.current-e.clientX)*Math.PI/e.currentTarget.clientWidth);
          drag.current=e.clientX;
        }}/>
    </div>
    {ready && <div className={css.turn}>
      {!proof && <>
        <button onClick={()=>view.current?.turn(Math.PI/2)}>Rotate 90°</button>
        <button onClick={()=>view.current?.turn()}>Reset view</button>
      </>}
      <button onClick={()=>show(!proof)}>{proof?'View 3D model':'View flat proof'}</button>
    </div>}
  </div>;
}
