'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { services } from '@/data/services';
import { useNow } from '@/stage/Stage';
import { Mark } from './Mark';
import { Price } from './Price';
import css from './Header.module.css';

const pages = [['/services', 'Services'], ['/pricing', 'Pricing'], ['/studio', 'Studio'], ['/about', 'About']];

/** Cards hanging from the top edge, the way the name stands on the bottom one. The page you are on is pulled down. One more card names the work in front of you, and Start takes it along. */
export function Header() {
  const path = usePathname(), now = useNow(), page = path.match(/^\/services\/(.+)/)?.[1];
  const pricing = path === '/pricing';
  const s = path === '/start' ? undefined : services.find((v) => v.slug === (pricing ? now.replace(/^price-/, '') : page ?? now));
  return (
    <header className={css.header} data-solid>
      <Link href="/" className={css.home} aria-label="Newance, home"><Mark /></Link>
      {s && !pricing && <Link key={s.slug} href={`/pricing?service=${s.slug}`} className={`${css.card} ${css.now}`}><b>{s.name}</b><Price s={s} /></Link>}
      <nav aria-label="Main">
        {pages.map(([href, name]) => <Link key={href} href={href} className={css.card} aria-current={path === href ? 'page' : path.startsWith(`${href}/`) ? 'true' : undefined}><span data-name={name}>{name}</span></Link>)}
      </nav>
      <Link onNavigate={(event) => {
        const form = pricing && document.querySelector<HTMLFormElement>('#pricing-brief');
        if (form) { event.preventDefault(); form.requestSubmit(); }
      }} href={s ? `/start?service=${s.slug}` : '/start'} className={`${css.card} ${css.start}`} aria-current={path === '/start' ? 'page' : undefined}>Start<span>&nbsp;a project</span></Link>
    </header>
  );
}
