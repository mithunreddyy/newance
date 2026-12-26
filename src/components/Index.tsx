import Link from 'next/link';
import { services } from '@/data/services';
import { Price } from './Price';
import css from './Index.module.css';

/** All twelve, as a plain list. */
export function Index() {
  return (
    <ul className={css.index}>
      {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}><b>{s.name}</b><Price s={s} /></Link></li>)}
    </ul>
  );
}
