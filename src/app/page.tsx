import { Fan } from './editions/Visit';
import paper from '@/components/PaperLinks.module.css';
import { booking } from '@/data/booking';
import { ProjectActions } from '@/components/Book';
import Link from 'next/link';
import { Walk } from '@/stage/Walk';
import { Rooms } from '@/stage/Rooms';
import { Big, Scene } from '@/stage/Scene';
import { Three } from '@/apps/Shelf';
import { Lamp } from './lamp/Lamp';
import { Name } from './name/Name';
import { Odd } from './odd/Odd';
import { OneLine } from './OneLine';
import css from './page.module.css';

export default function Home() {
  return (
    <>
      <section className={css.hero} data-form="home" data-tall="home-tall" data-first>
        <div className={css.wall} data-spot><h1>A little different changes everything.</h1></div>
        <div className={css.foot} data-arrive="after">
          <p>Newance is an independent studio for brand identity, websites, software and&nbsp;automation.</p>
          <div>
            <Walk />
            <Link className="btn decide" href="/services">View services</Link>
            <Link className={'btn ' + paper.button + ' ' + paper.booking} href="/book">{booking ? 'Book a call' : 'Plan a call'}</Link>
          </div>
        </div>
      </section>
      <Name />
      <Three />
      <Fan />
      <OneLine />
      <Rooms />
      <Odd />
      <Lamp />
      <Scene form="turn">
        <Big lines={['The difference', 'is in the', 'details.']} />
        <p>Write down what you’re picturing.</p>
        <ProjectActions />
      </Scene>
    </>
  );
}
