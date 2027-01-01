'use client';

import { studies } from '@/data/work';
import { useChoice } from '../studio/table/session';
import { Preview } from './Preview';
import { Slats } from './Slats';
import css from './work.module.css';
import scene from './Study.module.css';

export function Exhibition() {
  const [at, show] = useChoice('gallery');
  const study = studies[at];
  const move = (delta:number) => show((at+delta+studies.length)%studies.length);
  return <>
    {!study && <Slats/>}
    <div className={css.switcher}>
      <div className="picks">
        <button aria-pressed={!study} onClick={()=>show(-1)}>Gallery</button>
        <button aria-pressed={!!study} onClick={()=>show(0)}>Exhibition</button>
      </div>
      {study && <div className="picks">
        <button onClick={()=>move(-1)}>Previous</button>
        <span role="status">{at+1} / {studies.length} · {study.name}</span>
        <button onClick={()=>move(1)}>Next</button>
      </div>}
    </div>
    {study ? <article className={scene.study+' '+css.exhibit} data-project={study.slug} key={study.slug}>
      <Preview study={study} detail exhibition/>
    </article> : <div className={css.pair}>
      {studies.map(item=><article key={item.slug}><Preview study={item}/></article>)}
    </div>}
  </>;
}
