import Link from 'next/link';
import { Fragment, type CSSProperties } from 'react';
import { Index } from '@/components/Index';
import SupportAgent from '@/scenes/support-agent';
import { Walk } from '@/stage/Walk';
import { Big, Scene } from '@/stage/Scene';
import { OneLine } from './OneLine';
import css from './page.module.css';

const chapters = [
  { form: 'ai-agents', word: 'Agents', text: 'They answer from your own documents, and know when to call a person.', link: 'See AI agents' },
  { form: 'automations', word: 'Automations', text: 'The copying and chasing between your tools, done without anyone.', link: 'See automations' },
  { form: 'website', word: 'Websites', text: 'Ones people remember, and can still use with one thumb.', link: 'See websites' },
  { form: 'mobile-app', word: 'Apps', text: 'Software for the phone in your hand and the screen on your desk.', link: 'See mobile apps' },
  { form: 'brand-identity', word: 'Brands', text: 'A mark that holds up on an app icon and on the side of a van.', link: 'See brand identity' },
];

export default function Home() {
  return (
    <>
      <section className={css.hero} data-form="home" data-tall="home-tall" data-first>
        <div className={css.wall} data-spot><h1>Software that knows when to ask.</h1></div>
        <div className={css.foot}>
          <p>Newance is a studio for AI agents, software and brands. Routine work runs itself. The odd case comes to&nbsp;you.</p>
          <div><Walk /><Link className="btn decide" href="/services">See what we make</Link></div>
        </div>
      </section>
      <OneLine />
      <div className={css.tour}>
        {chapters.map((c, i) => (
          <Fragment key={c.form}>
            <h2 style={{ '--i': i } as CSSProperties}>{c.word}</h2>
            <div className={css.text} style={{ '--i': i } as CSSProperties}><p>{c.text}</p><Link className="btn" href={`/services/${c.form}`}>{c.link}</Link></div>
            <div className={css.step} data-form={c.form} data-low><div data-spot /></div>
          </Fragment>
        ))}
      </div>
      <div className="sheet" data-solid>
        <section className="inner" aria-labelledby="all">
          <h2 id="all" className="rise" style={{ marginBottom: 'clamp(1.25rem, 2.5vw, 2.25rem)' }}>Three you can try&nbsp;now</h2>
          <Index />
        </section>
        <section className="inner" aria-labelledby="try" style={{ paddingTop: 'clamp(3.25rem, 6vw, 6rem)' }}>
          <h2 id="try" className="rise">Go on, ask it&nbsp;something</h2>
          <p style={{ margin: '0.75rem 0 clamp(1.25rem, 2.5vw, 2.25rem)', fontSize: '1.25rem', lineHeight: 1.35 }}>A sample agent for a clinic. It answers what it’s allowed to, and stops at the&nbsp;rest.</p>
          <SupportAgent />
        </section>
      </div>
      <Scene form="turn">
        <Big lines={['Your', 'turn']} />
        <p>Write down what you’re picturing.</p>
        <Link className="btn decide" href="/start">Start a project</Link>
      </Scene>
    </>
  );
}
