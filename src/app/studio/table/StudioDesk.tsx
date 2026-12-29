'use client';

import { memo, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { services } from '@/data/services';
import { Adjust } from '@/components/Range';
import { Proof, titles } from './Proof';
import { inks } from './project';
import { useStudio } from './session';
import { camera, clamp, confine, elevations, layout, type Pose } from './desk';
import css from './StudioDesk.module.css';

// Bounds of the printed area on each 600 × 420 proof, then width and depth in desk units.
const shapes: Record<string, number[]> = {
  'brand-identity': [91,12,420,392,.65,.3],
  'mobile-app': [153,0,294,420,.45,.04],
  animation: [0,36,600,348,.9,.005],
  'design-engineering': [0,80,600,260,.88,.018],
  'pitch-deck': [0,0,600,420,.84,.05],
  'web-app': [50,0,500,420,.74,.012],
  automations: [50,0,500,420,.75,.007],
};
function dimensions(slug: string, unit: number) {
  const [x,y,w,h,size,depth] = shapes[slug] ?? [0,0,600,420,.84,.013];
  return { width: unit*size, height: unit*size*h/w, depth: Math.max(1,unit*depth),
    crop: { width: 600/w*100+'%', left: -x/w*100+'%', top: -y/h*100+'%' } };
}

const Art = memo(Proof);
function Solid({ slug, size }: { slug: string; size: ReturnType<typeof dimensions> }) {
  return <>
    <span className={css.back} />
    <span className={css.front} /><span className={css.left} /><span className={css.right} /><span className={css.rear} />
    <span className={css.art}><span style={size.crop}><Art slug={slug} /></span></span>
  </>;
}

type Drag = { id: number; i: number; x: number; y: number; pose: Pose; moved: boolean;
  origin: { x: number; y: number }; cx: number; cy: number; rotate: boolean };

export function StudioDesk({ editing, open }: { editing: boolean; open: (slug: string) => void }) {
  const { job } = useStudio();
  const [angle, turn] = useState(0);
  const [overhead, lookDown] = useState(false);
  const [poses, arrange] = useState<Record<number,Pose>>({});
  const [active, select] = useState(0);
  const [held, lift] = useState(-1);
  const [order, stack] = useState<number[]>([]);
  const surface = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const pan = useRef<{ x: number; angle: number } | null>(null);
  const [bounds, measure] = useState({ width: 1100, height: 600 });
  useLayoutEffect(() => {
    const el = surface.current;
    if (!el) return;
    const resize = () => {
      const width = el.clientWidth, height = el.clientHeight;
      measure(prev => prev.width === width && prev.height === height ? prev : { width, height });
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [editing]);
  // Settle all twelve pieces at the measured size before enabling deliberate moves.
  useLayoutEffect(() => {
    const el = surface.current;
    if (!el) return;
    el.removeAttribute('data-ready');
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => el.setAttribute('data-ready', ''));
    });
    return () => cancelAnimationFrame(frame);
  }, [bounds, editing]);
  if (editing) return null;
  const view = camera(bounds.width,bounds.height,angle,overhead);
  const items = services.map(({ slug }, i) => {
    const size = dimensions(slug,view.size);
    const pose = confine(poses[i] ?? layout(i,view.columns),size.width,size.height,view);
    return { slug, size, pose };
  });
  const levels = elevations(items,order,view);
  function move(i: number, pose: Pose) {
    const { width, height } = items[i].size;
    arrange(prev => ({ ...prev, [i]: confine(pose,width,height,view) }));
  }
  function pick(i: number) {
    select(i);
    stack(prev => [...prev.filter(n => n !== i),i]);
  }
  function start(e: PointerEvent, i: number) {
    if (!e.isPrimary || e.button !== 0 || drag.current) return;
    const rect = surface.current!.getBoundingClientRect();
    const cx = rect.x+rect.width/2, cy = rect.y+rect.height/2;
    drag.current = { id: e.pointerId, i, x: e.clientX, y: e.clientY, cx, cy, moved: false,
      origin: view.project(e.clientX-cx,e.clientY-cy), pose: items[i].pose, rotate: e.shiftKey };
    e.currentTarget.setPointerCapture(e.pointerId);
    pick(i);
    lift(i);
  }
  function slide(e: PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX-d.x, dy = e.clientY-d.y;
    if (!d.moved && Math.hypot(dx,dy)<5) return;
    d.moved = true;
    const p = view.project(e.clientX-d.cx,e.clientY-d.cy);
    move(d.i, d.rotate ? { ...d.pose, angle: d.pose.angle+dx*.7 } :
      { ...d.pose, x: d.pose.x+p.x-d.origin.x, y: d.pose.y+p.y-d.origin.y });
  }
  function finish(e: PointerEvent, cancel = false) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    lift(-1);
    if (cancel) move(d.i,d.pose);
    else if (!d.moved && !d.rotate) open(items[d.i].slug);
  }
  function reset() {
    arrange({}); stack([]); select(0); turn(0); lookDown(false); lift(-1); drag.current = null;
  }
  return <div className={css.studio}>
    <div className={css.view} ref={surface}
      onPointerDown={e => {
        if (e.target !== e.currentTarget || !e.isPrimary || e.button !== 0) return;
        pan.current = { x: e.clientX, angle };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e => {
        if (!pan.current || !e.isPrimary) return;
        const delta = (e.clientX-pan.current.x)*90/bounds.width;
        turn(clamp(pan.current.angle+Math.round(delta),-30,30));
      }}
      onLostPointerCapture={() => { pan.current = null; }}
      style={{ perspective: view.distance, '--tape': inks[job.ink] } as CSSProperties}>
      <div className={css.plane} style={{ width: view.width, height: view.height,
        transform: 'rotateX('+view.tilt+'deg) rotateZ('+angle+'deg)' }}>
        <div className={css.mat} />
        {items.map(({slug,pose,size},i) => {
          const up = held === i;
          const level = levels[i];
          return <button key={slug} type="button" aria-label={'Inspect ' + titles[i]} data-piece={slug}
            data-held={up} data-selected={active === i} aria-describedby="desk-help" style={{
              width: size.width, height: size.height, '--depth': size.depth+'px',
              '--up': (up ? view.size*.17 : 0)+'px', '--level': level+'px',
              '--spin': pose.angle+'deg', '--heading': (pose.angle+angle)+'deg',
              transform: 'translate3d('+(pose.x*view.width-size.width/2)+'px,'+(pose.y*view.height-size.height/2)+'px,0) rotateZ(var(--spin))',
            } as CSSProperties}
            onFocus={() => select(i)}
            onPointerDown={e => start(e,i)} onPointerMove={slide} onPointerUp={e => finish(e)}
            onPointerCancel={e => finish(e,true)} onLostPointerCapture={e => finish(e,true)}
            onClick={e => { if (e.detail === 0) open(slug); }}
            onKeyDown={e => {
              if (e.altKey || e.ctrlKey || e.metaKey) return;
              const amount = e.shiftKey ? 24 : 6;
              const next = { ...pose };
              switch (e.key.toLowerCase()) {
                case 'arrowleft': next.x -= amount/view.width; break;
                case 'arrowright': next.x += amount/view.width; break;
                case 'arrowup': next.y -= amount/view.height; break;
                case 'arrowdown': next.y += amount/view.height; break;
                case 'r': next.angle += e.shiftKey ? -15 : 15; break;
                case 'home': Object.assign(next,layout(i,view.columns)); break;
                default: return;
              }
              e.preventDefault(); pick(i); move(i,next);
            }}>
            <span className={css.shadow} />
            <span className={css.solid}><Solid slug={slug} size={size} /></span>
          </button>;
        })}
      </div>
    </div>
    <div className={css.camera}>
      <div>
        <Adjust label="Turn the table" decrease="Turn left" increase="Turn right" value={angle} min={-30} max={30} display={angle + '°'} onValue={turn} />
      </div>
      <div className={css.selection}>
        <span role="status">{titles[active]} · {Math.round(items[active].pose.angle)%360}°</span>
        <div>{[-15,15].map(step => <button key={step} onClick={() => {
          const p = items[active].pose; pick(active); move(active,{ ...p, angle: p.angle+step });
        }}>{step < 0 ? 'Rotate left' : 'Rotate right'}</button>)}
        <button onClick={() => open(items[active].slug)}>Inspect</button></div>
      </div>
      <div className={css.options}>
        <button type="button" onClick={() => lookDown(!overhead)}>{overhead ? 'View at an angle' : 'View from above'}</button>
        <button type="button" onClick={reset}>Reset layout</button>
      </div>
    </div>
  </div>;
}

