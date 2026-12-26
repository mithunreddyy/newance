import Link from 'next/link';
import { Big, Scene } from '@/stage/Scene';
import { Compare } from './Compare';
import css from './page.module.css';

export const metadata = { title: 'Studio', description: 'Notice what others miss. How Newance turns an ordinary page into one worth remembering.' };

const deck = [['n', 'Films'], ['e', 'Apps'], ['w', 'Brands'], ['a', 'Websites'], ['n', 'Decks'], ['c', 'Agents'], ['e', 'Systems']];
const news = ['thinking.', 'perspectives.', 'experiences.', 'possibilities.'];

export default function Studio() {
  return (
    <>
      <Scene form="better-0" first>
        <Big as="h1" lines={['Notice', 'what others', 'miss.']} />
        <p>This shop page works. It also looks like every other one. Scroll, and watch four small changes fix&nbsp;that.</p>
      </Scene>
      <Scene form="better-1" long>
        <Big lines={['Question', 'the obvious.']} />
        <p>Every shop says welcome. This one says what the lamp is&nbsp;for.</p>
      </Scene>
      <Scene form="better-2" long>
        <Big lines={['Explore the', 'overlooked.']} />
        <p>Three promises anyone could make become three answers. How far does the cord reach? How wide is the shade? What’s in the&nbsp;box?</p>
      </Scene>
      <Scene form="better-3" long>
        <Big lines={['Refine', 'the smallest', 'details.']} />
        <p>One left edge and one gap. The lamp gets room, and the button says what it&nbsp;costs.</p>
      </Scene>
      <Compare />
      <Scene form="automations">
        <Big lines={['Judge the', 'work itself']} />
        <p>We have no public client reviews yet. The samples on this site are real software, and you can open the rules behind&nbsp;them.</p>
        <Link className="btn decide" href="/services/automations#sample">Try one</Link>
      </Scene>
      <Scene form="mark">
        <h2 className="sr">Our name</h2>
        <ul className={css.news}>{news.map((n) => <li key={n}><b>new</b> {n}</li>)}<li><b>newance.</b></li></ul>
        <p>Each letter is a card. Pull one up to see something we&nbsp;make.</p>
        <ul className={css.deck}>
          {deck.map(([letter, shows], i) => <li key={shows}><button type="button" data-row data-form={`card-${i + 1}`}><b aria-hidden="true">{letter}</b>{shows}</button></li>)}
        </ul>
      </Scene>
    </>
  );
}
