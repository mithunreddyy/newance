import type { CSSProperties, ReactNode } from 'react';
import { formOf } from './forms';
import css from './Scene.module.css';

/** A full screen of the stage with words beside the form. `long` keeps it on screen for longer while you scroll. */
export function Scene({ form, long, first, entry, children }: { form: string; long?: boolean; first?: boolean; entry?: boolean; children: ReactNode }) {
  const f = formOf(form);
  return (
    <section className={css.scene} data-form={form} data-entry={entry} data-long={long || undefined} data-first={first || undefined} data-active={first ? '' : undefined} data-tone={f.dark ? 'dark' : 'light'} style={{ '--here': f.ground, '--picture': f.w / f.h } as CSSProperties}>
      <div className={css.hold}><div className={css.spot} data-spot /><div className={css.words}>{children}</div></div>
    </section>
  );
}

/** A word that fills its column. Each line settles separately. */
export function Big({ as: Tag = 'h2', lines, size }: { as?: 'h1' | 'h2'; lines: string[]; size?: number }) {
  return (
    <Tag className={css.big} style={{ '--n': size ?? Math.max(...lines.map((l) => l.length)), '--l': lines.length } as CSSProperties}>
      {lines.map((l, i) => <span key={l} style={{ '--i': i } as CSSProperties}>{l}{i < lines.length - 1 && ' '}</span>)}
    </Tag>
  );
}
