import Link from 'next/link';
import type { ReactNode } from 'react';
import type { archive, studies } from '@/data/work';
import scene from './Study.module.css';
import css from './work.module.css';

export type Props = {study: typeof studies[number] | typeof archive[number]; detail?: boolean};

export function Spread({study,detail,cover,result,children}: Props & {
  cover:ReactNode; result:string; children:ReactNode;
}) {
  const path = '/work/' + study.slug;
  const controls = <div className={css.tools}>
    {children}
    <p role="status">{result}</p>
  </div>;
  if (detail) return <div className={scene.stage}>
    <div className={scene.art}>{cover}</div>
    <div className={scene.title}>
      <p>{study.niche} / {study.discipline}</p>
      <h1>{study.name}</h1>
    </div>
    <div className={scene.desk}>
      {controls}
      <p>{study.decision}</p>
      <Link href={study.href}>{study.action}</Link>
    </div>
  </div>;
  return <div>
    <Link className={css.cover} href={path} aria-label={'Read the ' + study.name + ' study'}>{cover}</Link>
    <div className={css.copy}>
      <div className={css.credit}>{study.niche} / {study.discipline}</div>
      <h2 className="sr">{study.name}</h2>
      <p>{study.question}</p>
      {controls}
      <div className={css.links}>
        <Link className="btn decide" href={path}>Open {study.name}</Link>
      </div>
    </div>
  </div>;
}
