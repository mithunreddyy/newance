import { Signature } from '@/app/studio/table/session';
import Link from 'next/link';
import { CARD, cards } from './cards';
import css from './Chrome.module.css';

const words = [
  <Link key="what" href="/about" className={css.what}>About our independent design and technology&nbsp;studio</Link>,
  ...[['/services', 'Services'], ['/pricing', 'Pricing'], ['/studio', 'Studio'], ['/your-page', 'Your page'], ['/start', 'Start a project']].map(([href, name]) => <Link key={href} href={href}>{name}</Link>),
  <p key="note" className={css.note}>The businesses, names and numbers in our samples are made up. The working parts are&nbsp;real. <Signature /></p>,
];

/** The logo is the footer. Seven cards stand level across the page, and six of them are the way back in. */
export function Footer() {
  return (
    <footer className={css.footer} data-solid>
      <nav aria-label="Footer">{words}</nav>
      <div className={css.name} aria-hidden="true">
        {cards.map((c, i) => <svg key={i} viewBox={`0 0 ${c.w} ${CARD}`} style={{ background: c.fill, color: c.ink }}><path d={c.d} fill="currentColor" /><path d={c.art} fill="currentColor" /></svg>)}
      </div>
    </footer>
  );
}
