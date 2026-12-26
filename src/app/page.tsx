import Link from 'next/link';
import { Fragment, type CSSProperties } from 'react';
import { groups } from '@/data/services';
import SupportAgent from '@/scenes/support-agent';
import { Walk } from '@/stage/Walk';
import { Big, Scene } from '@/stage/Scene';
import { OneLine } from './OneLine';
import css from './page.module.css';

const samples = [
  { slug: 'automations', name: 'Sort a day of orders', text: 'Do one by hand. The rest follow, and one stops for you.' },
  { slug: 'website', name: 'Put a site right', text: 'One of its roles has closed. Fix it in one place.' },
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
        <section aria-labelledby="try">
          <h2 id="try" className="rise">Go on, ask it&nbsp;something</h2>
          <p className={css.lead}>A sample agent for a clinic. It answers what it’s allowed to, and stops at the&nbsp;rest.</p>
          <SupportAgent />
        </section>
        <section aria-labelledby="more" className={css.more}>
          <h2 id="more">Three more to&nbsp;try</h2>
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
