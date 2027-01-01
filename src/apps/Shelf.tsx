import Link from 'next/link';
import { Price } from '@/components/Price';
import { groups, services, type Service } from '@/data/services';
import { apps } from './list';
import css from './Shelf.module.css';

function Job({ s, price }: { s: Service; price?: boolean }) {
  const a = apps[s.slug];
  return <li id={price ? s.slug : undefined} data-job={s.slug}>
    <Link href={`/services/${s.slug}#app`}>
      <span className={css.plate} style={{ backgroundColor: a.tint }}><img src={`/apps/${s.slug}.webp`} alt="" loading="lazy" decoding="async" /></span>
      <span className={css.line}><b>{s.name}</b>{price && <Price s={s} />}</span>
      <span>{a.name}, for {a.client}</span>
    </Link>
  </li>;
}

/** All twelve, in the groups the studio is sorted into. Every picture is taken from the working app behind it. */
export function Shelf() {
  return <section className={css.shelf} data-solid data-tone="light" aria-label="Every service, working">
    {groups.filter((g) => g.slugs.length).map((g) => <div key={g.id} id={g.id} className={css.group} data-group={g.id}>
      <header><h2>{g.name}</h2><p>{g.text}</p></header>
      <ul>{g.slugs.map((slug) => <Job key={slug} price s={services.find((s) => s.slug === slug)!} />)}</ul>
    </div>)}
    <p className={css.note}>The clients are made up. Every app works, so open one and press things.</p>
  </section>;
}

/** Three of them, for Home. */
export function Three() {
  return <section className={css.three} data-solid data-tone="light" aria-labelledby="three-title">
    <header><h2 id="three-title">Press anything.</h2><p>A flower farm, a swimming club and a noodle bar. The clients are made up. What we made for them works.</p></header>
    <ul>{['website', 'brand-identity', 'full-stack'].map((slug) => <Job key={slug} s={services.find((s) => s.slug === slug)!} />)}</ul>
    <Link className="btn decide" href="/services#identity">See all twelve</Link>
  </section>;
}
