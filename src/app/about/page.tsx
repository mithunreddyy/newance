import Link from 'next/link';
import { Wordmark } from '@/components/Mark';
import { Big, Scene } from '@/stage/Scene';
import { Hours } from './Hours';
import css from './page.module.css';

export const metadata = { title: 'Studio', description: 'Notice what others miss. How Newance works, and where the name comes from.' };

const ways = ['Question the obvious.', 'Explore the overlooked.', 'Refine the smallest details.', 'Create meaningful differences.'];
const news = ['thinking.', 'perspectives.', 'experiences.', 'possibilities.'];

export default function Studio() {
  return (
    <>
      <Scene form="notice" first>
        <Big as="h1" lines={['Notice', 'what others', 'miss.']} />
        <p>Extraordinary outcomes come from noticing what others overlook. A subtle shift in perspective, a thoughtful interaction, a smarter line of&nbsp;code.</p>
        <Link className="btn decide" href="/start">Start a project</Link>
      </Scene>
      <div className="sheet" data-solid>
        <section className={css.name} aria-labelledby="name">
          <Wordmark onView />
          <div><h2 id="name">Nu becomes new</h2><p>Nuance is the small difference that changes the meaning. Turn it slightly and it reads new. That’s where the name comes&nbsp;from.</p></div>
        </section>
        <ul className={css.ways}>{ways.map((w) => <li key={w}>{w}</li>)}</ul>
        <ul className={css.news}>{news.map((n) => <li key={n}><b>new</b> {n}</li>)}<li><b>new</b>ance.</li></ul>
        <section className={css.judge}>
          <h2>Judge the work&nbsp;itself</h2>
          <div>
            <p>We have no public client reviews yet. So the samples on this site are real software you can use, and you can open the rules behind&nbsp;them.</p>
            <Link className="btn decide" href="/services/automations#sample">Try one</Link>
          </div>
        </section>
      </div>
      <Scene form="mark">
        <Big lines={['Studio', 'light']} />
        <p>The light on this site follows the time where you are. Come back this evening and it will have&nbsp;moved.</p>
        <Hours />
      </Scene>
    </>
  );
}
