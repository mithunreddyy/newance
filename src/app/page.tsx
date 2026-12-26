import Link from 'next/link';
import { Fragment, type CSSProperties } from 'react';
import { groups } from '@/data/services';
import { Walk } from '@/stage/Walk';
import { Big, Scene } from '@/stage/Scene';
import { OneLine } from './OneLine';
import css from './page.module.css';

const samples = [
  { slug: 'automations', name: 'Sort a day of orders', text: 'Do one by hand. The rest follow, and one stops for you.' },
  { slug: 'website', name: 'Put a site right', text: 'One of its roles has closed. Fix it in one place.' },
  { slug: 'ai-agents', name: 'Mind a shop', text: 'It answers from the stock list. One message needs you.' },
  { slug: 'animation', name: 'Finish a film', text: 'Twelve seconds, three screen shapes, one choice left for you.' },
];

export default function Home() {
  return (
    <>
      <section className={css.hero} data-form="home" data-tall="home-tall" data-first>
        <div className={css.wall} data-spot><h1>A little different changes everything.</h1></div>
        <div className={css.foot}>
          <p>We bring a new perspective to design, technology and the spaces in&nbsp;between.</p>
          <div><Walk /><Link className="btn decide" href="/services">See what we do</Link></div>
        </div>
      </section>
      <OneLine />
      <div className={css.tour}>
        {groups.map((g, i) => (
          <Fragment key={g.id}>
            <h2 style={{ '--i': i } as CSSProperties}>{g.name}</h2>
            <div className={css.text} style={{ '--i': i } as CSSProperties}><p>{g.text}</p><Link className="btn" href={`/services#${g.id}`}>See {g.name.toLowerCase()}</Link></div>
            <div className={css.step} data-form={g.form} data-low><div data-spot /></div>
          </Fragment>
        ))}
      </div>
      <div className="sheet" data-solid>
        <section aria-labelledby="try" className={css.more}>
          <h2 id="try">Four to&nbsp;try</h2>
          <p>Real software with made-up businesses in&nbsp;it.</p>
          <ul>{samples.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}#sample`}><b>{s.name}</b><span>{s.text}</span></Link></li>)}</ul>
        </section>
      </div>
      <Scene form="turn">
        <Big lines={['The difference', 'is in the', 'details.']} />
        <p>Write down what you’re picturing.</p>
        <Link className="btn decide" href="/start">Start a project</Link>
      </Scene>
    </>
  );
}
