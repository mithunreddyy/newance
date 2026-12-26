import Link from 'next/link';
import { groups, services } from '@/data/services';
import { Price } from './Price';
import css from './Index.module.css';

/** Everything the studio does, in its six groups. A group with no set services yet says so. */
export function Index() {
  return (
    <div className={css.groups}>
      {groups.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={`${g.id}-name`}>
          <div><h2 id={`${g.id}-name`}>{g.name}</h2><p>{g.text}</p></div>
          {g.slugs.length ? (
            <ul className={css.index}>
              {services.filter((s) => g.slugs.includes(s.slug)).map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}><b>{s.name}</b><Price s={s} /></Link></li>)}
            </ul>
          ) : (
            <div className={css.open}><p>There’s no set price for this yet. Tell us what you have, and we’ll price what it&nbsp;needs.</p><Link className="btn" href={`/start?service=${g.id}`}>Write to us about {g.name.toLowerCase()}</Link></div>
          )}
        </section>
      ))}
    </div>
  );
}
