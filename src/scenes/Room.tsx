import { useId, type CSSProperties, type ReactNode } from 'react';
import css from './Room.module.css';

/** One coloured room for a sample: its name cut from paper, the working thing in front of it, and a few words at the foot.
 *  `says` is what just happened. `stacked` keeps the words under the name, when the work stands beside them. While `moving`, it is only shown, so a screen reader isn't read every pixel. */
export function Room({ name, text, note, ground, ink, dark, stacked, says, moving, tools, children }: { name: string; text: string; note: string; ground: string; ink: string; dark?: boolean; stacked?: boolean; says: string; moving?: boolean; tools: ReactNode; children: ReactNode }) {
  return (
    <div className={css.room} data-dark={dark || undefined} data-stacked={stacked || undefined} style={{ '--here': ground, '--cut': ink } as CSSProperties}>
      <header className="rise"><h2>{name}</h2><p>{text}</p></header>
      {children}
      <footer>
        <div><p className={css.says} aria-hidden="true">{says}</p><p className="sr" role="status">{moving ? '' : says}</p><p className="small">{note}</p></div>
        <div className={css.tools}>{tools}</div>
      </footer>
    </div>
  );
}

/** The one question that needs a person. It is orange, so nothing else in the room should be while it is open. */
export function Ask({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  const id = useId();
  return <div className={css.ask} role="group" aria-labelledby={id}><h3 id={id}>{title}</h3>{text && <p>{text}</p>}<div>{children}</div></div>;
}
