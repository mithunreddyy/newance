'use client';
import Link from 'next/link';
import { useLayoutEffect, useState } from 'react';
import { usePlan, useStudio, changeJob, remember } from './session';
import { initial, inks, scope, scopeText } from './project';
import { Proof } from './Proof';
import css from './table.module.css';

export function Scope({ preview = false }: { preview?: boolean }) {
  const { job } = useStudio();
  return <fieldset className={css.controls}>
    <legend className="sr">Website scope</legend>
    {preview && <Proof slug="website" />}
    <label>Pages · {job.pages}<input type="range" min="1" max="12" value={job.pages} onChange={e => changeJob({ pages: +e.target.value })} /></label>
    <div className="picks">{scope.map(name => <label key={name}><input type="checkbox" checked={job.features.includes(name)} onChange={e => changeJob({ features: e.target.checked ? [...job.features, name] : job.features.filter(v => v !== name) })} />{name}</label>)}</div>
    <p role="status">{scopeText(job)}</p>
    <button type="button" className="btn" onClick={() => changeJob({ pages: 1, features: [] })}>Clear scope</button>
  </fieldset>;
}

export function Customer() {
  const { job } = useStudio();
  return <div className="picks" role="group" aria-label="Who buys the lamps?">
    {['Homes', 'Hotels'].map((label, i) => <label key={label}><input type="radio" name="customer" checked={job.hotels === !!i} onChange={() => changeJob({ hotels: !!i })} />{label}</label>)}
  </div>;
}

export function Controls({ slug }: { slug: string }) {
  const { job, previous } = useStudio(), q = usePlan(job);
  const range = (key: 'size' | 'radius' | 'gap' | 'speed' | 'count' | 'stock', label: string, min: number, max: number) =>
    <label>{label} · {job[key]}<input type="range" min={min} max={max} step={key === 'speed' ? 50 : 1} value={job[key]} onChange={e => changeJob({ [key]: +e.target.value })} /></label>;
  const type = <>{range('size', 'Type in pixels', 18, 44)}{range('gap', 'Spacing', 6, 34)}{range('radius', 'Corner radius', 0, 34)}
    <div className="picks">{(Object.keys(inks) as (keyof typeof inks)[]).map(ink => <label key={ink}><input type="radio" name="ink" checked={job.ink === ink} onChange={() => changeJob({ ink })} />{ink}</label>)}</div></>;
  const [play, replay] = useState(0);
  const speed = <>
    {range('speed', 'Motion in milliseconds', 150, 1200)}
    <label><input type="checkbox" checked={job.ease} onChange={e => changeJob({ ease: e.target.checked })} /> Slow down at the end</label>
    <button type="button" className={css.track} onClick={() => replay(play + 1)}>Replay motion
      <span key={[play,job.speed,job.ease].join('-')} style={{ animationDuration: job.speed + 'ms', animationTimingFunction: job.ease ? 'ease-out' : 'linear' }} />
    </button>
  </>;
  const identity = <label>Shop name<input maxLength={32} value={job.name} onChange={e => changeJob({ name: e.target.value })} /></label>;
  const order = range('count', job.hotels ? 'Sets of twelve' : 'Lamps', 1, 6);
  const stock = range('stock', 'Lamps available', 0, 36);
  return <div className={css.controls}>
    {slug === 'brand-identity' ? identity : slug === 'pitch-deck' ? <>{identity}{order}</> :
      slug === 'website' || slug === 'framer-webflow' ? <Scope /> :
      slug === 'animation' ? speed :
      slug === 'design-system' || slug === 'design-engineering' ? <>{type}{speed}</> :
      slug === 'mobile-app' ? <><label><input type="checkbox" checked={job.left} onChange={e => changeJob({ left: e.target.checked })} /> Reach with the left thumb</label>{type}</> :
      <>{order}{stock}</>}
    {previous && <button className="btn" onClick={() => remember({ job: previous, previous: null })}>Undo last change</button>}
    <p role="status">{q.issue || (q.quantity + ' × $90 = $' + q.total + '. ' + q.result + '.')}</p>
    {q.issue && <button className="btn" onClick={() => changeJob({ ink: 'Pine', size: 24, gap: 12 })}>Use readable settings</button>}
    {q.review && <button className="btn" onClick={() => changeJob({ count: 1, hotels: false, stock: initial.stock })}>Restore the home order</button>}
  </div>;
}

export function Sample({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    if (location.hash === '#workshop') setOpen(true);
  }, []);
  useLayoutEffect(() => {
    if (open && location.hash === '#workshop') {
      document.getElementById('workshop')?.scrollIntoView({ behavior: 'instant' });
      document.dispatchEvent(new Event('workshop-ready'));
    }
  }, [open]);
  return <details id="workshop" open={open} className={css.sample} onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>Try this with the studio lamp shop</summary>
    {open && <div className={css.split}><div style={{ viewTransitionName: 'proof-' + slug }}><Proof slug={slug} /></div><div className={css.controls}><Customer /><Controls slug={slug} />
      <Link href="/studio/table">See all twelve pieces</Link></div></div>}
  </details>;
}
