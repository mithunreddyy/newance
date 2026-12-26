'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { services } from '@/data/services';
import { useNow } from '@/stage/Stage';
import { Tile, Wordmark } from './Mark';
import { Price } from './Price';
import css from './Chrome.module.css';

const pages = [['/services', 'Services'], ['/pricing', 'Pricing'], ['/about', 'Studio']];

/** Names the work in front of you, with its price. Start takes it along. */
export function Header() {
  const path = usePathname(), now = useNow(), page = path.match(/^\/services\/(.+)/)?.[1];
  const s = path === '/pricing' || path === '/start' ? undefined : services.find((v) => v.slug === (page ?? now));
  return (
    <header className={css.header} data-solid>
      <Link href="/" className={css.home} aria-label="Newance, home"><Wordmark className={css.word} /><Tile /></Link>
      <nav aria-label="Main">
        {pages.map(([href, name]) => <Link key={href} href={href} aria-current={path === href ? 'page' : path.startsWith(`${href}/`) ? 'true' : undefined}><span data-name={name}>{name}</span></Link>)}
      </nav>
      {s && <Link key={s.slug} href={`/pricing?service=${s.slug}`} className={css.now}><b>{s.name}</b><Price s={s} /></Link>}
      <Link href={s ? `/start?service=${s.slug}` : '/start'} className={css.start}>Start<span>&nbsp;a project</span></Link>
    </header>
  );
}
