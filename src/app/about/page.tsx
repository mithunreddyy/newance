import Link from 'next/link';
import { Big, Scene } from '@/stage/Scene';
import css from './page.module.css';

export const metadata = { title: 'Studio' };

const deck = [['n', 'Films'], ['e', 'Apps'], ['w', 'Brands'], ['a', 'Websites'], ['n', 'Decks'], ['c', 'Agents'], ['e', 'Systems']];
const ways = [
  ['Routine work runs itself', 'Software can tell when an order was paid short.'],
  ['The odd case comes to you', 'Only you know whether you agreed to a refund.'],
  ['You can see why', 'Every working sample here lets you open the rules behind it.'],
];

export default function Studio() {
  return (
    <>
      <Scene form="studio" first>
        <Big as="h1" lines={['The odd', 'case is', 'yours']} />
        <p>Newance is new and nuance. The nuance is the one case software shouldn’t decide alone. We build so everything else is done, and that one reaches&nbsp;you.</p>
        <Link className="btn decide" href="/start">Start a project</Link>
      </Scene>
      <div className="sheet" data-solid>
        <ol className={css.ways}>
          {ways.map(([title, text]) => <li key={title}><h2>{title}</h2><p>{text}</p></li>)}
        </ol>
        <section className={css.judge}>
          <h2>Judge the work&nbsp;itself</h2>
          <div>
            <p>We have no public client reviews yet. So the samples on this site are real software you can use, and you can open the rules behind&nbsp;them.</p>
            <Link className="btn decide" href="/services/automations">Try one</Link>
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
