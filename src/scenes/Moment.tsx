import type { CSSProperties, ReactNode, Ref } from 'react';
import css from './Moment.module.css';

/** A full screen with one thing to take hold of. The words stay small, because the thing explains itself.
 *  `form` is only for a page whose picture should change with it. `said` is read aloud and never shown. */
export function Moment({ id, title, text, ground, dark, form, said, onReset, children }: { id: string; title: string; text: string; ground: string; dark?: boolean; form?: string; said: Ref<HTMLParagraphElement>; onReset: () => void; children: ReactNode }) {
  return (
    <section id={`${id}-play`} className={css.moment} data-form={form} data-tone={dark ? 'dark' : 'light'} data-solid aria-labelledby={id} style={{ '--here': ground } as CSSProperties}>
      <div className={css.thing}>{children}</div>
      <div className={css.foot + ' rise'}>
        <div><h2 id={id}>{title}</h2><p>{text}</p></div>
        <button type="button" className="btn" onClick={onReset}>Start again</button>
        <p ref={said} role="status" className="sr" />
      </div>
    </section>
  );
}
