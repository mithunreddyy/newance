import type { CSSProperties } from 'react';
import { Book } from '@/components/Book';
import { Collection } from '@/app/editions/Visit';
import { Signature } from '@/app/studio/table/session';
import Link from 'next/link';
import { CARD, cards } from './cards';
import css from './Chrome.module.css';

const destinations = [
  ['/about', 'About the studio'], ['/services', 'Services'], ['/pricing', 'Pricing'],
  ['/studio', 'Studio'], ['/your-page', 'Your page'], ['/start', 'Start a project'],
];

function palette(card: (typeof cards)[number]) {
  return { '--paper': card.fill, '--type': card.ink } as CSSProperties;
}

function Letter({ card }: { card: (typeof cards)[number] }) {
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${card.w} ${CARD}`} style={palette(card)}>
      <path d={card.d} fill="currentColor" />
      <path d={card.art} fill="currentColor" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer id="studio-index" className={css.footer} data-solid>
      <Collection/>
      <nav className={css.index} aria-label="Studio index">
        <div className={css.intro}>
          <h2>Studio index</h2>
          <p>The businesses, names and numbers in our samples are made up. The working parts are&nbsp;real. <Signature /></p>
        </div>
        <div className={css.links}>
          <Link href="/work">Work</Link><Link href="/journal">Journal</Link>
          <Link href="/studio/lab">Studio tools</Link><Link href="/faq">FAQ</Link>
          <Link href="/contact">Contact</Link><Book />
          <Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
        </div>
      </nav>
      <nav className={css.deck} aria-label="Footer">
        {destinations.map(([href, name], i) => (
          <Link key={href} href={href} style={palette(cards[i])}>
            <span>{name}</span>
            <Letter card={cards[i]} />
          </Link>
        ))}
        <a href="#main" className={css.up} style={palette(cards[6])}>
          <span>Back to top</span>
          <Letter card={cards[6]} />
          <div className={css.name}>
            {cards.map((card, i) => <Letter key={i} card={card} />)}
          </div>
        </a>
      </nav>
    </footer>
  );
}
