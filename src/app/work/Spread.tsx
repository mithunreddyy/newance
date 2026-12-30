import { Arrival, liftPrint } from '../editions/Travel';
import { MakePrint } from '../editions/Visit';
import { keys } from '../editions/model';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { archive, studies } from '@/data/work';
import scene from './Study.module.css';
import css from './work.module.css';

export type Props = {study: typeof studies[number] | typeof archive[number]; detail?: boolean; exhibition?:boolean};

export function Spread({study,detail,exhibition,variant,mono,cover,result,children}: Props & {
  variant?:number; mono?:boolean; cover:ReactNode; result:string; children:ReactNode;
}) {
  const plate = keys.find(key=>key===study.slug);
  const open = ()=>liftPrint(document.getElementById('art-'+study.slug));
  const path = '/work/' + study.slug;
  const controls = <div className={css.tools}>
    {children}
    <p role="status">{result}</p>
  </div>;
  if (detail) return <div className={scene.stage}>
    <Arrival/><div data-arrival className={scene.art}>{cover}</div>
    <div className={scene.title}>
      <p>{study.niche} / {study.discipline}</p>
      {exhibition?<h2>{study.name}</h2>:<h1>{study.name}</h1>}
    </div>
    <div className={scene.desk}>
      {controls}
      <p>{study.decision}</p>
      <Link href={study.href}>{study.action}</Link>
      {plate && variant!==undefined && <> · <MakePrint plate={plate} variant={variant} mono={mono}/></>}
    </div>
  </div>;
  return <div>
    <Link onNavigate={open} id={'art-'+study.slug} className={css.cover} href={path} aria-label={'Read the ' + study.name + ' study'}>{cover}</Link>
    <div className={css.copy}>
      <div className={css.credit}>{study.niche} / {study.discipline}</div>
      <h2 className="sr">{study.name}</h2>
      <p>{study.question}</p>
      {controls}
      <div className={css.links}>
        <Link className="btn decide" onNavigate={open} href={path}>Open {study.name}</Link>
      </div>
    </div>
  </div>;
}
