import Link from 'next/link';
import { Walk } from '@/stage/Walk';
import { Rooms } from '@/stage/Rooms';
import { Big, Scene } from '@/stage/Scene';
import { OneLine } from './OneLine';
import css from './page.module.css';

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
      <Rooms short />
      <Scene form="turn">
        <Big lines={['The difference', 'is in the', 'details.']} />
        <p>Write down what you’re picturing.</p>
        <Link className="btn decide" href="/start">Start a project</Link>
      </Scene>
    </>
  );
}