export function Inspect({ slug }: { slug: string }) {
  const { job } = useStudio();
  const [pitch, tilt] = useState(23), [yaw, rotate] = useState(-26);
  const drag = useRef<{ x: number; y: number; pitch: number; yaw: number } | null>(null);
  const size = dimensions(slug,100);
  const unit = Math.min(65/size.width,43/size.height);
  return <div className={css.inspect}>
    <div className={css.orbit} onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, y: e.clientY, pitch, yaw };
    }} onPointerMove={e => {
      const d = drag.current;
      if (!d || !e.isPrimary) return;
      rotate(d.yaw+(e.clientX-d.x)*360/e.currentTarget.clientWidth);
      tilt(clamp(d.pitch-(e.clientY-d.y)*.5,-85,85));
    }} onLostPointerCapture={() => { drag.current = null; }}>
      <div className={css.solid} data-piece={slug} style={{ width: size.width*unit+'cqw', height: size.height*unit+'cqw',
        '--depth': size.depth*unit+'cqw', '--tape': inks[job.ink], '--heading': yaw+'deg', '--pitch': pitch+'deg',
        transform: 'rotateX('+pitch+'deg) rotateY('+yaw+'deg) translateZ(calc(var(--depth) * -.5))' } as CSSProperties}>
        <Solid slug={slug} size={size} />
      </div>
    </div>
    <p className={css.hint}>Drag to turn the piece over.</p>
    <div className={css.options}>
      <button onClick={() => rotate(yaw-30)}>Turn left</button>
      <button onClick={() => { tilt(0); rotate(0); }}>Face up</button>
      <button onClick={() => rotate(yaw+30)}>Turn right</button>
    </div>
  </div>;
}
