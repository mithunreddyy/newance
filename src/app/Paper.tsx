import Link from 'next/link';
import type { ReactNode } from 'react';
import css from './paper.module.css';

export function Paper({ title, edition, children }: { title?: string; edition?: 'work' | 'journal' | 'questions' | 'contact' | 'story'; children: ReactNode }) {
  return <div className={edition ? css.paper + ' ' + css[edition] : css.paper} data-form="wall-clay" data-first={title ? '' : undefined} data-solid>
    {title && <h1>{title}</h1>}
    <div className={css.notes + ' reading'}>{children}</div>
  </div>;
}

export function StudioNotes({ title, children }: { title: 'Privacy' | 'Terms'; children: ReactNode }) {
  return <div className={css.files} data-form="wall-clay" data-first data-solid>
    <nav aria-label="Site policies">
      {(['Privacy', 'Terms'] as const).map(label =>
        <Link key={label} href={'/' + label.toLowerCase()} aria-current={title === label ? 'page' : undefined}>{label}</Link>)}
    </nav>
    <article>
      <h1>{title}</h1>
      <div className={css.notes + ' reading'}>{children}</div>
    </article>
  </div>;
}
