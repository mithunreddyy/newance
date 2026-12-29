'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { services } from '@/data/services';
import { useNow } from '@/stage/Stage';
import { Mark } from './Mark';
import { cards } from './cards';
import css from './Header.module.css';

const pages = [['/work', 'Work'], ['/services', 'Services'], ['/pricing', 'Pricing'], ['/studio', 'Studio'], ['/about', 'About']];
const shortcuts = [['/studio/table', 'Worktable'], ['/studio/lab', 'Studio tools'], ['/your-page', 'Your page'], ['/journal', 'Journal'], ['/faq', 'FAQ'], ['/contact', 'Contact']];

export function Header() {
  const path = usePathname(), now = useNow(), page = path.match(/^\/services\/(.+)/)?.[1];
  const pricing = path === '/pricing';
  const s = path === '/start' ? undefined : services.find((v) => v.slug === (pricing ? now.replace(/^price-/, '') : page ?? now));
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const desktop = matchMedia('(min-width: 961px)');
    const close = () => menu.current?.close();
    desktop.addEventListener('change', close);
    close();
    return () => desktop.removeEventListener('change', close);
  }, [path]);

  const links = pages.map(([href, name], index) => (
    <Link key={href} href={href} style={{ backgroundColor: cards[index].fill, color: cards[index].ink }} aria-current={path === href ? 'page' : path.startsWith(href + '/') ? 'true' : undefined}>{name}</Link>
  ));

  return (
    <header className={css.header} data-solid>
      <Link href="/" className={css.home} aria-label="Newance, home"><Mark /></Link>
      <nav className={css.rail} aria-label="Main">{links}</nav>
      <Link onNavigate={(event) => {
        const form = document.querySelector<HTMLFormElement>('#pricing-brief, #call-brief');
        if (form) { event.preventDefault(); form.requestSubmit(); }
      }} href={s ? `/start?service=${s.slug}` : '/start'} className={css.start} style={{ backgroundColor: cards[5].fill, color: cards[5].ink }} aria-current={path === '/start' ? 'page' : undefined}>Start<span>&nbsp;a project</span></Link>
      <button className={css.trigger} aria-haspopup="dialog" aria-controls="studio-menu" onClick={event => {
        // Safari doesn't focus a tapped button. Give the dialog a return target.
        event.currentTarget.focus({ preventScroll: true });
        menu.current?.showModal();
        menu.current?.focus({ preventScroll: true });
        menu.current?.scrollTo(0, 0);
      }}>Menu</button>
      <a className={css.fallback} href="#studio-index">Menu</a>
      <dialog id="studio-menu" ref={menu} className={css.menu} aria-label="Studio menu"
        onClick={e => { if (e.target === e.currentTarget || (e.target as Element).closest('a')) e.currentTarget.close(); }}>
        <div className={css.paper}>
          <div className={css.top}>
            <Link href="/" aria-label="Newance, home"><Mark full /></Link>
            <button className={css.trigger} onClick={() => menu.current?.close()}>Close</button>
          </div>
          <nav className={css.stack} aria-label="Main">{links}</nav>
          <nav className={css.shortcuts} aria-label="More from the studio">
            {shortcuts.map(([href, name]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{name}</Link>)}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
