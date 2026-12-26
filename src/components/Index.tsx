import Link from 'next/link';
import { LEAD, services } from '@/data/services';
import { Price } from './Price';
import css from './Index.module.css';

/** The three that lead, each with a line and a sample to try. Then the rest, as a plain list. */
export function Index() {
  return (
    <>
      <ul className={css.lead}>
        {services.slice(0, LEAD).map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}><b>{s.name}</b><em>{s.line}</em><Price s={s} /></Link></li>)}
      </ul>
      <h2 className={css.more}>And nine&nbsp;more</h2>
      <ul className={css.index}>
        {services.slice(LEAD).map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}><b>{s.name}</b><Price s={s} /></Link></li>)}
      </ul>
    </>
  );
}
