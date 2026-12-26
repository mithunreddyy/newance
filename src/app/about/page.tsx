import Link from 'next/link';
import { Big, Scene } from '@/stage/Scene';
import { Notice } from './Notice';
import css from './page.module.css';

export const metadata = { title: 'Studio', description: 'Notice what others miss. How Newance works, and where the name comes from.' };

const deck = [['n', 'Films'], ['e', 'Apps'], ['w', 'Brands'], ['a', 'Websites'], ['n', 'Decks'], ['c', 'Agents'], ['e', 'Systems']];
const ways = ['Question the obvious.', 'Explore the overlooked.', 'Refine the smallest details.', 'Create meaningful differences.'];
const news = ['thinking.', 'perspectives.', 'experiences.', 'possibilities.'];

export default function Studio() {
  return (
    <>
      <Notice />
      <div className="sheet" data-solid>
        <h2 className="sr">How we work</h2>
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
        <Big lines={['Seven', 'cards']} />
        <p>Each letter of our name is a card. Pull one up and it shows you something we&nbsp;make.</p>
        <ul className={css.deck}>
          {deck.map(([letter, shows], i) => <li key={shows}><button type="button" data-row data-form={`card-${i + 1}`}><b aria-hidden="true">{letter}</b>{shows}</button></li>)}
        </ul>
      </Scene>
    </>
  );
}
