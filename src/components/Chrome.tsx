import Link from 'next/link';
import { Wordmark } from './Mark';
import css from './Chrome.module.css';

export function Footer() {
  return (
    <footer className={css.footer} data-solid>
      <div>
        <nav aria-label="Footer"><Link href="/services">Services</Link><Link href="/pricing">Pricing</Link><Link href="/about">Studio</Link><Link href="/start">Start a project</Link></nav>
        <p className={css.what}>Independent design and technology&nbsp;studio.</p>
        <p className="small">The businesses, names and numbers in our samples are made up. The working parts are real.</p>
      </div>
      <Wordmark className={css.name} up={[0, 0, 0, 0, 0, 1, 0]} />
    </footer>
  );
}
